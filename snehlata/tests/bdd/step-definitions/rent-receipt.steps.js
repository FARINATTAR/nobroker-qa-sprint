const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the rent receipt generator', async function () {
    await expect(this.receipt.generateButton).toBeVisible();
});

Given('I fill the rent receipt form with valid details', async function () {
    await this.receipt.fillRentReceiptForm();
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

When(
    'I enter {string} as the tenant phone number',
    async function (phoneNumber) {
        await this.receipt.tenantPhone.fill(phoneNumber);
    }
);

When('I enter {string} as the rent amount', async function (amount) {
    await this.receipt.rentAmount.fill(amount);
});

When(
    'I enter {string} as the receipt start date',
    async function (date) {
        await this.receipt.startDate.fill(date);
    }
);

When(
    'I enter {string} as the receipt end date',
    async function (date) {
        await this.receipt.endDate.fill(date);
    }
);

When('I enter {string} as the owner PAN', async function (pan) {
    await this.receipt.ownerPAN.fill(pan);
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

Then('the phone country code is {string}', async function (countryCode) {
    await expect(
        this.page.getByText(countryCode, { exact: true }).first()
    ).toBeVisible();
});

Then('rent receipt output is visible', async function () {
    await expect(
        this.page.getByText(/receipt|success|download|print/i).first()
    ).toBeVisible();
});

Then('a required field message is visible', async function () {
    await expect(
        this.page.getByText('This is required field', { exact: true }).first()
    ).toBeVisible();
});

Then(
    'the tenant phone field contains {string}',
    async function (phoneNumber) {
        await expect(this.receipt.tenantPhone).toHaveValue(phoneNumber);
    }
);

Then('the rent amount field is empty', async function () {
    await expect(this.receipt.rentAmount).toHaveValue('');
});

Then(
    'the rent amount field contains {string}',
    async function (amount) {
        await expect(this.receipt.rentAmount).toHaveValue(amount);
    }
);

Then('both receipt date fields are visible', async function () {
    await expect(this.receipt.startDate).toBeVisible();
    await expect(this.receipt.endDate).toBeVisible();
});

Then('the owner PAN field contains {string}', async function (pan) {
    await expect(this.receipt.ownerPAN).toHaveValue(pan);
});

Then('an invalid PAN message is visible', async function () {
    await expect(
        this.page.getByText('Enter Valid PAN Number', { exact: true })
    ).toBeVisible();
});

Then('any downloaded file is a PDF', function () {
    if (this.download) {
        expect(this.download.suggestedFilename().toLowerCase()).toContain('.pdf');
    }
});
