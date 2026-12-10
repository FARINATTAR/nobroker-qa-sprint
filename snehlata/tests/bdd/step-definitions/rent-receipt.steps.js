const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the rent receipt generator', async function () {
    await expect(this.receipt.generateButton).toBeVisible();
});

Given('I fill the rent receipt form with valid details', async function () {
    await this.receipt.fillRentReceiptForm(this.testData.validRentReceipt);
});

When('I submit the rent receipt form', async function () {
    await this.receipt.generateReceipt();
});

When(
    'I submit the rent receipt form and wait for a PDF download',
    async function () {
        this.downloadPromise = this.page.waitForEvent('download', {
            timeout: 10000
        }).catch(() => null);
        await this.receipt.generateReceipt();
        this.download = await this.downloadPromise;
    }
);

When('I enter the invalid tenant phone from test data', async function () {
    await this.receipt.fillTenantPhone(
        this.testData.negativeCases.invalidTenantPhone
    );
});

When('I enter the zero rent amount from test data', async function () {
    await this.receipt.fillRentAmount(
        this.testData.negativeCases.zeroRentAmount
    );
});

When('I enter the negative rent amount from test data', async function () {
    await this.receipt.fillRentAmount(
        this.testData.negativeCases.negativeRentAmount
    );
});

When('I enter the invalid date range from test data', async function () {
    const { startDate, endDate } = this.testData.negativeCases.invalidDateRange;
    await this.receipt.fillReceiptStartDate(startDate);
    await this.receipt.fillReceiptEndDate(endDate);
});

When('I enter the valid owner PAN from test data', async function () {
    await this.receipt.fillOwnerPAN(this.testData.validRentReceipt.ownerPAN);
});

When('I enter the invalid owner PAN from test data', async function () {
    await this.receipt.fillOwnerPAN(
        this.testData.negativeCases.invalidOwnerPAN
    );
});

Then('all rent receipt form fields are visible', async function () {
    const fields = [
        this.receipt.tenantName,
        this.receipt.ownerName,
        this.receipt.tenantPhone,
        this.receipt.ownerPhone,
        this.receipt.rentAmount,
        this.receipt.ownerPAN,
        this.receipt.propertyAddress,
        this.receipt.ownerAddress,
        this.receipt.startDate,
        this.receipt.endDate,
        this.receipt.email
    ];

    for (const field of fields) {
        await expect(field).toBeVisible();
    }
});

Then('the form is populated with the valid test data', async function () {
    const data = this.testData.validRentReceipt;
    const expected = this.testData.expected;

    await expect(this.receipt.tenantName).toHaveValue(data.tenantName);
    await expect(this.receipt.ownerName).toHaveValue(data.ownerName);
    await expect(this.receipt.tenantPhone).toHaveValue(data.tenantPhone);
    await expect(this.receipt.ownerPhone).toHaveValue(data.ownerPhone);
    await expect(this.receipt.rentAmount).toHaveValue(expected.formattedRentAmount);
    await expect(this.receipt.ownerPAN).toHaveValue(data.ownerPAN);
    await expect(this.receipt.propertyAddress).toHaveValue(data.propertyAddress);
    await expect(this.receipt.ownerAddress).toHaveValue(data.ownerAddress);
    await expect(this.receipt.startDate).toHaveValue(expected.startDateDisplay);
    await expect(this.receipt.endDate).toHaveValue(expected.endDateDisplay);
    await expect(this.receipt.email).toHaveValue(data.email);
});

Then('the phone country code from test data is displayed', async function () {
    await expect(
        this.page.getByText(
            this.testData.expected.phoneCountryCode,
            { exact: true }
        ).first()
    ).toBeVisible();
});

Then('rent receipt output is visible', async function () {
    await expect(
        this.page.getByText(/receipt|success|download|print/i).first()
    ).toBeVisible();
});

Then('a required field message is visible', async function () {
    await expect(
        this.page.getByText(
            this.testData.expected.requiredFieldMessage,
            { exact: true }
        ).first()
    ).toBeVisible();
});

Then('the tenant phone field contains the invalid test value', async function () {
    await expect(this.receipt.tenantPhone).toHaveValue(
        this.testData.negativeCases.invalidTenantPhone
    );
});

Then('the rent amount field is empty', async function () {
    await expect(this.receipt.rentAmount).toHaveValue('');
});

Then('the rent amount field contains the formatted negative test value', async function () {
    await expect(this.receipt.rentAmount).toHaveValue(
        this.testData.negativeCases.formattedNegativeRentAmount
    );
});

Then('both receipt date fields are visible', async function () {
    await expect(this.receipt.startDate).toBeVisible();
    await expect(this.receipt.endDate).toBeVisible();
});

Then('the owner PAN field contains the valid test PAN', async function () {
    await expect(this.receipt.ownerPAN).toHaveValue(
        this.testData.validRentReceipt.ownerPAN
    );
});

Then('an invalid PAN message is visible', async function () {
    await expect(
        this.page.getByText(
            this.testData.expected.invalidPANMessage,
            { exact: true }
        )
    ).toBeVisible();
});

Then('any downloaded file is a PDF', function () {
    if (this.download) {
        expect(this.download.suggestedFilename().toLowerCase())
            .toContain(this.testData.expected.pdfExtension);
    }
});
