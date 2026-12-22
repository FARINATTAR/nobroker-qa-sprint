const path = require('path');
const readXlsxFile = require('read-excel-file/node');
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the Buyer Plans page', async function () {
    await this.buyerPlansAction.open();
});

Then('the Power, Property Expert, and Property Expert MoneyBack plans are visible', async function () {
    for (const planName of this.testData.planNames) {
        await expect(this.buyerPlansObject.planCard(planName)).toBeVisible();
    }
});

When('I view the {string} buyer plan', async function (planName) {
    this.activeBuyerPlan = this.buyerPlansObject.planCard(planName);
    await expect(this.activeBuyerPlan).toBeVisible();
});

Then('the buyer plan shows {string} seller contacts', async function (contactLimit) {
    await expect(this.activeBuyerPlan).toContainText(contactLimit);
});

Then('the buyer plan shows the benefit {string}', async function (benefit) {
    await expect(this.activeBuyerPlan).toContainText(benefit);
});

Then('the Power Plan does not show {string} seller contacts', async function (incorrectLimit) {
    await expect(this.buyerPlansObject.planCard('Power Plan'))
        .not.toContainText(incorrectLimit);
});

When('I open the Buyer Plans FAQ {string}', async function (question) {
    await this.buyerPlansAction.openFaq(question);
});

Then('the corresponding Buyer Plans FAQ answer is visible', async function () {
    await expect(this.buyerPlansObject.faqAnswer).toBeVisible();
});

Then('buyer plan prices and contact limits match JSON and Excel test data', async function () {
    const workbookPath = path.join(
        __dirname,
        '..', '..', 'data',
        'buyer-plans-ddt.xlsx'
    );
    const [worksheet] = await readXlsxFile(workbookPath, {
        sheet: 'Buyer Plans'
    });

    expect(worksheet, 'Buyer Plans Excel sheet is missing').toBeTruthy();

    const [headers, ...rows] = worksheet.data;
    const columns = {
        planName: headers.indexOf('Plan Name'),
        price: headers.indexOf('Price'),
        contacts: headers.indexOf('Contact Limit')
    };
    expect(Object.values(columns).every(index => index >= 0),
        'Buyer Plans Excel sheet has missing columns'
    ).toBe(true);

    const excelRows = rows.map(row => ({
        planName: row[columns.planName],
        price: row[columns.price],
        contacts: row[columns.contacts]
    }));

    const jsonRows = this.testData.plans.map(plan => ({
        planName: plan.planName,
        price: plan.price,
        contacts: plan.contacts
    }));
    expect(excelRows).toEqual(jsonRows);

    for (const plan of this.testData.plans) {
        const card = this.buyerPlansObject.planCard(plan.planName);
        await expect(card).toContainText(plan.price);
        await expect(card).toContainText(plan.contacts);
    }
});
