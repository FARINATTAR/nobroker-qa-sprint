const path = require('node:path');
const ExcelJS = require('exceljs');
const { readFile } = require('node:fs/promises');
const { fileURLToPath } = require('node:url');

const workbookUrl = path.join(__dirname, 'nriTestData.xlsx');
const jsonUrl = path.join(__dirname, 'nriTestData.json');

async function readNriEnquiryData(testCaseId) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookUrl);

  const worksheet = workbook.getWorksheet('NRI');
  if (!worksheet) {
    throw new Error('The NRI worksheet is missing from nriTestData.xlsx');
  }

  const matchingRows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1 || row.getCell(1).text.trim() !== testCaseId) {
      return;
    }
    matchingRows.push({
      name: row.getCell(2).text.trim(),
      phone: row.getCell(3).text.trim(),
    });
  });

  if (matchingRows.length !== 1) {
    throw new Error(`Expected one Excel data row for ${testCaseId}, found ${matchingRows.length}`);
  }

  const json = JSON.parse(await readFile(jsonUrl, 'utf8'));
  const supplementaryData = json[testCaseId];
  if (
    !supplementaryData ||
    typeof supplementaryData.email !== 'string' ||
    !supplementaryData.email.trim() ||
    typeof supplementaryData.service !== 'string' ||
    !supplementaryData.service.trim()
  ) {
    throw new Error(`Valid JSON data for ${testCaseId} was not found`);
  }

  const [excelData] = matchingRows;
  if (!excelData.name || !excelData.phone) {
    throw new Error(`Valid Excel data for ${testCaseId} was not found`);
  }

  return { ...excelData, ...supplementaryData };
}

module.exports = { readNriEnquiryData };
