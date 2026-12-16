const XLSX = require('xlsx');
const { EXCEL_DATA_FILE, EXCEL_SHEET_NAMES } = require('../config/testData');

function getWorkbook() {
  try {
    return XLSX.readFile(EXCEL_DATA_FILE, { raw: false });
  } catch (error) {
    throw new Error(`Unable to read Excel test data file "${EXCEL_DATA_FILE}": ${error.message}`);
  }
}

function getWorksheet(sheetName) {
  if (typeof sheetName !== 'string' || sheetName.trim() === '') {
    throw new Error('Excel sheet name must be a non-empty string');
  }

  const workbook = getWorkbook();
  const worksheet = workbook.Sheets[sheetName.trim()];
  if (!worksheet) {
    throw new Error(
      `Excel sheet "${sheetName}" was not found in "${EXCEL_DATA_FILE}". ` +
        `Available sheets: ${workbook.SheetNames.join(', ') || 'none'}`
    );
  }

  return worksheet;
}

function readExcelRows(sheetName) {
  const worksheet = getWorksheet(sheetName);
  const rows = XLSX.utils.sheet_to_json(worksheet, {
    defval: '',
    raw: false,
  });

  if (rows.length === 0) {
    throw new Error(`Excel sheet "${sheetName}" does not contain any data rows`);
  }

  return rows;
}

function readExcelRow(sheetName, rowNumber) {
  const parsedRowNumber = Number(rowNumber);
  if (!Number.isInteger(parsedRowNumber) || parsedRowNumber < 2) {
    throw new Error(
      `Invalid Excel row number "${rowNumber}" for sheet "${sheetName}". ` +
        'Use a whole number starting from 2 (row 1 contains headers).'
    );
  }

  const rows = readExcelRows(sheetName);
  const row = rows[parsedRowNumber - 2];
  if (!row) {
    throw new Error(
      `Excel row ${parsedRowNumber} does not exist in sheet "${sheetName}". ` +
        `Available data rows: 2-${rows.length + 1}`
    );
  }

  return row;
}

function readExcelValues(sheetName, rowNumber, columnNames) {
  const requestedColumns = Array.isArray(columnNames) ? columnNames : [columnNames];
  if (requestedColumns.length === 0) {
    throw new Error('At least one Excel column name must be provided');
  }

  for (const columnName of requestedColumns) {
    if (typeof columnName !== 'string' || columnName.trim() === '') {
      throw new Error('Excel column names must be non-empty strings');
    }
  }

  const row = readExcelRow(sheetName, rowNumber);
  const values = {};
  for (const columnName of requestedColumns) {
    const normalizedColumnName = columnName.trim();
    if (!Object.prototype.hasOwnProperty.call(row, normalizedColumnName)) {
      throw new Error(
        `Excel column "${normalizedColumnName}" was not found in sheet "${sheetName}" ` +
          `at row ${rowNumber}. Available columns: ${Object.keys(row).join(', ') || 'none'}`
      );
    }

    const value = row[normalizedColumnName];
    if (value === null || value === undefined || String(value).trim() === '') {
      throw new Error(
        `Excel cell "${normalizedColumnName}" is empty in sheet "${sheetName}" at row ${rowNumber}`
      );
    }

    values[normalizedColumnName] = String(value).trim();
  }

  return Array.isArray(columnNames) ? values : values[requestedColumns[0].trim()];
}

function validateDataset(rows, sheetName, requiredFields, uniqueField) {
  const seenValues = new Set();
  return rows.map((row, index) => {
    const data = {};
    for (const field of requiredFields) {
      const value = row[field];
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(
          `Missing or invalid "${field}" in Excel sheet "${sheetName}" at row ${index + 2}`
        );
      }
      data[field] = value.trim();
    }

    if (seenValues.has(data[uniqueField])) {
      throw new Error(
        `Duplicate "${uniqueField}" value "${data[uniqueField]}" in Excel sheet "${sheetName}"`
      );
    }
    seenValues.add(data[uniqueField]);
    return data;
  });
}

function loadBlogCategoryData() {
  return validateDataset(
    readExcelRows(EXCEL_SHEET_NAMES.BLOG_CATEGORIES),
    EXCEL_SHEET_NAMES.BLOG_CATEGORIES,
    ['category', 'categorySlug', 'expectedHeading'],
    'category'
  );
}

function loadSearchTestData() {
  return validateDataset(
    readExcelRows(EXCEL_SHEET_NAMES.SEARCH_SCENARIOS),
    EXCEL_SHEET_NAMES.SEARCH_SCENARIOS,
    ['tcId', 'category', 'city', 'landmark', 'expectedUrlPart'],
    'tcId'
  );
}

function loadPaintingCleaningTestData() {
  return validateDataset(
    readExcelRows(EXCEL_SHEET_NAMES.PAINTING_CLEANING_CITIES),
    EXCEL_SHEET_NAMES.PAINTING_CLEANING_CITIES,
    ['cityName', 'citySlug'],
    'cityName'
  );
}

module.exports = {
  loadBlogCategoryData,
  loadPaintingCleaningTestData,
  loadSearchTestData,
  readExcelRow,
  readExcelRows,
  readExcelValues,
};
