class PropertySearchObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.nobroker.in/';
        this.cityButton = page.getByRole('button', { name: 'Select', exact: true });
        this.localityInput = page.locator('input[role="combobox"]');
        this.bhkButton = page.getByRole('button', { name: 'BHK Type', exact: true });
        this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
        this.suggestions = page.getByRole('option');
        this.localityValidation = page.getByText(
            /Please enter locality|Enter a locality|Select a locality/i
        );
    }

    transactionTab(transactionType) {
        const value = transactionType.toUpperCase();
        return this.page.locator(`input[name="nb-hh-pt"][value="${value}"]`);
    }

    transactionOption(transactionType) {
        return this.page.getByText(transactionType, { exact: true }).first();
    }
}

module.exports = { PropertySearchObject };
