const path = require('path');
const readXlsxFile = require('read-excel-file/node');
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the tenant plans page', async function () {
    await this.tenantPlansAction.open();
});

When('I view the {string} plan', async function (planName) {
    this.activeTenantPlan = this.tenantPlansObject.planCard(planName);
    await expect(this.activeTenantPlan).toBeVisible();
});

Then('the Freedom, Relax, and MoneyBack plans are visible', async function () {
    for (const planName of this.testData.planNames) {
        await expect(this.tenantPlansObject.planCard(planName)).toBeVisible();
    }
});

Then('the plan shows {string} owner contacts', async function (contactLimit) {
    await expect(this.activeTenantPlan).toContainText(contactLimit);
});

Then('the plan shows the benefit {string}', async function (benefit) {
    await expect(this.activeTenantPlan).toContainText(benefit);
});

When('I subscribe to the {string}', async function (planName) {
    await this.tenantPlansAction.subscribeTo(planName);
});

Then('the login or sign-up dialog is visible', async function () {
    await expect(this.tenantPlansObject.loginDialog).toBeVisible();
    await expect(this.tenantPlansObject.loginDialog).toContainText('Login/Sign up');
});

When('I open the tenant plan FAQ {string}', async function (question) {
    await this.tenantPlansAction.openFaq(question);
});

Then('the tenant plan FAQ answer is visible', async function () {
    await expect(this.tenantPlansObject.faqAnswer).toBeVisible();
});

Then('plan prices and contact limits match JSON and Excel test data', async function () {
    const workbookPath = path.join(
        __dirname,
        '..', '..', 'data',
        'tenant-plans-ddt.xlsx'
    );
    const [worksheet] = await readXlsxFile(workbookPath, {
        sheet: 'Tenant Plans'
    });

    expect(worksheet, 'Tenant Plans Excel sheet is missing').toBeTruthy();

    const [headers, ...rows] = worksheet.data;
    const columns = {
        planName: headers.indexOf('Plan Name'),
        price: headers.indexOf('Price'),
        contacts: headers.indexOf('Contact Limit')
    };
    expect(Object.values(columns).every(index => index >= 0),
        'Tenant Plans Excel sheet has missing columns'
    ).toBe(true);

    const excelRows = rows.map(row => ({
        planName: row[columns.planName],
        price: row[columns.price],
        contacts: row[columns.contacts]
    }));
    const jsonRows = this.testData.planData;

    expect(excelRows).toHaveLength(jsonRows.length);

    for (const expected of jsonRows) {
        const excelRow = excelRows.find(row => row.planName === expected.planName);
        expect(excelRow, `Excel data missing ${expected.planName}`).toBeTruthy();
        expect(excelRow.price).toBe(expected.price);
        expect(excelRow.contacts).toBe(expected.contacts);

        const card = this.tenantPlansObject.planCard(expected.planName);
        await expect(card).toContainText(expected.price);
        await expect(card).toContainText(expected.contacts);
    }
});
