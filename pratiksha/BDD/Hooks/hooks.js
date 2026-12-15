const fs = require('node:fs/promises');
const path = require('node:path');
const { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, firefox } = require('@playwright/test');
const config = require('../../config/config');

const browsers = { chromium, firefox, edge: chromium };
const reportsDirectory = path.resolve(__dirname, '../../reports');
const screenshotDirs = {
  success: path.join(reportsDirectory, 'screenshots', 'success'),
  failed: path.join(reportsDirectory, 'screenshots', 'failed'),
};
const videoDirs = {
  success: path.join(reportsDirectory, 'videos', 'success'),
  failed: path.join(reportsDirectory, 'videos', 'failed'),
};
const tempVideosDirectory = path.join(reportsDirectory, 'videos', '_tmp');

setDefaultTimeout(config.timeouts.test);

let browser;
let activeBrowserName = null;
let scenariosInCurrentBrowser = 0;
const MAX_SCENARIOS_PER_BROWSER = 10;

async function closeWithTimeout(target, timeoutMs = 5000) {
  if (!target) {
    return;
  }
  await Promise.race([
    target.close().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

async function getActiveBrowser(requestedBrowser) {
  const targetBrowser = browsers[requestedBrowser] ? requestedBrowser : 'chromium';

  if (
    browser &&
    (activeBrowserName !== targetBrowser || scenariosInCurrentBrowser >= MAX_SCENARIOS_PER_BROWSER)
  ) {
    await closeWithTimeout(browser);
    browser = null;
    scenariosInCurrentBrowser = 0;
  }

  if (!browser || !browser.isConnected()) {
    const browserEngine = browsers[targetBrowser];
    const launchOptions = {
      headless: config.browser.headless,
      slowMo: config.browser.slowMo,
    };
    if (targetBrowser === 'edge') {
      launchOptions.channel = 'msedge';
    }
    browser = await browserEngine.launch(launchOptions);
    activeBrowserName = targetBrowser;
    scenariosInCurrentBrowser = 0;
  }

  scenariosInCurrentBrowser += 1;
  return browser;
}

BeforeAll(async function () {
  await Promise.all([
    fs.mkdir(screenshotDirs.success, { recursive: true }),
    fs.mkdir(screenshotDirs.failed, { recursive: true }),
    fs.mkdir(videoDirs.success, { recursive: true }),
    fs.mkdir(videoDirs.failed, { recursive: true }),
    fs.mkdir(tempVideosDirectory, { recursive: true }),
  ]);
});

Before(async function () {
  const requestedBrowser = (
    (this.parameters && this.parameters.browserName) ||
    config.browser.name ||
    'chromium'
  ).toLowerCase();

  this.browserName = browsers[requestedBrowser] ? requestedBrowser : 'chromium';
  this.browser = await getActiveBrowser(this.browserName);
  this.context = await this.browser.newContext({
    viewport: config.browser.viewport,
    recordVideo: {
      dir: tempVideosDirectory,
      size: config.browser.viewport,
    },
  });
  this.page = await this.context.newPage();
  this.initPageObjects();
});

After(async function (scenario) {
  const passed = scenario.result && scenario.result.status === Status.PASSED;
  const bucket = passed ? 'success' : 'failed';
  const video = this.page ? this.page.video() : null;
  const scenarioName = scenario.pickle.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  const stamp = Date.now();
  const browserPrefix = this.browserName || 'chromium';
  let screenshotBuffer = null;

  if (this.page && !this.page.isClosed()) {
    const screenshotPath = path.join(
      screenshotDirs[bucket],
      `${browserPrefix}-cucumber-${stamp}-${scenarioName}.png`
    );
    screenshotBuffer = await this.page
      .screenshot({ path: screenshotPath, fullPage: true })
      .catch(() => null);
  }

  if (this.context) {
    await closeWithTimeout(this.context);
  }

  if (screenshotBuffer) {
    await this.attach(screenshotBuffer, 'image/png');
  }

  if (video) {
    const tempVideoPath = await video.path().catch(() => null);
    if (tempVideoPath) {
      const destVideoPath = path.join(
        videoDirs[bucket],
        `${browserPrefix}-cucumber-${stamp}-${scenarioName}.webm`
      );
      await fs.rename(tempVideoPath, destVideoPath).catch(async () => {
        await fs.copyFile(tempVideoPath, destVideoPath).catch(() => {});
      });
      const videoBuffer = await fs.readFile(destVideoPath).catch(() => null);
      if (videoBuffer && !passed) {
        await this.attach(videoBuffer, 'video/webm');
      }
    }
  }
});

AfterAll(async function () {
  if (browser) {
    await closeWithTimeout(browser);
    browser = null;
  }
  await fs.rm(tempVideosDirectory, { recursive: true, force: true }).catch(() => {});
});
