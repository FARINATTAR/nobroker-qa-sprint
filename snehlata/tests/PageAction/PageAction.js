
class PageAction {
    constructor(page) {
        this.page = page;
    }

    async enterText(locator, value) {
        await locator.fill(value);
    }

    async clickElement(locator) {
        await locator.click();
    }

    async getText(locator) {
        return await locator.textContent();
    }

    async isVisible(locator) {
        return await locator.isVisible();
    }
}

module.exports = { PageAction };
