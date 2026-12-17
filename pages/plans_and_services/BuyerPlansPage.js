class BuyerPlansPage {
    constructor(page) {
        this.page = page;
        this.activePlan = null;
        this.activeFaqAnswer = null;
    }

    async open() {
        await this.page.goto('https://www.nobroker.in/buyer/plans', {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
        await this.planCard('Power Plan').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    planCard(planName) {
        return this.page.locator('.freedomPlan').filter({
            has: this.page.getByText(planName, { exact: true })
        });
    }

    async openFaq(question) {
        await this.page.getByText(question, { exact: true }).click();
        this.activeFaqAnswer = this.page.getByText(
            /Expert Plan subscribers get personalized services/,
            { exact: false }
        );
    }
}

module.exports = { BuyerPlansPage };
