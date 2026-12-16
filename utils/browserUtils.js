// Browser utility for cross-browser testing (Chromium, Firefox, WebKit) with video recording
const { chromium, firefox, webkit } = require('playwright');
const fs = require('fs');
const path = require('path');

/**
 * Launch a Playwright browser instance based on the browser name.
 * Defaults to 'chromium' if BROWSER env variable is not provided.
 * @param {string} browserName - 'chromium' | 'firefox' | 'webkit'
 * @returns {Promise<{ browser: import('playwright').Browser, context: import('playwright').BrowserContext, page: import('playwright').Page }>}
 */
async function launchBrowser(browserName = process.env.BROWSER || 'chromium') {
  const name = browserName.toLowerCase().trim();
  let browserType;

  // Select browser engine based on parameter
  if (name === 'firefox') {
    browserType = firefox;
  } else if (name === 'webkit') {
    browserType = webkit;
  } else {
    browserType = chromium;
  }

  // Launch browser in headed mode (set HEADLESS=true for headless, SLOWMO=1200 to slow down demo)
  const isHeadless = process.env.HEADLESS === 'true';
  const slowMo = process.env.SLOWMO ? Number(process.env.SLOWMO) : (isHeadless ? 0 : 700);
  const browser = await browserType.launch({
    headless: isHeadless,
    slowMo
  });

  // Ensure video output directory exists
  const videoDir = path.join(__dirname, '..', 'reports', 'videos');
  fs.mkdirSync(videoDir, { recursive: true });

  // Create a fresh browser context with video recording enabled
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    recordVideo: {
      dir: videoDir,
      size: { width: 1366, height: 768 }
    }
  });
  const page = await context.newPage();

  return { browser, context, page };
}

/**
 * Close the browser cleanly after scenario execution.
 * @param {import('playwright').Browser} browser
 */
async function closeBrowser(browser) {
  if (browser) {
    await browser.close();
  }
}

module.exports = { launchBrowser, closeBrowser };
