const { HomeServicesObject } = require('./HomeServicesObject');

class HomeServicesAction {
    constructor(page) {
        this.page = page;
        this.homeServicesObject = new HomeServicesObject(page);
    }

    async open() {
        await this.page.goto(this.homeServicesObject.url, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        await this.homeServicesObject.addressDialog.waitFor({
            state: 'visible',
            timeout: 60000
        });
        await this.homeServicesObject.addressDialog.click();
        await this.homeServicesObject.addressSearch.fill('Pune Railway Station');
        await this.homeServicesObject.addressSuggestion.click();
        await this.homeServicesObject.confirmAddressButton.click();
        await this.homeServicesObject.category('Home Cleaning').waitFor({
            state: 'visible',
            timeout: 60000
        });
    }

    async submitInvalidPhone(phoneNumber) {
        await this.homeServicesObject.loginLink.click();
        await this.homeServicesObject.phoneInput.fill(phoneNumber);
        await this.homeServicesObject.continueButton.click();
    }

    async openFaq(question) {
        await this.homeServicesObject.faqQuestion(question).click();
    }
}

module.exports = { HomeServicesAction };
