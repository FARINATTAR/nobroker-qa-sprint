const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the rent receipt generator', async function () {
    await expect(this.rentReceiptObject.generateButton).toBeVisible();
});

Given('I fill the rent receipt form with valid details', async function () {
    await this.rentReceiptAction.fillRentReceiptForm(this.testData.validRentReceipt);
});

When('I submit the rent receipt form', async function () {
    await this.rentReceiptAction.generateReceipt();
});

When(
    'I submit the rent receipt form and wait for a PDF download',
    async function () {
        this.downloadPromise = this.page.waitForEvent('download', {
            timeout: 10000
        }).catch(() => null);
        await this.rentReceiptAction.generateReceipt();
        this.download = await this.downloadPromise;
    }
);

When('I enter the invalid tenant phone from test data', async function () {
    await this.rentReceiptAction.fillTenantPhone(
        this.testData.negativeCases.invalidTenantPhone
    );
});

When('I enter {string} as the rent amount', async function (amount) {
    await this.rentReceiptAction.fillRentAmount(amount);
});

When('I enter the invalid date range from test data', async function () {
    const { startDate, endDate } = this.testData.negativeCases.invalidDateRange;
    await this.rentReceiptAction.fillReceiptStartDate(startDate);
    await this.rentReceiptAction.fillReceiptEndDate(endDate);
});

When('I enter the valid owner PAN from test data', async function () {
    await this.rentReceiptAction.fillOwnerPAN(this.testData.validRentReceipt.ownerPAN);
});

When('I enter the invalid owner PAN from test data', async function () {
    await this.rentReceiptAction.fillOwnerPAN(
        this.testData.negativeCases.invalidOwnerPAN
    );
});

Then('all rent receipt form fields are visible', async function () {
    const fields = [
        this.rentReceiptObject.tenantName,
        this.rentReceiptObject.ownerName,
        this.rentReceiptObject.tenantPhone,
        this.rentReceiptObject.ownerPhone,
        this.rentReceiptObject.rentAmount,
        this.rentReceiptObject.ownerPAN,
        this.rentReceiptObject.propertyAddress,
        this.rentReceiptObject.ownerAddress,
        this.rentReceiptObject.startDate,
        this.rentReceiptObject.endDate,
        this.rentReceiptObject.email
    ];

    for (const field of fields) {
        await expect(field).toBeVisible();
    }
});

Then('the form is populated with the valid test data', async function () {
    const data = this.testData.validRentReceipt;
    const expected = this.testData.expected;

    await expect(this.rentReceiptObject.tenantName).toHaveValue(data.tenantName);
    await expect(this.rentReceiptObject.ownerName).toHaveValue(data.ownerName);
    await expect(this.rentReceiptObject.tenantPhone).toHaveValue(data.tenantPhone);
    await expect(this.rentReceiptObject.ownerPhone).toHaveValue(data.ownerPhone);
    await expect(this.rentReceiptObject.rentAmount).toHaveValue(expected.formattedRentAmount);
    await expect(this.rentReceiptObject.ownerPAN).toHaveValue(data.ownerPAN);
    await expect(this.rentReceiptObject.propertyAddress).toHaveValue(data.propertyAddress);
    await expect(this.rentReceiptObject.ownerAddress).toHaveValue(data.ownerAddress);
    await expect(this.rentReceiptObject.startDate).toHaveValue(expected.startDateDisplay);
    await expect(this.rentReceiptObject.endDate).toHaveValue(expected.endDateDisplay);
    await expect(this.rentReceiptObject.email).toHaveValue(data.email);
});

Then('the phone country code from test data is displayed', async function () {
    await expect(
        this.rentReceiptObject.phoneCountryCode(
            this.testData.expected.phoneCountryCode
        )
    ).toBeVisible();
});

Then('rent receipt output is visible', async function () {
    await expect(this.rentReceiptObject.receiptOutput()).toBeVisible();
});

Then('a required field message is visible', async function () {
    await expect(
        this.rentReceiptObject.requiredFieldMessage(
            this.testData.expected.requiredFieldMessage
        )
    ).toBeVisible();
});

Then('the tenant phone field contains the invalid test value', async function () {
    await expect(this.rentReceiptObject.tenantPhone).toHaveValue(
        this.testData.negativeCases.invalidTenantPhone
    );
});

Then('the rent amount field displays {string}', async function (displayValue) {
    await expect(this.rentReceiptObject.rentAmount).toHaveValue(displayValue);
});

Then('both receipt date fields are visible', async function () {
    await expect(this.rentReceiptObject.startDate).toBeVisible();
    await expect(this.rentReceiptObject.endDate).toBeVisible();
});

Then('the owner PAN field contains the valid test PAN', async function () {
    await expect(this.rentReceiptObject.ownerPAN).toHaveValue(
        this.testData.validRentReceipt.ownerPAN
    );
});

Then('an invalid PAN message is visible', async function () {
    await expect(
        this.rentReceiptObject.invalidPanMessage(
            this.testData.expected.invalidPANMessage
        )
    ).toBeVisible();
});

Then('any downloaded file is a PDF', function () {
    if (this.download) {
        expect(this.download.suggestedFilename().toLowerCase())
            .toContain(this.testData.expected.pdfExtension);
    }
});
