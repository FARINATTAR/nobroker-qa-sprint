const path = require('path');
const readXlsxFile = require('read-excel-file/node');
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the Home Services page', async function () {
    await this.homeServicesAction.open();
});

Then('the Home Cleaning, Packers & Movers, and Painting categories are visible', async function () {
    for (const category of this.testData.categories) {
        await expect(this.homeServicesObject.category(category.name)).toBeVisible();
    }
});

When('I view the {string} service', async function (serviceName) {
    await expect(this.homeServicesObject.category(serviceName)).toBeVisible();
});

Then('the service displays {string}', async function (offerText) {
    await expect(this.homeServicesObject.offerText(offerText)).toBeVisible();
});

When('I open login and enter an invalid mobile number', async function () {
    await this.homeServicesAction.submitInvalidPhone(
        this.testData.negativeCases.invalidMobile
    );
});

Then('a valid phone number error is displayed', async function () {
    await expect(this.homeServicesObject.phoneError).toBeVisible();
    await expect(this.homeServicesObject.phoneError).toHaveText(
        this.testData.expected.invalidPhoneMessage
    );
});

When('I open the Home Services FAQ {string}', async function (question) {
    await this.homeServicesAction.openFaq(question);
});

Then('the Home Services FAQ answer is visible', async function () {
    await expect(this.homeServicesObject.faqAnswer).toBeVisible();
});

Then('category names and offers match JSON and Excel test data', async function () {
    const workbookPath = path.join(
        __dirname,
        '..', '..', 'data',
        'home-services-ddt.xlsx'
    );
    const [worksheet] = await readXlsxFile(workbookPath, {
        sheet: 'Home Services'
    });

    expect(worksheet, 'Home Services Excel sheet is missing').toBeTruthy();

    const [headers, ...rows] = worksheet.data;
    const columns = {
        category: headers.indexOf('Category'),
        offer: headers.indexOf('Offer')
    };
    expect(Object.values(columns).every(index => index >= 0),
        'Home Services Excel sheet has missing columns'
    ).toBe(true);

    const excelRows = rows.map(row => ({
        category: row[columns.category],
        offer: row[columns.offer]
    }));

    const jsonRows = this.testData.categories.map(category => ({
        category: category.name,
        offer: category.offer
    }));
    expect(excelRows).toEqual(jsonRows);

    for (const category of this.testData.categories) {
        await expect(this.homeServicesObject.category(category.name)).toBeVisible();
        await expect(this.homeServicesObject.offerText(category.offer)).toBeVisible();
    }
});
