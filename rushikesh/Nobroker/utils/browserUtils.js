const fs = require('fs');
const path = require('path');
const { chromium, firefox, webkit, devices } = require('@playwright/test');

const browserTypes = { chromium, firefox, webkit };

function getBrowserName(browserName = process.env.BROWSER || 'chromium') {
  const normalizedName = browserName.trim().toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(browserTypes, normalizedName)) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose chromium, firefox, or webkit.`
    );
  }
  return normalizedName;
}

async function launchBrowser({
  browserName = process.env.BROWSER || 'chromium',
  headless = process.env.HEADED !== 'true',
  slowMo = Number(process.env.SLOWMO || 0),
  useGeolocation = false,
  recordVideo = true,
} = {}) {
  const normalizedName = getBrowserName(browserName);
  const browser = await browserTypes[normalizedName].launch({ headless, slowMo });
  const reportsDirectory = path.resolve(__dirname, '..', 'reports');
  const videoDirectory = path.join(reportsDirectory, 'videos', normalizedName);
  if (recordVideo) {
    fs.mkdirSync(videoDirectory, { recursive: true });
  }

  const context = await browser.newContext({
    ...devices['Desktop Chrome'],
    viewport: { width: 1366, height: 900 },
    ...(recordVideo
      ? {
          recordVideo: {
            dir: videoDirectory,
            size: { width: 1366, height: 900 },
          },
        }
      : {}),
    ...(useGeolocation
      ? {
          permissions: ['geolocation'],
          geolocation: { latitude: 18.5204, longitude: 73.8567 },
        }
      : {}),
  });

  return { browser, context, page: await context.newPage(), browserName: normalizedName };
}

async function closeBrowser(browser) {
  if (browser) {
    await browser.close();
  }
}

module.exports = { closeBrowser, getBrowserName, launchBrowser };
