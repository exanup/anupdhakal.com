// Run from the disposable directory. Usage: node interaction-bench.cjs load|click
// Reruns resume from load.json or click.json. DRY=1 only counts what is left.
const { chromium, serve } = require('./perf-browser.cjs')
const fs = require('node:fs')
// Focused load rerun: SITES=excellent,tuned KEYS=home ROUNDS=24 OUT=load-home (390px only).
const sites = (process.env.SITES || 'gatsby,excellent,tuned,cactus').split(',')
const PORT = 18861
const legacy = {
    home: '/',
    about: '/about/',
    test2017: '/humane-typography-in-the-digital-age/',
    test2018:
        '/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin/',
    test2021:
        '/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys/',
}
const route = (site, key) =>
    site === 'gatsby'
        ? legacy[key]
        : key === 'home'
        ? '/'
        : `/${site === 'cactus' ? 'posts' : 'blog'}/${
              key === 'about' ? 'testabout' : key
          }/`
const observe = () => {
    const m = (window.lab = { shift: 0, tasks: [], events: [] })
    for (const type of [
        'largest-contentful-paint',
        'layout-shift',
        'longtask',
        'first-input',
        'event',
    ])
        new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
                if (type === 'largest-contentful-paint') {
                    m.lcp = e.startTime
                    m.tag = e.element?.tagName
                }
                if (type === 'layout-shift' && !e.hadRecentInput)
                    m.shift += e.value
                if (type === 'longtask') m.tasks.push([e.startTime, e.duration])
                if (e.interactionId || type === 'first-input')
                    m.events.push({
                        type,
                        name: e.name,
                        duration: e.duration,
                        delay: e.processingStart - e.startTime,
                    })
            }
        }).observe({ type, buffered: true, durationThreshold: 16 })
}
async function run(mode) {
    const dry = process.env.DRY
    const b = dry
        ? { version: () => null, close() {} }
        : await chromium.launch({
        executablePath:
            process.env.AUDIT_CHROME ||
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: [
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
            '--no-proxy-server',
        ],
    })
    const servers = sites.map((s, i) => serve(s, PORT + i))
    const file = (process.env.OUT || mode) + '.json'
    const data = fs.existsSync(file)
        ? JSON.parse(fs.readFileSync(file))
        : { chrome: b.version(), mode, runs: [] }
    if (!dry && data.chrome !== b.version()) throw Error('Chrome version changed')
    let left = 0
    // A home load is a cold and warm pair. Redo both if either is missing.
    const done = (want, size) => {
        const same = (r) => Object.keys(want).every((k) => r[k] === want[k])
        if (data.runs.filter(same).length === size) return true
        left++
        if (!dry) data.runs = data.runs.filter((r) => !same(r))
        return !!dry
    }
    const save = (r) => {
        data.runs.push(r)
        fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 1) + '\n')
        fs.renameSync(file + '.tmp', file)
    }
    const open = async (ctx, i, cpu, slow) => {
        const page = await ctx.newPage()
        const cdp = await ctx.newCDPSession(page)
        await cdp.send('Performance.enable')
        await cdp.send('Network.enable')
        if (slow)
            await cdp.send('Network.emulateNetworkConditions', {
                offline: false,
                latency: 80,
                downloadThroughput: 500000,
                uploadThroughput: 125000,
            })
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
        const s = { bytes: 0, errors: [], bad: [] }
        page.on('pageerror', (e) => s.errors.push(e.message.slice(0, 120)))
        cdp.on('Network.loadingFinished', (e) => (s.bytes += e.encodedDataLength))
        cdp.on('Network.responseReceived', (e) => {
            if (e.response.status >= 400) s.bad.push(e.response.url)
        })
        await page.addInitScript(observe)
        return { page, cdp, s }
    }
    try {
        if (mode === 'load')
            for (let round = 0; round < (process.env.ROUNDS || 5); round++)
                for (const width of round < 3 && !process.env.ROUNDS ? [390, 1440] : [390])
                    for (const key of process.env.KEYS?.split(',') || Object.keys(legacy))
                        for (let j = 0; j < sites.length; j++) {
                            const i = (round + j) % sites.length
                            if (
                                done(
                                    { site: sites[i], round, width, key },
                                    key === 'home' ? 2 : 1,
                                )
                            )
                                continue
                            const narrow = width === 390
                            const ctx = await b.newContext({
                                viewport: { width, height: 900 },
                                deviceScaleFactor: narrow ? 2 : 1,
                                serviceWorkers: 'block',
                            })
                            for (const warm of key === 'home'
                                ? [false, true]
                                : [false]) {
                                const { page, cdp, s } = await open(
                                    ctx,
                                    i,
                                    narrow ? 4 : 1,
                                    narrow,
                                )
                                const res = await page.goto(
                                    `http://127.0.0.1:${PORT + i}${route(
                                        sites[i],
                                        key,
                                    )}`,
                                )
                                if (res.status() !== 200) throw Error(key)
                                await page.waitForTimeout(3000)
                                const m = await page.evaluate(() => ({
                                    ...window.lab,
                                    fcp: performance.getEntriesByName(
                                        'first-contentful-paint',
                                    )[0]?.startTime,
                                }))
                                const { metrics } = await cdp.send(
                                    'Performance.getMetrics',
                                )
                                const pick = (n) =>
                                    metrics.find((x) => x.name === n).value *
                                    1000
                                delete m.events
                                const r = {
                                    site: sites[i],
                                    round,
                                    width,
                                    key,
                                    warm,
                                    ...m,
                                    longMs: m.tasks.reduce((a, t) => a + t[1], 0),
                                    tbt: m.tasks.reduce(
                                        (a, t) => a + t[1] - 50,
                                        0,
                                    ),
                                    styleMs: pick('RecalcStyleDuration'),
                                    layoutMs: pick('LayoutDuration'),
                                    scriptMs: pick('ScriptDuration'),
                                    ...s,
                                }
                                save(r)
                                await page.close()
                            }
                            await ctx.close()
                        }
        else
            for (let round = 0; round < 8; round++)
                for (const rate of [4, 1])
                    for (const key of ['home', 'test2018'])
                        for (let j = 0; j < 4; j++) {
                            const i = (round + j) % 4
                            if (done({ site: sites[i], round, rate, key }, 1))
                                continue
                            const ctx = await b.newContext({
                                viewport: { width: 1440, height: 900 },
                                colorScheme: 'light',
                                serviceWorkers: 'block',
                            })
                            const { page, s } = await open(ctx, i, rate, false)
                            await page.goto(
                                `http://127.0.0.1:${PORT + i}${route(
                                    sites[i],
                                    key,
                                )}`,
                            )
                            const t = page
                                .locator(
                                    [
                                        'button:has-text("Dark"):visible,button:has-text("Light"):visible',
                                        '#dark-theme-toggle',
                                        '#dark-theme-toggle',
                                        'theme-toggle button',
                                    ][i],
                                )
                                .first()
                            await page.waitForTimeout(1300)
                            await t.scrollIntoViewIfNeeded({ timeout: 4000 })
                            await page.waitForTimeout(700)
                            const state = () =>
                                t.evaluate(
                                    (el) =>
                                        el.getAttribute('aria-pressed') ||
                                        el.getAttribute('aria-checked') ||
                                        el.textContent.trim(),
                                )
                            const before = await state()
                            await t.click({ timeout: 3000 })
                            await page.waitForTimeout(500)
                            const after = await state()
                            const events = await page.evaluate(
                                () => window.lab.events,
                            )
                            const first = events.find(
                                (e) => e.type === 'first-input',
                            )
                            if (before === after || !first)
                                throw Error(sites[i] + ' toggle ' + key)
                            save({
                                site: sites[i],
                                round,
                                rate,
                                key,
                                before,
                                after,
                                delay: first.delay,
                                ms: Math.max(...events.map((e) => e.duration)),
                                ...s,
                            })
                            await ctx.close()
                        }
        console.log(mode, dry ? 'left ' + left : 'done', 'saved', data.runs.length)
    } finally {
        await b.close()
        servers.forEach((s) => s.close())
    }
}
run(process.argv[2]).catch((e) => {
    console.error(e)
    process.exitCode = 1
})
