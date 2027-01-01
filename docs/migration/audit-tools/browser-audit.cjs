// Read-only browser audit. Never submits forms. Uses an isolated Chrome profile.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.env.AUDIT_PLAYWRIGHT ||
    '/private/tmp/anupdhakal-audit/runtime/node_modules/playwright')

const origin = process.env.AUDIT_ORIGIN || 'https://anupdhakal.com'
const output = path.resolve(
    process.env.AUDIT_OUTPUT || 'docs/migration/audit-evidence/browser-observations.json',
)

async function observe(context, route, label) {
    const page = await context.newPage()
    const client = await context.newCDPSession(page)
    await client.send('Network.enable')
    const requests = new Map()
    const errors = []
    client.on('Network.requestWillBeSent', (event) => {
        requests.set(event.requestId, {
            url: event.request.url,
            type: event.type,
            initialPriority: event.request.initialPriority,
        })
    })
    client.on('Network.responseReceived', (event) => {
        const record = requests.get(event.requestId)
        if (record) {
            Object.assign(record, {
                status: event.response.status,
                protocol: event.response.protocol,
                mimeType: event.response.mimeType,
                headers: Object.fromEntries(
                    Object.entries(event.response.headers).filter(
                        ([key]) => !/^(set-cookie|report-to|nel)$/i.test(key),
                    ),
                ),
                fromDiskCache: event.response.fromDiskCache || false,
                fromServiceWorker: event.response.fromServiceWorker || false,
            })
        }
    })
    client.on('Network.loadingFinished', (event) => {
        const record = requests.get(event.requestId)
        if (record) record.encodedBytes = event.encodedDataLength
    })
    client.on('Network.loadingFailed', (event) => {
        const record = requests.get(event.requestId)
        if (record) record.error = event.errorText
    })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript(() => {
        window.__audit = { lcp: null, cls: 0, longTasks: [] }
        for (const type of [
            'largest-contentful-paint',
            'layout-shift',
            'longtask',
        ]) {
            try {
                new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (type === 'largest-contentful-paint') {
                            window.__audit.lcp = {
                                time: entry.startTime,
                                tag: entry.element?.tagName,
                                url: entry.url,
                            }
                        } else if (
                            type === 'layout-shift' &&
                            !entry.hadRecentInput
                        ) {
                            window.__audit.cls += entry.value
                        } else if (type === 'longtask') {
                            window.__audit.longTasks.push(entry.duration)
                        }
                    }
                }).observe({ type, buffered: true })
            } catch {}
        }
    })
    const response = await page.goto(origin + route, {
        waitUntil: 'load',
        timeout: 45000,
    })
    await page.waitForTimeout(3000)
    const dom = await page.evaluate(async () => {
        const rect = (element) => {
            const box = element.getBoundingClientRect()
            return { width: box.width, height: box.height, top: box.top }
        }
        const nav = performance.getEntriesByType('navigation')[0]?.toJSON()
        const images = [...document.images]
            .filter((image) => !image.hasAttribute('aria-hidden'))
            .map((image) => ({
                alt: image.alt,
                currentSrc: image.currentSrc,
                src: image.getAttribute('src'),
                srcset: image.getAttribute('srcset'),
                sizes: image.getAttribute('sizes'),
                loading: image.loading,
                decoding: image.decoding,
                fetchPriority: image.fetchPriority,
                width: image.getAttribute('width'),
                height: image.getAttribute('height'),
                naturalWidth: image.naturalWidth,
                naturalHeight: image.naturalHeight,
                complete: image.complete,
                box: rect(image),
            }))
        const serviceWorkers = await navigator.serviceWorker.getRegistrations()
        return {
            url: location.href,
            title: document.title,
            viewport: {
                width: innerWidth,
                height: innerHeight,
                dpr: devicePixelRatio,
            },
            metrics: window.__audit,
            navigation: nav,
            images,
            landmarks: ['header', 'nav', 'main', 'footer', 'article'].map(
                (tag) => ({
                    tag,
                    count: document.querySelectorAll(tag).length,
                }),
            ),
            headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(
                (h) => ({
                    tag: h.tagName,
                    id: h.id,
                    text: h.textContent.trim(),
                }),
            ),
            canonical:
                document.querySelector('link[rel=canonical]')?.href || null,
            jsonLd: [
                ...document.querySelectorAll(
                    'script[type="application/ld+json"]',
                ),
            ].map((s) => s.textContent),
            mainText: document.querySelector('main')?.innerText || '',
            navigationLinks: [...document.querySelectorAll('nav a')].map(
                (a) => ({
                    href: a.getAttribute('href'),
                    visible: a.getClientRects().length > 0,
                }),
            ),
            formFields: [
                ...document.querySelectorAll('form input,form textarea'),
            ].map((field) => ({
                name: field.name,
                type: field.type,
                required: field.required,
            })),
            activeServiceWorkers: serviceWorkers.map((r) => ({
                scope: r.scope,
                script: r.active?.scriptURL,
            })),
        }
    })
    await page.close()
    return {
        label,
        route,
        status: response.status(),
        dom,
        errors,
        requests: [...requests.values()],
    }
}

async function main() {
    const browser = await chromium.launch({
        executablePath:
            process.env.AUDIT_CHROME ||
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        headless: true,
    })
    const result = {
        auditDate: new Date().toISOString().slice(0, 10),
        observedAtUTC: new Date().toISOString(),
        browserVersion: browser.version(),
        conditions: `${process.platform} ${process.arch}; no CPU or network throttling; desktop Chrome user agent; 3 seconds after load; fresh contexts except warm sequence; no form submissions`,
        origin,
        observations: [],
    }
    const save = () =>
        fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n')
    try {
        for (const width of [390, 1440]) {
            for (let run = 1; run <= 3; run++) {
                const context = await browser.newContext({
                    viewport: { width, height: 900 },
                    deviceScaleFactor: 1,
                })
                result.observations.push(
                    await observe(context, '/', `cold-${width}-dpr1-run${run}`),
                )
                save()
                await context.close()
            }
        }
        for (const width of [390, 1440]) {
            const context = await browser.newContext({
                viewport: { width, height: 900 },
                deviceScaleFactor: 2,
            })
            result.observations.push(
                await observe(context, '/', `cold-${width}-dpr2`),
            )
            save()
            await context.close()
        }
        const warm = await browser.newContext({
            viewport: { width: 1440, height: 900 },
            deviceScaleFactor: 1,
        })
        for (const route of [
            '/',
            '/about/',
            '/',
            '/blog/',
            '/contact/',
            '/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys/',
        ]) {
            result.observations.push(
                await observe(warm, route, `warm-sequence-${route}`),
            )
            save()
        }
        await warm.close()
        const withoutJs = await browser.newContext({
            viewport: { width: 390, height: 900 },
            javaScriptEnabled: false,
        })
        for (const route of [
            '/',
            '/about/',
            '/blog/',
            '/contact/',
            '/humane-typography-in-the-digital-age/',
            '/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin/',
            '/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys/',
        ]) {
            result.observations.push(
                await observe(withoutJs, route, `no-js-${route}`),
            )
            save()
        }
        await withoutJs.close()
    } finally {
        await browser.close()
    }
    console.log(
        `Saved ${result.observations.length} browser observations to ${output}`,
    )
}

module.exports = { observe }

if (require.main === module) {
    main().catch((error) => {
        console.error(error.message)
        process.exitCode = 1
    })
}
