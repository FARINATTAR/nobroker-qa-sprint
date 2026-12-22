class RentReceiptObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.nobroker.in/online-rent-receipt-generator/';

        this.tenantName = page.getByPlaceholder("Tenant's Name");
        this.ownerName = page.getByPlaceholder("Owner's Name");
        this.tenantPhone = page.getByPlaceholder("Tenant's Phone");
        this.ownerPhone = page.getByPlaceholder("Owner's Phone");
        this.rentAmount = page.getByPlaceholder('Monthly Rent in Rs.');
        this.ownerPAN = page.getByPlaceholder("Owner's PAN");
        this.propertyAddress = page.getByPlaceholder(
            'Address of property as required in rent receipts'
        );
        this.ownerAddress = page.getByPlaceholder(
            'Current Adress of the owner as required in rental receipts'
        );
        this.startDate = page.getByPlaceholder('Receipt Start Date').nth(0);
        this.endDate = page.getByPlaceholder('Receipt Start Date').nth(1);
        this.email = page.getByPlaceholder('Email to receive PDF link');
        this.generateButton = page.getByRole('button', {
            name: /Generate Rent Receipt Now/i
        });
        this.datePickerMonth = page.locator('.react-datepicker__current-month');
    }

    dateNavigationButton(direction) {
        return this.page.getByRole('button', {
            name: direction === 'previous' ? 'Previous Month' : 'Next month'
        });
    }

    datePickerDay(day) {
        return this.page.locator(
            `.react-datepicker__day:not(.react-datepicker__day--outside-month)[aria-label="day-${day}"]`
        );
    }

    phoneCountryCode(countryCode) {
        return this.page.getByText(countryCode, { exact: true }).first();
    }

    receiptOutput() {
        return this.page.getByText(/receipt|success|download|print/i).first();
    }

    requiredFieldMessage(message) {
        return this.page.getByText(message, { exact: true }).first();
    }

    invalidPanMessage(message) {
        return this.page.getByText(message, { exact: true });
    }
}

module.exports = { RentReceiptObject };
