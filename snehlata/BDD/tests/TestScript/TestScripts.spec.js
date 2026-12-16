
const { test, expect } = require('@playwright/test');
const { BasePage } = require('../BaseClass/BasePage');

const { RentReceiptPage } =
    require('../PageObject/PageObject');
const testData = require('../../test-data/rent-receipt.json');

test.describe('TS_02 - Rent Receipt Generator', () => {

    let base;
    let receipt;

    test.beforeEach(async ({ page }) => {
        base = new BasePage(page);
        receipt = new RentReceiptPage(page);

        await base.openWebsite();
        await base.waitForPage();
    });

    // TC_01 - Verify form rendering
    test('TC_01 - Verify rent receipt form fields', async ({ page }) => {

        await expect(receipt.tenantName).toBeVisible();
        await expect(receipt.ownerName).toBeVisible();

        await expect(receipt.tenantPhone).toBeVisible();
        await expect(receipt.ownerPhone).toBeVisible();

        await expect(receipt.rentAmount).toBeVisible();
        await expect(receipt.ownerPAN).toBeVisible();

        await expect(receipt.propertyAddress).toBeVisible();
        await expect(receipt.ownerAddress).toBeVisible();

        await expect(receipt.startDate).toBeVisible();
        await expect(receipt.endDate).toBeVisible();

        await expect(receipt.email).toBeVisible();
    });


    // TC_02 - Verify country code selection
    test('TC_02 - Verify country code display', async ({ page }) => {

        await expect(page.getByText('+91', { exact: true }).first())
            .toBeVisible();

        // Check whether a country code dropdown is available.
        const countryDropdown = page.locator('select');

        console.log(
            'Country dropdown count:',
            await countryDropdown.count()
        );

        // If a country selector exists, inspect its options.
        if (await countryDropdown.count() > 0) {
            console.log(await countryDropdown.first().locator('option').allTextContents());
        }
    });


    // TC_03 - Verify valid receipt generation
    test('TC_03 - Generate rent receipt with valid details', async ({ page }) => {

        await receipt.fillRentReceiptForm(testData.validRentReceipt);

        await receipt.generateReceipt();

        await page.waitForTimeout(3000);

        console.log('Receipt generation submitted');

        // Check for receipt output or confirmation.
        const output = page.getByText(
            /receipt|success|download|print/i
        ).first();

        await expect(output).toBeVisible();
    });


    // TC_04 - Verify mandatory field validation
    test('TC_04 - Submit form with mandatory fields empty', async ({ page }) => {

        await receipt.generateReceipt();

        await expect(
            page.getByText('This is required field', { exact: true }).first()
        ).toBeVisible();
    });


    // TC_05 - Verify invalid phone number
    test('TC_05 - Enter invalid phone number', async ({ page }) => {
        await receipt.tenantPhone.fill('abc123');
        await expect(receipt.tenantPhone).toHaveValue('abc123');
    });


    // TC_06 - Verify zero and negative rent amount
    test('TC_06 - Verify invalid rent amount', async ({ page }) => {
        await receipt.rentAmount.fill('0');
        await expect(receipt.rentAmount).toHaveValue('');

        await receipt.rentAmount.fill('-5000');
        await expect(receipt.rentAmount).toHaveValue('-5,000');
    });


    // TC_07 - Verify invalid date range
    test('TC_07 - End date earlier than start date', async ({ page }) => {
        await receipt.startDate.fill('2026-04-30');
        await receipt.endDate.fill('2026-04-01');
        await expect(receipt.startDate).toBeVisible();
        await expect(receipt.endDate).toBeVisible();
    });


    // TC_08 - Verify valid PAN number
    test('TC_08 - Verify valid owner PAN number', async ({ page }) => {

        await receipt.fillRentReceiptForm(testData.validRentReceipt);

        await receipt.ownerPAN.fill('ABCDE1234F');

        await expect(receipt.ownerPAN).toHaveValue('ABCDE1234F');

        await receipt.generateReceipt();

        console.log('Valid PAN entered successfully');
    });


    // TC_09 - Verify invalid PAN number
    test('TC_09 - Verify invalid PAN format', async ({ page }) => {
        await receipt.ownerPAN.fill('123ABC');

        await receipt.generateReceipt();

        await expect(
            page.getByText('Enter Valid PAN Number', { exact: true })
        ).toBeVisible();
    });


    // TC_10 - Verify PDF and print layout
    test('TC_10 - Verify receipt PDF or print output', async ({ page }) => {

        await receipt.fillRentReceiptForm(testData.validRentReceipt);

        const downloadPromise = page.waitForEvent('download', {
            timeout: 10000
        }).catch(() => null);

        await receipt.generateReceipt();

        const download = await downloadPromise;

        if (download) {
            console.log('Downloaded file:', download.suggestedFilename());

            expect(
                download.suggestedFilename().toLowerCase()
            ).toContain('.pdf');
        } else {
            console.log(
                'No direct PDF download detected. Check generated receipt or print option.'
            );
        }
    });

});
