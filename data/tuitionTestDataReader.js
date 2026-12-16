const path = require('node:path');
const ExcelJS = require('exceljs');
const { readFile } = require('node:fs/promises');
const { fileURLToPath } = require('node:url');

const workbookUrl = path.join(__dirname, 'tuitionTestData.xlsx');
const jsonUrl = path.join(__dirname, 'tuitionTestData.json');

async function readTuitionPhoneInputs(testCaseId) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookUrl);

  const worksheet = workbook.getWorksheet('Tuition');
  if (!worksheet) {
    throw new Error('The Tuition worksheet is missing from tuitionTestData.xlsx');
  }

  const matchingRows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1 || row.getCell(1).text.trim() !== testCaseId) {
      return;
    }
    matchingRows.push(row.getCell(2).text.trim());
  });
  if (matchingRows.length !== 1 || !matchingRows[0]) {
    throw new Error(`Expected one Excel phone number for ${testCaseId}`);
  }

  const json = JSON.parse(await readFile(jsonUrl, 'utf8'));
  const jsonPhone = json[testCaseId]?.phone;
  if (typeof jsonPhone !== 'string' || !jsonPhone.trim()) {
    throw new Error(`A valid JSON phone number for ${testCaseId} was not found`);
  }

  return [
    { source: 'Excel', phone: matchingRows[0] },
    { source: 'JSON', phone: jsonPhone.trim() },
  ];
}

module.exports = { readTuitionPhoneInputs };
