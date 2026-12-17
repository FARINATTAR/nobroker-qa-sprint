const { expect } = require('@playwright/test');

class PropertySearchPage {
    constructor(page) {
        this.page = page;
        this.cityButton = page.getByRole('button', { name: 'Select', exact: true });
        this.localityInput = page.locator('input[role="combobox"]');
        this.bhkButton = page.getByRole('button', { name: 'BHK Type', exact: true });
        this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
        this.suggestions = page.getByRole('option');
        this.localityValidation = page.getByText(
            /Please enter locality|Enter a locality|Select a locality/i
        );
    }

    async open() {
        for (let attempt = 1; attempt <= 2; attempt += 1) {
            try {
                await this.page.goto('https://www.nobroker.in/', {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });
                await this.searchButton.waitFor({
                    state: 'visible',
                    timeout: 60000
                });
                await this.localityInput.waitFor({
                    state: 'visible',
                    timeout: 60000
                });
                return;
            } catch (error) {
                if (attempt === 2) {
                    throw error;
                }
                await this.page.waitForTimeout(1000);
            }
        }
    }

    transactionTab(transactionType) {
        const value = transactionType.toUpperCase();
        return this.page.locator(`input[name="nb-hh-pt"][value="${value}"]`);
    }

    async selectTransaction(transactionType) {
        await this.page.getByText(transactionType, { exact: true }).first().click();
        await expect(this.transactionTab(transactionType)).toBeChecked();
    }

    async searchWithoutLocality() {
        await this.localityInput.fill('');
        await this.searchButton.click();
    }

    async enterLocality(locality) {
        await this.localityInput.fill(locality);
        await this.localityInput.press('ArrowDown');
    }
}

module.exports = { PropertySearchPage };
