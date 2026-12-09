// Utility to read test data from Excel (.xlsx) files for Data-Driven Testing
const xlsx = require('xlsx');
const path = require('path');

/**
 * Reads a sheet from an Excel file and returns rows as an array of JSON objects.
 * @param {string} filePath - Relative or absolute path to the Excel file
 * @param {string} sheetName - Name of the sheet to read
 * @returns {Array<Object>} Array of row objects
 */
function readExcelData(filePath, sheetName) {
  const resolvedPath = path.resolve(filePath);
  const workbook = xlsx.readFile(resolvedPath);
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${resolvedPath}`);
  }

  return xlsx.utils.sheet_to_json(worksheet);
}

module.exports = { readExcelData };
