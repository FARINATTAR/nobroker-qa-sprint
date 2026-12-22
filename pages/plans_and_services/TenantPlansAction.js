const { TenantPlansObject } = require('./TenantPlansObject');

class TenantPlansAction {
    constructor(page) {
        this.page = page;
        this.tenantPlansObject = new TenantPlansObject(page);
    }

    async open() {
        await this.page.goto(this.tenantPlansObject.url, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
        await this.tenantPlansObject.planCard('Freedom Plan').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    async subscribeTo(planName) {
        await this.tenantPlansObject.subscribeButton(planName).click();
    }

    async openFaq(question) {
        await this.tenantPlansObject.faqQuestion(question).click();
    }
}

module.exports = { TenantPlansAction };
