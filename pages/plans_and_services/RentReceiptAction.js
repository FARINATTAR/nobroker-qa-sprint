const { RentReceiptObject } = require('./RentReceiptObject');

class RentReceiptAction {
    constructor(page) {
        this.page = page;
        this.rentReceiptObject = new RentReceiptObject(page);
    }

    async openPage() {
        await this.page.goto(this.rentReceiptObject.url, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
    }

    async waitForPage() {
        await Promise.all([
            this.rentReceiptObject.tenantName.waitFor({
                state: 'visible',
                timeout: 60000
            }),
            this.rentReceiptObject.ownerPAN.waitFor({
                state: 'visible',
                timeout: 60000
            }),
            this.rentReceiptObject.generateButton.waitFor({
                state: 'visible',
                timeout: 60000
            })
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

    async fillRentReceiptForm(data) {
        const object = this.rentReceiptObject;
        await object.tenantName.fill(data.tenantName);
        await object.ownerName.fill(data.ownerName);
        await object.tenantPhone.fill(data.tenantPhone);
        await object.ownerPhone.fill(data.ownerPhone);
        await object.rentAmount.fill(data.rentAmount);
        await object.ownerPAN.fill(data.ownerPAN);
        await object.propertyAddress.fill(data.propertyAddress);
        await object.ownerAddress.fill(data.ownerAddress);
        await object.email.fill(data.email);
        await this.selectDate(object.startDate, data.startDate);
        await this.selectDate(object.endDate, data.endDate);
    }

    async fillTenantPhone(phoneNumber) {
        await this.rentReceiptObject.tenantPhone.fill(phoneNumber);
    }

    async fillRentAmount(amount) {
        await this.rentReceiptObject.rentAmount.fill(amount);
    }

    async fillReceiptStartDate(date) {
        await this.selectDate(this.rentReceiptObject.startDate, date);
    }

    async fillReceiptEndDate(date) {
        await this.selectDate(this.rentReceiptObject.endDate, date);
    }

    async fillOwnerPAN(pan) {
        await this.rentReceiptObject.ownerPAN.fill(pan);
    }

    async selectDate(locator, dateValue) {
        const [year, month, day] = dateValue.split('-').map(Number);
        const target = new Date(Date.UTC(year, month - 1, day));

        if (
            target.getUTCFullYear() !== year ||
            target.getUTCMonth() !== month - 1 ||
            target.getUTCDate() !== day
        ) {
            throw new Error(`Invalid date in test data: "${dateValue}"`);
        }

        await locator.click();

        const monthCaption = this.rentReceiptObject.datePickerMonth;
        await monthCaption.waitFor({ state: 'visible' });

        const displayedMonth = (await monthCaption.textContent()).trim();
        const match = displayedMonth.match(/^([A-Za-z]+)\s+(\d{4})$/);
        if (!match) {
            throw new Error(
                `Unable to read displayed date-picker month: "${displayedMonth}"`
            );
        }

        const displayedDate = new Date(
            Date.parse(`${match[1]} 1, ${match[2]}`)
        );
        const monthDifference =
            (year - displayedDate.getFullYear()) * 12 +
            (month - 1 - displayedDate.getMonth());
        const direction = monthDifference < 0 ? 'previous' : 'next';
        const navigationButton =
            this.rentReceiptObject.dateNavigationButton(direction);

        for (let index = 0; index < Math.abs(monthDifference); index += 1) {
            await navigationButton.click();
        }

        await this.rentReceiptObject.datePickerDay(day).click();
    }

    async generateReceipt() {
        await this.rentReceiptObject.generateButton.click();
    }
}

module.exports = { RentReceiptAction };
