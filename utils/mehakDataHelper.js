// Shared helper for Mehak's data-driven scenarios using dynamic file paths from .feature files
const { readExcelData } = require('./excelReader');
const { readJsonData } = require('./jsonReader');

/**
 * Normalize Excel column keys to camelCase and convert cell values to trimmed strings.
 * @param {Record<string, unknown>} row
 * @returns {Record<string, string>}
 */
function normalizeRow(row) {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
    normalized[camelKey] = value === undefined || value === null ? '' : String(value).trim();
  }
  return normalized;
}

/**
 * Read a single test-case row from a feature-specified Excel file and sheet.
 * @param {string} excelPath - Excel path supplied by the feature step
 * @param {string} sheetName - Worksheet name supplied by the feature step
 * @param {string} testCaseId - Target TestCaseId value
 * @returns {Record<string, string>}
 */
function readExcelCaseRow(excelPath, sheetName, testCaseId) {
  const rows = readExcelData(excelPath, sheetName).map(normalizeRow);
  const matches = rows.filter((row) => row.testCaseId === testCaseId);
  if (matches.length !== 1) {
    throw new Error(
      `Expected one Excel row for "${testCaseId}" in ${excelPath} [${sheetName}], found ${matches.length}`
    );
  }
  return matches[0];
}

/**
 * Read a single test-case entry from a feature-specified JSON file.
 * @param {string} jsonPath - JSON path supplied by the feature step
 * @param {string} testCaseId - Target key inside the JSON object
 * @returns {Record<string, unknown>}
 */
function readJsonCaseData(jsonPath, testCaseId) {
  const json = readJsonData(jsonPath);
  const data = json?.[testCaseId];
  if (!data || typeof data !== 'object') {
    throw new Error(`Valid JSON data for "${testCaseId}" was not found in ${jsonPath}`);
  }
  return data;
}

/**
 * Merge Excel row and JSON entry using paths supplied directly from the feature file.
 * @param {string} excelPath
 * @param {string} sheetName
 * @param {string} jsonPath
 * @param {string} testCaseId
 * @returns {Record<string, unknown>}
 */
function readCombinedCaseData(excelPath, sheetName, jsonPath, testCaseId) {
  const excelData = readExcelCaseRow(excelPath, sheetName, testCaseId);
  const jsonData = readJsonCaseData(jsonPath, testCaseId);
  return { ...excelData, ...jsonData };
}

module.exports = { readExcelCaseRow, readJsonCaseData, readCombinedCaseData };
