const path = require('path');
const readXlsxFile = require('read-excel-file/node');
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I open the property search page', async function () {
    await this.propertySearch.open();
});

Then('the city, locality, BHK, and Search controls are visible', async function () {
    await expect(this.propertySearch.cityButton).toBeVisible();
    await expect(this.propertySearch.localityInput).toBeVisible();
    await expect(this.propertySearch.bhkButton).toBeVisible();
    await expect(this.propertySearch.searchButton).toBeVisible();
});

When('I select the {string} transaction', async function (transactionType) {
    await this.propertySearch.selectTransaction(transactionType);
});

Then('the {string} tab is selected', async function (transactionType) {
    await expect(
        this.propertySearch.transactionTab(transactionType)
    ).toBeChecked();
});

When('I search without entering a locality', async function () {
    await this.propertySearch.searchWithoutLocality();
});

Then('a locality validation message is displayed', async function () {
    await expect(this.propertySearch.localityValidation).toBeVisible();
});

When('I enter {string} in the locality search', async function (locality) {
    await this.propertySearch.enterLocality(locality);
});

Then('locality suggestions are displayed', async function () {
    await expect(this.propertySearch.suggestions.first()).toBeVisible();
});

Then('search values and transaction types match JSON and Excel test data', async function () {
    const workbookPath = path.join(
        __dirname,
        '..',
        'test-data',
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
        await this.propertySearch.selectTransaction(searchCase.transaction);
        await expect(
            this.propertySearch.transactionTab(searchCase.transaction)
        ).toBeChecked();
        await this.propertySearch.enterLocality(searchCase.locality);
        await expect(this.propertySearch.suggestions.first()).toBeVisible();
    }
});
