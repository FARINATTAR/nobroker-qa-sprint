import {
  After,
  Before,
  Status,
  setDefaultTimeout,
} from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ClickEarnPage } from '../pages/ClickEarnPage.js';
import { NriServicesPage } from '../pages/NriServicesPage.js';
import { TuitionFeePage } from '../pages/TuitionFeePage.js';

setDefaultTimeout(60000);

function getStorageStatePath() {
  return process.env.NOBROKER_STORAGE_STATE || process.env.PAYMENT_STORAGE_STATE;
}

Before({ tags: '@live-submission' }, function () {
  if (process.env.ALLOW_LIVE_LEAD_SUBMISSIONS !== 'true') {
    return 'skipped';
  }
});

Before({ tags: '@requires-auth' }, function () {
  const storageStatePath = getStorageStatePath();
  if (!storageStatePath) {
    return 'skipped';
  }
  if (!existsSync(resolve(storageStatePath))) {
    throw new Error(`Configured browser storage state does not exist: ${storageStatePath}`);
  }
});

Before({ tags: '@requires-sandbox' }, function () {
  if (!process.env.TUITION_SANDBOX_URL) {
    return 'skipped';
  }
});

Before({ tags: '@requires-test-card' }, function () {
  if (!process.env.TUITION_TEST_CARD_NUMBER) {
    return 'skipped';
  }
});

Before(async function () {
  const headless = process.env.HEADLESS !== 'false';
  this.browser = await chromium.launch({ headless, slowMo: headless ? 0 : 500 });
  const contextOptions = { viewport: { width: 1440, height: 1000 } };
  const storageStatePath = getStorageStatePath();
  if (storageStatePath) {
    contextOptions.storageState = resolve(storageStatePath);
  }
  this.context = await this.browser.newContext(contextOptions);
  this.page = await this.context.newPage();
  this.nriPage = new NriServicesPage(this.page);
  this.tuitionFeePage = new TuitionFeePage(this.page);
  this.clickEarnPage = new ClickEarnPage(this.page);
});

After(async function ({ result }) {
  if (result?.status === Status.FAILED && this.page) {
    await this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
  }
  if (this.context) {
    await this.context.close();
  }
  if (this.browser) {
    await this.browser.close();
  }
});
