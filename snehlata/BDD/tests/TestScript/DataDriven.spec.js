const { test, expect } = require('@playwright/test');
const readXlsxFile = require('read-excel-file/node');
const path = require('path');
const { BasePage } = require('../BaseClass/BasePage');
const { RentReceiptPage } = require('../PageObject/PageObject');
const commonData = require('../../test-data/rent-receipt.json').validRentReceipt;
const jsonData = require('../../test-data/rent-receipt-ddt.json');

test.describe('NoBroker rent receipt data-driven tests', () => {
    test('DDT-01 - Populate valid rent receipt form from JSON data', async ({ page }) => {
        const base = new BasePage(page);
        const receipt = new RentReceiptPage(page);

        for (const testCase of jsonData.jsonFormCases) {
            await base.openWebsite();
            await base.waitForPage();

            await receipt.fillRentReceiptForm({
                ...commonData,
                ...testCase
            });

            await test.step(`Verify ${testCase.caseId} JSON data`, async () => {
                await expect(receipt.tenantName).toHaveValue(testCase.tenantName);
                await expect(receipt.ownerName).toHaveValue(commonData.ownerName);
                await expect(receipt.tenantPhone).toHaveValue(commonData.tenantPhone);
                await expect(receipt.ownerPhone).toHaveValue(commonData.ownerPhone);
                await expect(receipt.rentAmount).toHaveValue(testCase.formattedRentAmount);
                await expect(receipt.ownerPAN).toHaveValue(commonData.ownerPAN);
                await expect(receipt.propertyAddress).toHaveValue(commonData.propertyAddress);
                await expect(receipt.ownerAddress).toHaveValue(commonData.ownerAddress);
                await expect(receipt.startDate).toHaveValue(testCase.startDateDisplay);
                await expect(receipt.endDate).toHaveValue(testCase.endDateDisplay);
                await expect(receipt.email).toHaveValue(testCase.email);
            });
        }
    });

    test('DDT-02 - Validate invalid owner PAN cases from Excel data', async ({ page }) => {
        const workbookPath = path.join(
            __dirname,
            '..',
            '..',
            'test-data',
            'rent-receipt-ddt.xlsx'
        );
        const [worksheet] = await readXlsxFile(workbookPath, {
            sheet: 'Invalid PAN Cases'
        });
        expect(worksheet, 'Excel workbook must contain the "Invalid PAN Cases" sheet').toBeTruthy();

        const rows = worksheet.data;
        const [headers, ...dataRows] = rows;
        expect(headers, 'Excel workbook must contain a header row').toBeTruthy();

        const columnIndexes = {
            caseId: headers.indexOf('Test Case ID'),
            invalidPAN: headers.indexOf('Invalid Owner PAN'),
            expectedMessage: headers.indexOf('Expected Message')
        };
        expect(Object.values(columnIndexes).every(index => index >= 0),
            'Excel workbook is missing one or more required columns'
        ).toBe(true);

        const testCases = dataRows.map(row => ({
            caseId: row[columnIndexes.caseId],
            invalidPAN: row[columnIndexes.invalidPAN],
            expectedMessage: row[columnIndexes.expectedMessage]
        })).filter(row => row.caseId || row.invalidPAN || row.expectedMessage);
        expect(testCases.length, 'Excel workbook must contain at least one test case').toBeGreaterThan(0);

        const base = new BasePage(page);
        const receipt = new RentReceiptPage(page);

        for (const { caseId, invalidPAN, expectedMessage } of testCases) {
            expect(caseId, 'Each Excel row must provide a case ID').toBeTruthy();
            expect(invalidPAN, `${caseId} must provide an invalid PAN value`).toBeTruthy();
            expect(expectedMessage, `${caseId} must provide an expected message`).toBeTruthy();

            await base.openWebsite();
            await base.waitForPage();
            await receipt.fillRentReceiptForm(commonData);
            await receipt.fillOwnerPAN(invalidPAN);

            await test.step(`Verify ${caseId} Excel data`, async () => {
                await receipt.generateReceipt();
                await expect(page.getByText(expectedMessage, { exact: true })).toBeVisible();
            });
        }
    });
});
