class TenantPlansObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.nobroker.in/tenant/plans';
        this.loginDialog = page.locator('.login-signup');
        this.faqAnswer = page.getByText(
            /Relax plan and Assure plan subscriber gets personalized services/,
            { exact: false }
        );
    }

    planCard(planName) {
        return this.page.locator('.freedomPlan').filter({
            has: this.page.getByText(planName, { exact: true })
        });
    }

    subscribeButton(planName) {
        return this.planCard(planName).getByRole('button', {
            name: 'Subscribe',
            exact: true
        });
    }

    faqQuestion(question) {
        return this.page.getByText(question, { exact: true });
    }
}

module.exports = { TenantPlansObject };
