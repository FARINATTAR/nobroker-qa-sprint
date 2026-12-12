const { setWorldConstructor, World, setDefaultTimeout } = require('@cucumber/cucumber');

setDefaultTimeout(90 * 1000);

class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.browser = null;
    this.context = null;
    this.page = null;
    this.browserName = null;
    this.searchAction = null;
    this.paintingCleaningAction = null;
    this.referAndEarnAction = null;
    this.packersMoversAction = null;
    this.blogAction = null;
  }
}

setWorldConstructor(CustomWorld);
