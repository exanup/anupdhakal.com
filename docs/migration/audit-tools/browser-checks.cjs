// Additional read-only checks: local/live comparison and existing interactions.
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
    const result = { local: [], liveInteractions: {} }
    try {
        const local = await browser.newContext({
            viewport: { width: 1440, height: 900 },
        })
        for (const route of ['/', '/about/']) {
            const response = await local.request.get(
                'http://127.0.0.1:8765' + route,
            )
            result.local.push({
                route,
                status: response.status(),
                bytes: (await response.body()).length,
            })
        }
        const localPage = await local.newPage()
        const localErrors = []
        localPage.on('pageerror', (error) => localErrors.push(error.message))
        await localPage.goto('http://127.0.0.1:8765/', { waitUntil: 'load' })
        await localPage.waitForTimeout(3000)
        result.localHomeErrors = localErrors
        result.localHomeTitle = await localPage.title()
        await local.close()

        const context = await browser.newContext({
            viewport: { width: 1440, height: 900 },
        })
        const page = await context.newPage()
        const requests = []
        page.on('request', (request) => requests.push(request.url()))
        await page.goto('https://anupdhakal.com/', { waitUntil: 'load' })
        await page.waitForTimeout(3000)
        const searchButton = page.locator('button.search:visible')
        result.liveInteractions.searchBefore = await searchButton.evaluate(
            (button) => ({
                className: button.className,
                siblings: button.parentElement.innerHTML,
            }),
        )
        await searchButton.click()
        await page.waitForTimeout(500)
        result.liveInteractions.searchAfter = await searchButton.evaluate(
            (button) => ({
                className: button.className,
                siblings: button.parentElement.innerHTML,
            }),
        )
        if (await page.locator('.search-input:visible').count()) {
            await page.locator('.search-input:visible').fill('SSH')
            result.liveInteractions.search = await page
                .locator('.search-container:visible li')
                .allTextContents()
        } else {
            result.liveInteractions.search = {
                outcome: 'Input remained hidden after clicking search',
            }
        }
        const beforeHover = requests.length
        await page.locator('nav a[href="/about"]').hover()
        await page.waitForTimeout(1000)
        result.liveInteractions.hoverRequests = requests.slice(beforeHover)
        await page.locator('nav a[href="/about"]').click()
        await page.waitForURL('**/about**')
        await page.waitForTimeout(1000)
        result.liveInteractions.navigation = {
            url: page.url(),
            title: await page.title(),
        }
        await page.locator('.gatsby-resp-image-image').scrollIntoViewIfNeeded()
        await page.waitForTimeout(1000)
        result.liveInteractions.aboutImage = await page
            .locator('.gatsby-resp-image-image')
            .evaluate((image) => ({
                currentSrc: image.currentSrc,
                displayedWidth: image.getBoundingClientRect().width,
                loading: image.loading,
                complete: image.complete,
            }))
        await page.locator('nav a[href="/"]').click()
        await page.waitForURL('https://anupdhakal.com/')
        await page
            .getByRole('button')
            .filter({ has: page.locator('svg') })
            .count()
        const themeButton = page
            .locator('button:visible')
            .filter({ hasText: /^(Dark|Light)$/ })
            .last()
        await themeButton.click()
        result.liveInteractions.theme = await page.evaluate(() => ({
            mode: localStorage.getItem('theme-ui-color-mode'),
            background: getComputedStyle(document.body).backgroundColor,
        }))
        await page.reload({ waitUntil: 'load' })
        result.liveInteractions.themeAfterReload = await page.evaluate(() => ({
            mode: localStorage.getItem('theme-ui-color-mode'),
            background: getComputedStyle(document.body).backgroundColor,
        }))
        await context.close()
        const mobile = await browser.newContext({
            viewport: { width: 390, height: 900 },
        })
        const mobilePage = await mobile.newPage()
        await mobilePage.goto('https://anupdhakal.com/', { waitUntil: 'load' })
        await mobilePage.waitForTimeout(3000)
        await mobilePage.locator('button.menu-trigger').click()
        result.liveInteractions.mobileMenu = await mobilePage
            .locator('nav')
            .evaluate((nav) => ({
                buttonClass: nav.querySelector('button').className,
                links: [...nav.querySelectorAll('a')].map((a) => ({
                    text: a.textContent,
                    visible: a.getBoundingClientRect().width > 0,
                })),
            }))
        await mobile.close()
    } finally {
        fs.writeFileSync(
            'docs/migration/audit-evidence/additional-browser-checks.json',
            JSON.stringify(result, null, 2) + '\n',
        )
        await browser.close()
    }
    console.log(JSON.stringify(result))
}

main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
})
