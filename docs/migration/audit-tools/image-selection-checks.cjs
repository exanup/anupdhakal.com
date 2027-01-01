// Read-only: compare Markdown and FULL_WIDTH images after scrolling into view.
const fs = require('node:fs')
const { chromium } = require(process.env.AUDIT_PLAYWRIGHT ||
    '/private/tmp/anupdhakal-audit/runtime/node_modules/playwright')

async function main() {
    const browser = await chromium.launch({
        executablePath:
            process.env.AUDIT_CHROME ||
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        headless: true,
    })
    const origin = process.env.AUDIT_ORIGIN || 'https://anupdhakal.com'
    const result = {
        auditDate: new Date().toISOString().slice(0, 10),
        observedAtUTC: new Date().toISOString(),
        origin,
        browserVersion: browser.version(),
        conditions:
            'Fresh contexts; height 900; unthrottled desktop Chrome; image scrolled into view; no form submissions',
        observations: [],
    }
    try {
        for (const width of [390, 1440]) {
            for (const dpr of [1, 2]) {
                for (const [route, selector, pipeline] of [
                    [
                        '/about/',
                        '.gatsby-resp-image-image',
                        'Markdown portrait',
                    ],
                    [
                        '/humane-typography-in-the-digital-age/',
                        '[data-main-image]',
                        'FULL_WIDTH featured',
                    ],
                ]) {
                    const context = await browser.newContext({
                        viewport: { width, height: 900 },
                        deviceScaleFactor: dpr,
                    })
                    const page = await context.newPage()
                    await page.goto(origin + route, { waitUntil: 'load' })
                    await page.waitForTimeout(3000)
                    const img = page.locator(selector).first()
                    await img.scrollIntoViewIfNeeded()
                    await img.evaluate((element) =>
                        element.decode().catch(() => undefined),
                    )
                    result.observations.push({
                        width,
                        dpr,
                        route,
                        pipeline,
                        image: await img.evaluate((element) => ({
                            currentSrc: element.currentSrc,
                            displayedWidth:
                                element.getBoundingClientRect().width,
                            sizes: element.sizes,
                            srcset: element.srcset,
                            sources: [
                                ...element
                                    .closest('picture')
                                    .querySelectorAll('source'),
                            ].map((s) => ({
                                type: s.type,
                                srcset: s.srcset,
                                sizes: s.sizes,
                            })),
                            loading: element.loading,
                            decoding: element.decoding,
                            fetchPriority: element.fetchPriority,
                            alt: element.alt,
                            complete: element.complete,
                        })),
                    })
                    fs.writeFileSync(
                        'docs/migration/audit-evidence/body-image-selections.json',
                        JSON.stringify(result, null, 2) + '\n',
                    )
                    await context.close()
                }
            }
        }
    } finally {
        await browser.close()
    }
    console.log(
        JSON.stringify(
            result.observations.map(({ image, ...observation }) => ({
                ...observation,
                displayedWidth: image.displayedWidth,
                currentSrc: image.currentSrc,
            })),
        ),
    )
}

main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
})
