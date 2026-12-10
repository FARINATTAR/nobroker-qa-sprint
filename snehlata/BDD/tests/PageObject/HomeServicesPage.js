class HomeServicesPage {
    constructor(page) {
        this.page = page;
        this.phoneError = page.getByText(
            'Please enter valid phone number',
            { exact: true }
        );
        this.activeFaqAnswer = null;
    }

    async open() {
        await this.page.goto(
            'https://www.nobroker.in/home-services-in-pune',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        const addressDialog = this.page.getByRole('button', {
            name: 'Enter address manually'
        });
        await addressDialog.waitFor({ state: 'visible', timeout: 60000 });
        await addressDialog.click();

        const addressSearch = this.page.getByPlaceholder(
            'Search an area or address'
        );
        await addressSearch.fill('Pune Railway Station');
        await this.page.getByRole('option')
            .filter({ hasText: 'Somwar Peth' })
            .first()
            .click();
        await this.page.getByRole('button', {
            name: 'Confirm and proceed'
        }).click();

        await this.category('Home Cleaning').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    category(categoryName) {
        return this.page.getByText(categoryName, { exact: true }).first();
    }

    async submitInvalidPhone(phoneNumber) {
        await this.page.getByText(/Log In/i).first().click();
        const phoneInput = this.page.getByPlaceholder(
            'Enter Mobile Number'
        );
        await phoneInput.fill(phoneNumber);
        await this.page.getByRole('button', {
            name: 'Continue',
            exact: true
        }).click();
    }

    async openFaq(question) {
        const questionLocator = this.page.getByText(question, { exact: true });
        await questionLocator.click();
        this.activeFaqAnswer = this.page.getByText(
            /Just click on the service required by you/,
            { exact: false }
        );
    }
}

module.exports = { HomeServicesPage };
