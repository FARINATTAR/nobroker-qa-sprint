import ExcelJS from 'exceljs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const workbookUrl = new URL('./tuitionTestData.xlsx', import.meta.url);
const jsonUrl = new URL('./tuitionTestData.json', import.meta.url);

export async function readTuitionPhoneInputs(testCaseId) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(fileURLToPath(workbookUrl));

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
