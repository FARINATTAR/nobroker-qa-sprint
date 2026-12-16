class TenantPlansPage {
    constructor(page) {
        this.page = page;
        this.activePlan = null;
        this.activeFaqAnswer = null;
        this.loginDialog = page.locator('.login-signup');
    }

    async open() {
        await this.page.goto('https://www.nobroker.in/tenant/plans', {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
        await this.planCard('Freedom Plan').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    planCard(planName) {
        return this.page.locator('.freedomPlan').filter({
            has: this.page.getByText(planName, { exact: true })
        });
    }

    async subscribeTo(planName) {
        const card = this.planCard(planName);
        await card.getByRole('button', { name: 'Subscribe', exact: true }).click();
    }

    async openFaq(question) {
        const questionLocator = this.page.getByText(question, { exact: true });
        await questionLocator.click();
        this.activeFaqAnswer = this.page.getByText(
            /Relax plan and Assure plan subscriber gets personalized services/,
            { exact: false }
        );
    }
}

module.exports = { TenantPlansPage };
