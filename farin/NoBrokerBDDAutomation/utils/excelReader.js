// Utility to read test data from Excel (.xlsx) files dynamically
const xlsx = require('xlsx');
const path = require('path');

/**
 * Resolves a relative (project-root) or absolute Excel file path.
 * @param {string} filePath
 * @returns {string}
 */
function resolveExcelPath(filePath) {
  return path.isAbsolute(filePath)
    ? filePath
    : path.resolve(__dirname, '..', filePath);
}

/**
 * Returns all sheet names present in an Excel workbook.
 * @param {string} filePath
 * @returns {string[]}
 */
function getExcelSheetNames(filePath) {
  const workbook = xlsx.readFile(resolveExcelPath(filePath));
  return workbook.SheetNames;
}

/**
 * Reads rows dynamically from an Excel file by sheet name, index, or all sheets.
 * @param {string} filePath - Path passed from feature file (relative to project root or absolute)
 * @param {string|number} [sheetNameOrIndex] - Sheet name, 0-based index, or 'all'
 * @returns {Array<Object>}
 */
function readExcelData(filePath, sheetNameOrIndex) {
  const resolvedPath = resolveExcelPath(filePath);
  const workbook = xlsx.readFile(resolvedPath);
  const sheetNames = workbook.SheetNames;

  if (sheetNames.length === 0) {
    throw new Error(`No sheets found in ${resolvedPath}`);
  }

  // Combine all sheets if 'all' or nothing is passed
  if (sheetNameOrIndex === undefined || String(sheetNameOrIndex).toLowerCase() === 'all') {
    return sheetNames.flatMap((name) => xlsx.utils.sheet_to_json(workbook.Sheets[name]));
  }

  // Support numeric sheet index (e.g. 0 or "0") as well as sheet name
  const targetName = /^\d+$/.test(String(sheetNameOrIndex))
    ? sheetNames[Number(sheetNameOrIndex)]
    : sheetNameOrIndex;

  const worksheet = workbook.Sheets[targetName];
  if (!worksheet) {
    throw new Error(`Sheet "${sheetNameOrIndex}" not found in ${resolvedPath}. Available: ${sheetNames.join(', ')}`);
  }

  return xlsx.utils.sheet_to_json(worksheet);
}

module.exports = { readExcelData, getExcelSheetNames };
