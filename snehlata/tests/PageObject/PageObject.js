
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

    async fillRentReceiptForm() {
        await this.tenantName.fill('Sneha Patil');
        await this.ownerName.fill('Rahul Sharma');

        await this.tenantPhone.fill('9876543210');
        await this.ownerPhone.fill('9876501234');

        await this.rentAmount.fill('15000');
        await this.ownerPAN.fill('ABCDE1234F');

        await this.propertyAddress.fill(
            'Pune, Maharashtra'
        );

        await this.ownerAddress.fill(
            'Mumbai, Maharashtra'
        );

        await this.startDate.fill('2026-04-01');
        await this.endDate.fill('2026-04-30');

        await this.email.fill('sneha.test@example.com');
    }

    async generateReceipt() {
        await this.generateButton.click();
    }
}

module.exports = { RentReceiptPage };
