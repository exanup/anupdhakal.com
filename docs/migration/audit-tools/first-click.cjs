const { chromium, serve } = require('./perf-browser.cjs')
const fs = require('node:fs')
async function main() {
    const sites = ['gatsby', 'excellent', 'cactus']
    const browser = await chromium.launch({
        executablePath:
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: [
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
            '--no-proxy-server',
        ],
    })
    const servers = sites.map((s, i) => serve(s, 18761 + i))
    const runs = []
    try {
        for (let round = 0; round < 5; round++)
            for (const rate of [4, 1])
                for (let j = 0; j < 3; j++) {
                    const i = (j + round) % 3
                    const page = await browser.newPage({
                        viewport: { width: 1440, height: 900 },
                        colorScheme: 'light',
                        serviceWorkers: 'block',
                    })
                    const session = await page.context().newCDPSession(page)
                    await session.send('Emulation.setCPUThrottlingRate', {
                        rate,
                    })
                    await page.addInitScript(() => {
                        window.events = []
                        for (const type of ['first-input', 'event'])
                            new PerformanceObserver((list) => {
                                for (const e of list.getEntries())
                                    if (
                                        e.interactionId ||
                                        type === 'first-input'
                                    )
                                        window.events.push({
                                            type,
                                            name: e.name,
                                            id: e.interactionId,
                                            duration: e.duration,
                                            delay:
                                                e.processingStart - e.startTime,
                                        })
                            }).observe({
                                type,
                                buffered: true,
                                durationThreshold: 16,
                            })
                    })
                    await page.goto('http://127.0.0.1:' + (18761 + i) + '/')
                    const target = page
                        .locator(
                            [
                                'button:has-text("Dark"):visible,button:has-text("Light"):visible',
                                '#dark-theme-toggle',
                                'theme-toggle button',
                            ][i],
                        )
                        .first()
                    await page.waitForTimeout(1300)
                    await target.scrollIntoViewIfNeeded({ timeout: 4000 })
                    await page.waitForTimeout(700)
                    const state = () =>
                        target.evaluate(
                            (el) =>
                                el.getAttribute('aria-pressed') ||
                                el.getAttribute('aria-checked') ||
                                el.textContent.trim(),
                        )
                    const before = await state()
                    await target.click({ timeout: 3000 })
                    await page.waitForTimeout(500)
                    const after = await state()
                    const events = await page.evaluate(() => window.events)
                    if (
                        before === after ||
                        !events.some((e) => e.type === 'first-input')
                    )
                        throw Error(
                            JSON.stringify({ i, before, after, events }),
                        )
                    const r = {
                        site: sites[i],
                        round,
                        rate,
                        before,
                        after,
                        events,
                        ms: Math.max(...events.map((e) => e.duration)),
                    }
                    runs.push(r)
                    console.log(r.site, rate, r.ms)
                    fs.writeFileSync(
                        'first-click.json',
                        JSON.stringify(
                            { chrome: browser.version(), runs },
                            null,
                            2,
                        ) + '\n',
                    )
                    await page.close()
                }
    } finally {
        servers.forEach((s) => s.close())
        await browser.close()
    }
}
main().catch((e) => {
    console.error(e)
    process.exitCode = 1
})
