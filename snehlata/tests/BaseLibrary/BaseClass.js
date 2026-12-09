
const { test, expect } = require('@playwright/test');

class BaseClass {
    constructor(page) {
        this.page = page;
    }

    async openWebsite() {
        const url = 'https://www.nobroker.in/online-rent-receipt-generator/';

        for (let attempt = 1; attempt <= 2; attempt += 1) {
            try {
                await this.page.goto(url, {
                    waitUntil: 'domcontentloaded',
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

    async waitForPage() {
        await Promise.all([
            this.page.getByPlaceholder("Tenant's Name").waitFor({
                state: 'visible',
                timeout: 60000
            }),
            this.page.getByPlaceholder("Owner's PAN").waitFor({
                state: 'visible',
                timeout: 60000
            }),
            this.page.getByRole('button', {
                name: /Generate Rent Receipt Now/i
            }).waitFor({ state: 'visible', timeout: 60000 })
        ]);

        await this.page.waitForFunction(
            () => {
                const form = document.querySelector('form');
                const propsKey = form && Object.keys(form).find(key =>
                    key.startsWith('__reactProps$')
                );

                return Boolean(
                    propsKey &&
                    typeof form[propsKey].onSubmit === 'function'
                );
            },
            null,
            { timeout: 60000 }
        );
    }
}

module.exports = { BaseClass, test, expect };
