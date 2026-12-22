const { PropertySearchObject } = require('./PropertySearchObject');

class PropertySearchAction {
    constructor(page) {
        this.page = page;
        this.propertySearchObject = new PropertySearchObject(page);
    }

    async open() {
        for (let attempt = 1; attempt <= 2; attempt += 1) {
            try {
                await this.page.goto(this.propertySearchObject.url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });
                await this.propertySearchObject.searchButton.waitFor({
                    state: 'visible',
                    timeout: 60000
                });
                await this.propertySearchObject.localityInput.waitFor({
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

    async selectTransaction(transactionType) {
        await this.propertySearchObject.transactionOption(transactionType).click();
    }

    async searchWithoutLocality() {
        await this.propertySearchObject.localityInput.fill('');
        await this.propertySearchObject.searchButton.click();
    }

    async enterLocality(locality) {
        await this.propertySearchObject.localityInput.fill(locality);
        await this.propertySearchObject.localityInput.press('ArrowDown');
    }
}

module.exports = { PropertySearchAction };
