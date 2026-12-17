class BuyerPlansObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.nobroker.in/buyer/plans';
        this.faqAnswer = page.getByText(
            /Expert Plan subscribers get personalized services/,
            { exact: false }
        );
    }

    planCard(planName) {
        return this.page.locator('.freedomPlan').filter({
            has: this.page.getByText(planName, { exact: true })
        });
    }

    faqQuestion(question) {
        return this.page.getByText(question, { exact: true });
    }
}

module.exports = { BuyerPlansObject };
