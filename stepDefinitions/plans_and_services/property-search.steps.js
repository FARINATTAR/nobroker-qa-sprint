const path = require('path');
const readXlsxFile = require('read-excel-file/node');
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the property search page', async function () {
    await this.propertySearchAction.open();
});

Then('the city, locality, BHK, and Search controls are visible', async function () {
    await expect(this.propertySearchObject.cityButton).toBeVisible();
    await expect(this.propertySearchObject.localityInput).toBeVisible();
    await expect(this.propertySearchObject.bhkButton).toBeVisible();
    await expect(this.propertySearchObject.searchButton).toBeVisible();
});

When('I select the {string} transaction', async function (transactionType) {
    await this.propertySearchAction.selectTransaction(transactionType);
});

Then('the {string} tab is selected', async function (transactionType) {
    await expect(
        this.propertySearchObject.transactionTab(transactionType)
    ).toBeChecked();
});

When('I search without entering a locality', async function () {
    await this.propertySearchAction.searchWithoutLocality();
});

Then('a locality validation message is displayed', async function () {
    await expect(this.propertySearchObject.localityValidation).toBeVisible();
});

When('I enter {string} in the locality search', async function (locality) {
    await this.propertySearchAction.enterLocality(locality);
});

Then('locality suggestions are displayed', async function () {
    await expect(this.propertySearchObject.suggestions.first()).toBeVisible();
});

Then('search values and transaction types match JSON and Excel test data', async function () {
    const workbookPath = path.join(
        __dirname,
        '..', '..', 'data',
        'property-search-ddt.xlsx'
    );
    const [worksheet] = await readXlsxFile(workbookPath, {
        sheet: 'Property Search'
    });

    expect(worksheet, 'Property Search Excel sheet is missing').toBeTruthy();

    const [headers, ...rows] = worksheet.data;
    const columns = {
        transaction: headers.indexOf('Transaction'),
        locality: headers.indexOf('Locality')
    };
    expect(Object.values(columns).every(index => index >= 0),
        'Property Search Excel sheet has missing columns'
    ).toBe(true);

    const excelRows = rows.map(row => ({
        transaction: row[columns.transaction],
        locality: row[columns.locality]
    }));

    expect(excelRows).toEqual(this.testData.searchCases);

    for (const searchCase of this.testData.searchCases) {
        await this.propertySearchAction.selectTransaction(searchCase.transaction);
        await expect(
            this.propertySearchObject.transactionTab(searchCase.transaction)
        ).toBeChecked();
        await this.propertySearchAction.enterLocality(searchCase.locality);
        await expect(this.propertySearchObject.suggestions.first()).toBeVisible();
    }
});
