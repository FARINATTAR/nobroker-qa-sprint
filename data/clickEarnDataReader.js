const path = require('node:path');
const ExcelJS = require('exceljs');
const { readFile } = require('node:fs/promises');
const { fileURLToPath } = require('node:url');

const workbookUrl = path.join(__dirname, 'clickEarnTestData.xlsx');
const jsonUrl = path.join(__dirname, 'clickEarnTestData.json');

async function readExcelReferralData(testCaseId) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookUrl);

  const worksheet = workbook.getWorksheet('ClickEarn');
  if (!worksheet) {
    throw new Error('The ClickEarn worksheet is missing from clickEarnTestData.xlsx');
  }

  const matchingRows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1 || row.getCell(1).text.trim() !== testCaseId) {
      return;
    }
    matchingRows.push({
      city: row.getCell(2).text.trim(),
      imageName: row.getCell(3).text.trim(),
    });
  });

  if (matchingRows.length !== 1) {
    throw new Error(`Expected one Excel test-data row for ${testCaseId}, found ${matchingRows.length}`);
  }
  const [testData] = matchingRows;
  if (!testData.city || !testData.imageName) {
    throw new Error(`No Excel test data found for ${testCaseId}`);
  }
  return testData;
}

async function readJsonTestData(testCaseId) {
  const json = JSON.parse(await readFile(jsonUrl, 'utf8'));
  const testData = json[testCaseId];
  if (
    !testData ||
    typeof testData.city !== 'string' ||
    !testData.city.trim() ||
    typeof testData.imageName !== 'string' ||
    !testData.imageName.trim()
  ) {
    throw new Error(`Valid JSON test data for ${testCaseId} was not found`);
  }
  return testData;
}

module.exports = { readExcelReferralData, readJsonTestData };
