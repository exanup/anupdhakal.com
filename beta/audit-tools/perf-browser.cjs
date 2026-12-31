// Run from the disposable builds directory. Read-only sites, separate origins.
const fs = require('node:fs'),
    path = require('node:path'),
    http = require('node:http'),
    z = require('node:zlib')
const { chromium } = require(path.resolve('browser/node_modules/playwright'))
const sites = ['gatsby', 'excellent', 'cactus']
const routes = {
    home: '/',
    about: '/about/',
    test2017: '/humane-typography-in-the-digital-age/',
    test2018:
        '/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin/',
    test2021:
        '/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys/',
}
const mime = {
    html: 'text/html',
    js: 'text/javascript',
    mjs: 'text/javascript',
    css: 'text/css',
    json: 'application/json',
    svg: 'image/svg+xml',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    avif: 'image/avif',
    webp: 'image/webp',
    woff2: 'font/woff2',
    woff: 'font/woff',
    ico: 'image/x-icon',
    wasm: 'application/wasm',
}
function serve(site, port) {
    const root = path.resolve(site, site === 'gatsby' ? 'public' : 'dist'),
        cache = new Map()
    return http
        .createServer((req, res) => {
            let url = decodeURIComponent(
                new URL(req.url, 'http://localhost').pathname,
            )
            let file = path.resolve(root, '.' + url)
            if (!file.startsWith(root + '/') && file !== root) {
                res.writeHead(403).end()
                return
            }
            if (fs.existsSync(file) && fs.statSync(file).isDirectory())
                file = path.join(file, 'index.html')
            if (!fs.existsSync(file)) {
                res.writeHead(404).end()
                return
            }
            if (!cache.has(file)) {
                const ext = file.split('.').pop(),
                    br = ['html', 'js', 'mjs', 'css', 'svg', 'json'].includes(
                        ext,
                    )
                let body = fs.readFileSync(file)
                // Optional isolation test. Only vary the homepage picture sizes.
                if (process.env.SLOTS && site === 'excellent' && url === '/') {
                    body = Buffer.from(
                        body
                            .toString()
                            .replace(
                                /<picture\b[\s\S]*?<\/picture>/g,
                                (picture) => {
                                    const limit = picture.includes(
                                        'anupdhakal-sideway',
                                    )
                                        ? 585
                                        : 345
                                    return picture.replace(
                                        /sizes="[^"]+"/g,
                                        'sizes="(min-width: ' +
                                            (limit + 32) +
                                            'px) ' +
                                            limit +
                                            'px, calc(100vw - 32px)"',
                                    )
                                },
                            ),
                    )
                }
                if (br)
                    body = z.brotliCompressSync(body, {
                        params: { [z.constants.BROTLI_PARAM_QUALITY]: 4 },
                    })
                cache.set(file, [
                    {
                        'content-type': mime[ext] || 'application/octet-stream',
                        'cache-control':
                            ext === 'html' ? 'no-store' : 'public,max-age=3600',
                        ...(br ? { 'content-encoding': 'br' } : {}),
                        'content-length': body.length,
                    },
                    body,
                ])
            }
            let [headers, body] = cache.get(file)
            res.writeHead(200, headers)
            res.end(body)
        })
        .listen(port, '127.0.0.1')
}
async function run() {
    const browser = await chromium.launch({
        executablePath:
            process.env.AUDIT_CHROME ||
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: [
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
            '--no-proxy-server',
        ],
    })
    const servers = sites.map((s, i) => serve(s, 18761 + i))
    try {
        const output =
            process.env.OUTPUT ||
            (process.env.INLINE && 'inline.json') ||
            (process.env.SLOTS ? 'slots.json' : 'runs.json')
        const data = process.env.RESUME
            ? JSON.parse(fs.readFileSync(output))
            : { chrome: browser.version(), runs: [] }
        if (data.chrome !== browser.version())
            throw Error('Chrome version changed')
        const smoke = process.env.SMOKE
        for (let round = 0; round < (smoke ? 1 : 3); round++)
            for (const width of [390, 1440])
                for (const key of Object.keys(routes))
                    for (let j = 0; j < 3; j++) {
                        const i = (round + j) % 3,
                            site = sites[i]
                        if (
                            process.env.INLINE &&
                            (site !== 'cactus' || width !== 390)
                        )
                            continue
                        if (
                            process.env.SLOTS &&
                            (site !== 'excellent' || key !== 'home')
                        )
                            continue
                        if (
                            smoke &&
                            (width !== 390 ||
                                key !== 'home' ||
                                site === 'gatsby')
                        )
                            continue
                        if (
                            data.runs.some(
                                (r) =>
                                    r.round === round &&
                                    r.width === width &&
                                    r.site === site &&
                                    r.key === key &&
                                    r.warm ===
                                        (key === 'home' && !process.env.SLOTS),
                            )
                        )
                            continue
                        data.runs = data.runs.filter(
                            (r) =>
                                r.round !== round ||
                                r.width !== width ||
                                r.site !== site ||
                                r.key !== key,
                        )
                        const mobile = width === 390
                        const ctx = await browser.newContext({
                            viewport: { width, height: 900 },
                            deviceScaleFactor: mobile ? 2 : 1,
                            serviceWorkers: 'block',
                        })
                        const origin = 'http://127.0.0.1:' + (18761 + i)
                        const route =
                            i === 0
                                ? routes[key]
                                : key === 'home'
                                ? '/'
                                : '/' +
                                  (i === 1 ? 'blog' : 'posts') +
                                  '/' +
                                  (key === 'about' ? 'testabout' : key) +
                                  '/'
                        for (const warm of key === 'home' &&
                        !smoke &&
                        !process.env.SLOTS
                            ? [false, true]
                            : [false]) {
                            const page = await ctx.newPage(),
                                cdp = await ctx.newCDPSession(page)
                            await cdp.send('Network.enable')
                            if (mobile) {
                                await cdp.send(
                                    'Network.emulateNetworkConditions',
                                    {
                                        offline: false,
                                        latency: 80,
                                        downloadThroughput: 500000,
                                        uploadThroughput: 125000,
                                    },
                                )
                                await cdp.send(
                                    'Emulation.setCPUThrottlingRate',
                                    { rate: 4 },
                                )
                            }
                            const req = new Map(),
                                errors = []
                            page.on('pageerror', (e) => errors.push(e.message))
                            cdp.on('Network.requestWillBeSent', (e) => {
                                if (/^https?:/.test(e.request.url))
                                    req.set(e.requestId, {
                                        url: e.request.url.replace(origin, ''),
                                        type: e.type,
                                    })
                            })
                            cdp.on('Network.responseReceived', (e) =>
                                Object.assign(req.get(e.requestId) || {}, {
                                    status: e.response.status,
                                }),
                            )
                            cdp.on('Network.loadingFinished', (e) =>
                                Object.assign(req.get(e.requestId) || {}, {
                                    bytes: e.encodedDataLength,
                                }),
                            )
                            cdp.on('Network.loadingFailed', (e) =>
                                Object.assign(req.get(e.requestId) || {}, {
                                    failure: e.errorText,
                                }),
                            )
                            await page.addInitScript(() => {
                                const m = (window.lab = { shift: 0, longMs: 0 })
                                for (const type of [
                                    'largest-contentful-paint',
                                    'layout-shift',
                                    'longtask',
                                ])
                                    new PerformanceObserver((list) => {
                                        for (const e of list.getEntries()) {
                                            if (
                                                type ===
                                                'largest-contentful-paint'
                                            ) {
                                                m.lcp = e.startTime
                                                m.tag = e.element?.tagName
                                                m.asset = e.url?.slice(0, 140)
                                            }
                                            if (
                                                type === 'layout-shift' &&
                                                !e.hadRecentInput
                                            )
                                                m.shift += e.value
                                            if (type === 'longtask')
                                                m.longMs += e.duration
                                        }
                                    }).observe({ type, buffered: true })
                            })
                            const res = await page.goto(origin + route, {
                                waitUntil: 'load',
                            })
                            if (res.status() !== 200) throw Error(site + route)
                            await page.waitForTimeout(smoke ? 500 : 3000)
                            const m = await page.evaluate(() => ({
                                ...window.lab,
                                ttfb: performance.getEntriesByType(
                                    'navigation',
                                )[0].responseStart,
                                fcp: performance.getEntriesByName(
                                    'first-contentful-paint',
                                )[0]?.startTime,
                                heading:
                                    document.querySelector('h1')?.innerText,
                                pre: document.querySelectorAll('pre').length,
                                images: Array.from(document.images)
                                    .filter((x) => x.width > 50)
                                    .map((x) => [
                                        x.currentSrc.slice(0, 130),
                                        x.width,
                                        x.naturalWidth,
                                    ]),
                                inlineJS: [...document.scripts]
                                    .filter(
                                        (x) =>
                                            !x.src && !x.type.includes('json'),
                                    )
                                    .reduce(
                                        (a, x) => a + x.textContent.length,
                                        0,
                                    ),
                            }))
                            const requests = structuredClone([...req.values()])
                            const bytes = requests.reduce(
                                (a, r) => a + (r.bytes || 0),
                                0,
                            )
                            console.log(
                                round,
                                width,
                                key,
                                site,
                                warm,
                                m.lcp,
                                bytes,
                                m.heading,
                                errors.length,
                                requests
                                    .filter((r) => r.status >= 400)
                                    .map((r) => r.url),
                            )
                            if (round === 0 && !warm) {
                                m.decode = await page.evaluate(async () => {
                                    const checks = []
                                    for (const img of document.querySelectorAll(
                                        'main img, article img',
                                    )) {
                                        if (
                                            img.width < 50 ||
                                            img.getAttribute('aria-hidden') ===
                                                'true' ||
                                            img.getAttribute('role') ===
                                                'presentation'
                                        )
                                            continue
                                        img.scrollIntoView({ block: 'center' })
                                        await new Promise((r) =>
                                            setTimeout(r, 300),
                                        )
                                        const ok = await Promise.race([
                                            img.decode().then(
                                                () => true,
                                                () => false,
                                            ),
                                            new Promise((r) =>
                                                setTimeout(
                                                    () => r(false),
                                                    5000,
                                                ),
                                            ),
                                        ])
                                        checks.push({
                                            url: img.currentSrc.slice(0, 150),
                                            ok,
                                            w: img.width,
                                            natural: img.naturalWidth,
                                        })
                                    }
                                    return checks
                                })
                            }
                            data.runs.push({
                                round,
                                width,
                                key,
                                site,
                                warm,
                                ...m,
                                bytes,
                                errors,
                                requests,
                            })
                            fs.writeFileSync(
                                smoke ? 'smoke.json' : output,
                                JSON.stringify(data, null, 2) + '\n',
                            )
                            await page.close()
                        }
                        await ctx.close()
                    }
    } finally {
        await browser.close()
        servers.forEach((s) => s.close())
    }
}
if (require.main === module)
    run().catch((e) => {
        console.error(e)
        process.exitCode = 1
    })

module.exports = { serve, chromium }
