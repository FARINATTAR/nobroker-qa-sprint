const { BuyerPlansObject } = require('./BuyerPlansObject');

class BuyerPlansAction {
    constructor(page) {
        this.page = page;
        this.buyerPlansObject = new BuyerPlansObject(page);
    }

    async open() {
        await this.page.goto(this.buyerPlansObject.url, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
        await this.buyerPlansObject.planCard('Power Plan').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    async openFaq(question) {
        await this.buyerPlansObject.faqQuestion(question).click();
    }
}

module.exports = { BuyerPlansAction };
