
const { PageAction } = require('../PageAction/PageAction');

class RentReceiptPage {

    constructor(page) {
        this.page = page;
        this.action = new PageAction(page);

        // Form fields
        this.tenantName = page.getByPlaceholder("Tenant's Name");
        this.ownerName = page.getByPlaceholder("Owner's Name");

        this.tenantPhone = page.getByPlaceholder("Tenant's Phone");
        this.ownerPhone = page.getByPlaceholder("Owner's Phone");

        this.rentAmount = page.getByPlaceholder("Monthly Rent in Rs.");
        this.ownerPAN = page.getByPlaceholder("Owner's PAN");

        this.propertyAddress = page.getByPlaceholder(
            "Address of property as required in rent receipts"
        );
        this.ownerAddress = page.getByPlaceholder(
            "Current Adress of the owner as required in rental receipts"
        );

        this.startDate = page.getByPlaceholder("Receipt Start Date").nth(0);
        this.endDate = page.getByPlaceholder("Receipt Start Date").nth(1);

        this.email = page.getByPlaceholder("Email to receive PDF link");

        this.generateButton = page.getByRole('button', {
            name: /Generate Rent Receipt Now/i
        });
    }

    async fillRentReceiptForm(data) {
        await this.tenantName.fill(data.tenantName);
        await this.ownerName.fill(data.ownerName);
        await this.tenantPhone.fill(data.tenantPhone);
        await this.ownerPhone.fill(data.ownerPhone);
        await this.rentAmount.fill(data.rentAmount);
        await this.ownerPAN.fill(data.ownerPAN);
        await this.propertyAddress.fill(data.propertyAddress);
        await this.ownerAddress.fill(data.ownerAddress);
        await this.email.fill(data.email);
        await this.selectDate(this.startDate, data.startDate);
        await this.selectDate(this.endDate, data.endDate);
    }

    async fillTenantPhone(phoneNumber) {
        await this.tenantPhone.fill(phoneNumber);
    }

    async fillRentAmount(amount) {
        await this.rentAmount.fill(amount);
    }

    async fillReceiptStartDate(date) {
        await this.selectDate(this.startDate, date);
    }

    async fillReceiptEndDate(date) {
        await this.selectDate(this.endDate, date);
    }

    async fillOwnerPAN(pan) {
        await this.ownerPAN.fill(pan);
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

        const monthCaption = this.page.locator(
            '.react-datepicker__current-month'
        );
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
        const navigationButton = this.page.getByRole('button', {
            name: monthDifference < 0 ? 'Previous Month' : 'Next month'
        });

        for (let index = 0; index < Math.abs(monthDifference); index += 1) {
            await navigationButton.click();
        }

        await this.page.locator(
            `.react-datepicker__day:not(.react-datepicker__day--outside-month)[aria-label="day-${day}"]`
        ).click();
    }

    async generateReceipt() {
        await this.generateButton.click();
    }
}

module.exports = { RentReceiptPage };
