const fs = require('fs');
const path = require('path');
const { chromium, firefox, devices } = require('@playwright/test');

const browserTypes = { chromium, firefox };
const supportedBrowserNames = new Set(['chrome', 'edge', ...Object.keys(browserTypes)]);

function getBrowserName(browserName = process.env.BROWSER || 'chrome') {
  const normalizedName = browserName.trim().toLowerCase();
  if (!supportedBrowserNames.has(normalizedName)) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose chrome, edge, or firefox.`
    );
  }
  return normalizedName;
}

async function launchBrowser({
  browserName = process.env.BROWSER || 'chrome',
  headless = process.env.HEADED !== 'true',
  slowMo = Number(process.env.SLOWMO || 0),
  useGeolocation = false,
  recordVideo = true,
} = {}) {
  const normalizedName = getBrowserName(browserName);
  const launchOptions = { headless, slowMo };
  const browser =
    normalizedName === 'chrome' || normalizedName === 'edge'
      ? await chromium.launch({
          ...launchOptions,
          channel: normalizedName === 'edge' ? 'msedge' : 'chrome',
        })
      : await browserTypes[normalizedName].launch(launchOptions);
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
