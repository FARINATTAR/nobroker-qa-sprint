const { chromium, firefox, webkit } = require('@playwright/test');
const fs = require('fs');

const browserTypes = { chromium, firefox, webkit };

function getBrowserName() {
    return (process.env.PLAYWRIGHT_BROWSER || 'chromium').toLowerCase();
}

function getBrowserType(browserName = getBrowserName()) {
    const browserType = browserTypes[browserName];
    if (!browserType) {
        throw new Error(
            `Unsupported browser "${browserName}". Use chromium, firefox, or webkit.`
        );
    }
    return browserType;
}

async function createBrowserSession(options = {}) {
    const browserName = options.browserName || getBrowserName();
    const browserType = getBrowserType(browserName);
    const browser = await browserType.launch({
        headless: process.env.HEADLESS !== 'false'
    });
    const contextOptions = {
        acceptDownloads: true,
        viewport: { width: 1440, height: 900 },
        recordVideo: process.env.RECORD_VIDEO === 'true'
            ? { dir: 'test-results/videos' }
            : undefined
    };
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();

    return { browser, context, page, browserName };
}

async function closeBrowserSession(session) {
    if (session?.context) {
        await session.context.close();
    }
    if (session?.browser) {
        await session.browser.close();
    }
}

async function captureFailureArtifacts(page, scenarioName) {
    if (!page) {
        return;
    }

    const safeName = scenarioName.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    fs.mkdirSync('test-results/screenshots', { recursive: true });
    await page.screenshot({
        path: `test-results/screenshots/${safeName}.png`,
        fullPage: true
    });
}

module.exports = {
    captureFailureArtifacts,
    closeBrowserSession,
    createBrowserSession,
    getBrowserName,
    getBrowserType
};
