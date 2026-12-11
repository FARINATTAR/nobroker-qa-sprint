import { setWorldConstructor } from '@cucumber/cucumber';

class TestWorld {
  constructor({ attach, log }) {
    this.attach = attach;
    this.log = log;
    this.browser = undefined;
    this.context = undefined;
    this.page = undefined;
    this.nriPage = undefined;
    this.tuitionFeePage = undefined;
    this.clickEarnPage = undefined;
  }
}

setWorldConstructor(TestWorld);
