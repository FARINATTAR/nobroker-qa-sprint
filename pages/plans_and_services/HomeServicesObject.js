class HomeServicesObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.nobroker.in/home-services-in-pune';
        this.phoneError = page.getByText(
            'Please enter valid phone number',
            { exact: true }
        );
        this.addressDialog = page.getByRole('button', {
            name: 'Enter address manually'
        });
        this.addressSearch = page.getByPlaceholder('Search an area or address');
        this.addressSuggestion = page.getByRole('option')
            .filter({ hasText: 'Somwar Peth' })
            .first();
        this.confirmAddressButton = page.getByRole('button', {
            name: 'Confirm and proceed'
        });
        this.loginLink = page.getByText(/Log In/i).first();
        this.phoneInput = page.getByPlaceholder('Enter Mobile Number');
        this.continueButton = page.getByRole('button', {
            name: 'Continue',
            exact: true
        });
        this.faqAnswer = page.getByText(
            /Just click on the service required by you/,
            { exact: false }
        );
    }

    category(categoryName) {
        return this.page.getByText(categoryName, { exact: true }).first();
    }

    offerText(offer) {
        return this.page.getByText(new RegExp(offer));
    }

    faqQuestion(question) {
        return this.page.getByText(question, { exact: true });
    }
}

module.exports = { HomeServicesObject };
