const { setWorldConstructor, World } = require('@cucumber/cucumber');
const CorporateOffersPage = require('../../tests/PageObject/CorporateOffersPage');
const CorporateSolutionsPage = require('../../tests/PageObject/CorporateSolutionsPage');
const FreeListingPage = require('../../tests/PageObject/FreeListingPage');
const RentAgreementPage = require('../../tests/PageObject/RentAgreementPage');

class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.browser = null;
    this.context = null;
    this.page = null;
    this.corporateOffersPage = null;
    this.corporateSolutionsPage = null;
    this.freeListingPage = null;
    this.rentAgreementPage = null;
    this.layoutBefore = null;
  }

  initPageObjects() {
    this.corporateOffersPage = new CorporateOffersPage(this.page);
    this.corporateSolutionsPage = new CorporateSolutionsPage(this.page);
    this.freeListingPage = new FreeListingPage(this.page);
    this.rentAgreementPage = new RentAgreementPage(this.page);
  }
}

setWorldConstructor(CustomWorld);
