// Cucumber Hooks: Launch browser before each scenario and close it after each scenario
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { launchBrowser, closeBrowser } = require('../utils/browserUtils');
const { HomePage } = require('../pages/HomePage');
const { HomeLoanPage } = require('../pages/HomeLoanPage');
const { ApplyNowPage } = require('../pages/ApplyNowPage');
const { ClickEarnPage } = require('../pages/ClickEarnPage');
const { NriServicesPage } = require('../pages/NriServicesPage');
const { TuitionFeePage } = require('../pages/TuitionFeePage');
const { PostPropertyPage } = require('../pages/PostPropertyPage');
const { ContactUsPage } = require('../pages/ContactUsPage');
const { BasePage: SnehlataBasePage } = require('../pages/SnehlataBasePage');
const { RentReceiptPage } = require('../pages/RentReceiptPage');
const { BuyerPlansPage } = require('../pages/BuyerPlansPage');
const { HomeServicesPage } = require('../pages/HomeServicesPage');
const { PropertySearchPage } = require('../pages/PropertySearchPage');
const { TenantPlansPage } = require('../pages/TenantPlansPage');
const CommercialPage = require('../pages/CommercialPage');
const CorporateOffersPage = require('../pages/CorporateOffersPage');
const CorporateSolutionsPage = require('../pages/CorporateSolutionsPage');
const FreeListingPage = require('../pages/FreeListingPage');
const PratikshaHomeLoanPage = require('../pages/PratikshaHomeLoanPage');
const RentAgreementPage = require('../pages/RentAgreementPage');
const { BlogAction } = require('../pages/BlogAction');
const { PackersMoversAction } = require('../pages/PackersMoversAction');
const { PaintingCleaningAction } = require('../pages/PaintingCleaningAction');
const { ReferAndEarnAction } = require('../pages/ReferAndEarnAction');
const { SearchAction } = require('../pages/SearchAction');

const snehlataDataMap = {
  'buyer-plans': () => require('../data/buyer-plans.json'),
  'home-services': () => require('../data/home-services.json'),
  'property-search': () => require('../data/property-search.json'),
  'rent-receipt': () => require('../data/rent-receipt.json'),
  'tenant-plans': () => require('../data/tenant-plans.json')
};

// Set default step timeout to 60 seconds for real website loading
setDefaultTimeout(60 * 1000);

Before(async function (scenario) {
  // Launch browser selected via BROWSER env variable (default: chromium)
  const { browser, context, page } = await launchBrowser();
  this.browser = browser;
  this.context = context;
  this.page = page;

  // Initialize Page Objects on the Cucumber World (this)
  this.homePage = new HomePage(this.page);
  this.homeLoanPage = new HomeLoanPage(this.page);
  this.applyNowPage = new ApplyNowPage(this.page);
  this.clickEarnPage = new ClickEarnPage(this.page);
  this.nriPage = new NriServicesPage(this.page);
  this.tuitionFeePage = new TuitionFeePage(this.page);
  this.postPropertyPage = new PostPropertyPage(this.page);
  this.contactUsPage = new ContactUsPage(this.page);
  this.base = new SnehlataBasePage(this.page);
  this.receipt = new RentReceiptPage(this.page);
  this.buyerPlans = new BuyerPlansPage(this.page);
  this.homeServices = new HomeServicesPage(this.page);
  this.propertySearch = new PropertySearchPage(this.page);
  this.tenantPlans = new TenantPlansPage(this.page);
  this.commercialPage = new CommercialPage(this.page);
  this.corporateOffersPage = new CorporateOffersPage(this.page);
  this.corporateSolutionsPage = new CorporateSolutionsPage(this.page);
  this.freeListingPage = new FreeListingPage(this.page);
  this.pratikshaHomeLoanPage = new PratikshaHomeLoanPage(this.page);
  this.rentAgreementPage = new RentAgreementPage(this.page);
  this.blogAction = new BlogAction(this.page, expect);
  this.packersMoversAction = new PackersMoversAction(this.page, expect);
  this.paintingCleaningAction = new PaintingCleaningAction(this.page, expect);
  this.referAndEarnAction = new ReferAndEarnAction(this.page, expect);
  this.searchAction = new SearchAction(this.page, expect);

  const uri = scenario?.gherkinDocument?.uri || '';
  for (const [key, loader] of Object.entries(snehlataDataMap)) {
    if (uri.includes(key)) {
      this.testData = loader();
      break;
    }
  }
  if (uri.includes('rent-receipt')) {
    await this.base.openWebsite();
    await this.base.waitForPage();
  }
});

After(async function (scenario) {
  // Capture screenshot only when a scenario FAILS and attach it to the report
  if (this.page && scenario.result?.status === 'FAILED') {
    const screenshotDir = path.join(__dirname, '..', 'reports', 'screenshots');
    fs.mkdirSync(screenshotDir, { recursive: true });
    const safeName = scenario.pickle.name.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    const filePath = path.join(screenshotDir, `${safeName}_FAILED.png`);
    const buffer = await this.page.screenshot({ path: filePath, fullPage: true }).catch(() => null);
    if (buffer) {
      await this.attach(buffer, 'image/png');
    }
  }

  // Close context first so Playwright flushes and saves the scenario video recording
  if (this.context) {
    await this.context.close().catch(() => {});
  }
  await closeBrowser(this.browser);
});
