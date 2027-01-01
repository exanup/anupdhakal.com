// Run from optimized/ after the timing experiment finishes.
const { serve, chromium } = require('./perf-browser.cjs')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const baseline = require('../audit-evidence/critical-review.json').pages
async function check() {
    const b = await chromium.launch({
        executablePath:
            process.env.AUDIT_CHROME ||
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: [
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
            '--no-proxy-server',
        ],
    })
    const results = []
    try {
        for (const [site, prefix, port] of [
            ['excellent', 'blog', 18762],
            ['cactus', 'posts', 18763],
        ]) {
            const server = serve(site, port)
            try {
                const origin = 'http://127.0.0.1:' + port
                const page = await b.newPage({
                    viewport: { width: 390, height: 900 },
                })
                let loads = 0
                page.on('request', (r) => {
                    if (r.url().endsWith('/titles.json')) loads++
                })
                await page.goto(origin)
                assert.equal(loads, 0)
                await page.locator('#lookup summary').press('Enter')
                await page
                    .locator('#lookup li')
                    .first()
                    .waitFor({ timeout: 4000 })
                await page.locator('#lookup input').fill('ssh')
                assert.equal(await page.locator('#lookup a').count(), 1)
                assert.equal(loads, 1)
                await page.locator('#lookup a').click()
                assert.equal(page.url(), origin + '/' + prefix + '/test2021/')
                await page
                    .locator('main a[href="/contact"]')
                    .first()
                    .click({ timeout: 5000 })
                assert.equal(
                    await page.locator('h1').innerText(),
                    'Get in touch',
                )
                await page.close()
                const off = await b.newPage({
                    javaScriptEnabled: false,
                    viewport: { width: 390, height: 900 },
                })
                let ids = 0,
                    toc = 0,
                    links = 0
                for (const [key, i] of [
                    ['testabout', 1],
                    ['test2017', 4],
                    ['test2018', 5],
                    ['test2021', 6],
                ]) {
                    await off.goto(origin + '/' + prefix + '/' + key + '/')
                    assert(await off.locator('main h1').isVisible())
                    const targets = baseline[i].headingFragments
                    for (const id of targets)
                        assert.equal(
                            await off.locator('[id="' + id + '"]').count(),
                            1,
                        )
                    ids += targets.length
                    if (i !== 1) {
                        const hrefs = await off
                            .locator('main details nav a')
                            .evaluateAll((as) => as.map((a) => a.hash.slice(1)))
                        assert.deepEqual(hrefs, targets)
                        toc += hrefs.length
                    }
                    for (const link of await off
                        .locator('main a:has(picture)')
                        .all()) {
                        const url = await link.getAttribute('href')
                        if (!url.startsWith('/bench/')) continue
                        const res = await off.request.get(origin + url)
                        assert(
                            res.ok() &&
                                res
                                    .headers()
                                    ['content-type'].startsWith('image/'),
                        )
                        links++
                    }
                }
                assert.equal(links, 5)
                results.push({
                    site,
                    searchIndexRequestsBeforeOpen: 0,
                    searchIndexRequestsAfterOpen: loads,
                    sshLink: true,
                    contactFallback: true,
                    scriptFreeIds: ids,
                    tocLinks: toc,
                    fullSizeLinks: links,
                })
                await off.close()
            } finally {
                server.close()
            }
        }
        fs.writeFileSync('checks.json', JSON.stringify(results, null, 2) + '\n')
    } finally {
        await b.close()
    }
}
check().catch((e) => {
    console.error(e)
    process.exitCode = 1
})
