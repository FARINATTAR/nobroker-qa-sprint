const fs = require('node:fs/promises');
const path = require('node:path');
const { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const config = require('../../config/config');

const reportsDirectory = path.resolve(__dirname, '../../reports');
const screenshotsDirectory = path.join(reportsDirectory, 'screenshots');
const videosDirectory = path.join(reportsDirectory, 'videos');

setDefaultTimeout(config.timeouts.test);

let browser;

BeforeAll(async function () {
  await Promise.all([
    fs.mkdir(screenshotsDirectory, { recursive: true }),
    fs.mkdir(videosDirectory, { recursive: true }),
  ]);
  browser = await chromium.launch({
    headless: config.browser.headless,
    slowMo: config.browser.slowMo,
  });
});

Before(async function () {
  this.browser = browser;
  this.context = await browser.newContext({
    viewport: config.browser.viewport,
    recordVideo: {
      dir: videosDirectory,
      size: config.browser.viewport,
    },
  });
  this.page = await this.context.newPage();
  this.initPageObjects();
});

After(async function (scenario) {
  const failed = scenario.result && scenario.result.status === Status.FAILED;
  const video = this.page ? this.page.video() : null;
  let screenshot;

  if (failed && this.page) {
    const scenarioName = scenario.pickle.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const screenshotPath = path.join(
      screenshotsDirectory,
      `${Date.now()}-${scenarioName}.png`
    );
    screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true });
  }

  if (this.context) {
    await this.context.close();
  }

  if (screenshot) {
    await this.attach(screenshot, 'image/png');
  }

  if (failed && video) {
    const videoPath = await video.path();
    await this.attach(await fs.readFile(videoPath), 'video/webm');
  }
});

AfterAll(async function () {
  if (browser) {
    await browser.close();
  }
});
