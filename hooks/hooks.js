// Cucumber Hooks: Launch browser before each scenario and close it after each scenario
const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { launchBrowser, closeBrowser } = require('../utils/browserUtils');
const { HomeObject } = require('../pages/home_loan/HomeObject');
const { HomeAction } = require('../pages/home_loan/HomeAction');
const { HomeLoanObject } = require('../pages/home_loan/HomeLoanObject');
const { HomeLoanAction } = require('../pages/home_loan/HomeLoanAction');
const { ApplyNowObject } = require('../pages/home_loan/ApplyNowObject');
const { ApplyNowAction } = require('../pages/home_loan/ApplyNowAction');
const { ClickEarnObject } = require('../pages/nri_pay_and_earn/ClickEarnObject');
const { ClickEarnAction } = require('../pages/nri_pay_and_earn/ClickEarnAction');
const { ContactUsObject } = require('../pages/nri_pay_and_earn/ContactUsObject');
const { ContactUsAction } = require('../pages/nri_pay_and_earn/ContactUsAction');
const { NriServicesObject } = require('../pages/nri_pay_and_earn/NriServicesObject');
const { NriServicesAction } = require('../pages/nri_pay_and_earn/NriServicesAction');
const { TuitionFeeObject } = require('../pages/nri_pay_and_earn/TuitionFeeObject');
const { TuitionFeeAction } = require('../pages/nri_pay_and_earn/TuitionFeeAction');
const { PostPropertyObject } = require('../pages/nri_pay_and_earn/PostPropertyObject');
const { PostPropertyAction } = require('../pages/nri_pay_and_earn/PostPropertyAction');
const { RentReceiptObject } = require('../pages/plans_and_services/RentReceiptObject');
const { RentReceiptAction } = require('../pages/plans_and_services/RentReceiptAction');
const { BuyerPlansObject } = require('../pages/plans_and_services/BuyerPlansObject');
const { BuyerPlansAction } = require('../pages/plans_and_services/BuyerPlansAction');
const { HomeServicesObject } = require('../pages/plans_and_services/HomeServicesObject');
const { HomeServicesAction } = require('../pages/plans_and_services/HomeServicesAction');
const { PropertySearchObject } = require('../pages/plans_and_services/PropertySearchObject');
const { PropertySearchAction } = require('../pages/plans_and_services/PropertySearchAction');
const { TenantPlansObject } = require('../pages/plans_and_services/TenantPlansObject');
const { TenantPlansAction } = require('../pages/plans_and_services/TenantPlansAction');
const CommercialPage = require('../pages/commercial_and_listings/CommercialPage');
const CorporateOffersPage = require('../pages/commercial_and_listings/CorporateOffersPage');
const CorporateSolutionsPage = require('../pages/commercial_and_listings/CorporateSolutionsPage');
const FreeListingPage = require('../pages/commercial_and_listings/FreeListingPage');
const PratikshaHomeLoanPage = require('../pages/commercial_and_listings/PratikshaHomeLoanPage');
const RentAgreementPage = require('../pages/commercial_and_listings/RentAgreementPage');
const { BlogAction } = require('../pages/services_and_blog/BlogAction');
const { PackersMoversAction } = require('../pages/services_and_blog/PackersMoversAction');
const { PaintingCleaningAction } = require('../pages/services_and_blog/PaintingCleaningAction');
const { ReferAndEarnAction } = require('../pages/services_and_blog/ReferAndEarnAction');
const { SearchAction } = require('../pages/services_and_blog/SearchAction');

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

  // Initialize Page Objects and Page Actions on the Cucumber World (this)
  this.homeObject = new HomeObject(this.page);
  this.homeAction = new HomeAction(this.page);
  this.homeLoanObject = new HomeLoanObject(this.page);
  this.homeLoanAction = new HomeLoanAction(this.page);
  this.applyNowObject = new ApplyNowObject(this.page);
  this.applyNowAction = new ApplyNowAction(this.page);
  this.clickEarnObject = new ClickEarnObject(this.page);
  this.clickEarnAction = new ClickEarnAction(this.page);
  this.contactUsObject = new ContactUsObject(this.page);
  this.contactUsAction = new ContactUsAction(this.page);
  this.nriServicesObject = new NriServicesObject(this.page);
  this.nriServicesAction = new NriServicesAction(this.page);
  this.tuitionFeeObject = new TuitionFeeObject(this.page);
  this.tuitionFeeAction = new TuitionFeeAction(this.page);
  this.postPropertyObject = new PostPropertyObject(this.page);
  this.postPropertyAction = new PostPropertyAction(this.page);
  this.rentReceiptObject = new RentReceiptObject(this.page);
  this.rentReceiptAction = new RentReceiptAction(this.page);
  this.buyerPlansObject = new BuyerPlansObject(this.page);
  this.buyerPlansAction = new BuyerPlansAction(this.page);
  this.homeServicesObject = new HomeServicesObject(this.page);
  this.homeServicesAction = new HomeServicesAction(this.page);
  this.propertySearchObject = new PropertySearchObject(this.page);
  this.propertySearchAction = new PropertySearchAction(this.page);
  this.tenantPlansObject = new TenantPlansObject(this.page);
  this.tenantPlansAction = new TenantPlansAction(this.page);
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
    await this.rentReceiptAction.openPage();
    await this.rentReceiptAction.waitForPage();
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
