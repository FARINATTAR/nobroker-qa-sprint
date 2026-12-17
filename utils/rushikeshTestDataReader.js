const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const DATA_DIRECTORY = path.resolve(__dirname, '..', 'data');
const SUPPORTED_FORMATS = new Set(['xlsx', 'csv', 'json']);
const REQUIRED_FIELDS = ['category', 'categorySlug', 'expectedHeading'];

function readRows(filePath, format) {
  if (format === 'json') {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }

  const workbook = XLSX.readFile(filePath, { raw: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error(`No worksheet found in test data file: ${filePath}`);
  }

  return XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
    defval: '',
    raw: false,
  });
}

function validateRows(rows, filePath) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`Blog test data must contain at least one category row: ${filePath}`);
  }

  const categories = new Set();
  return rows.map((row, index) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error(`Invalid category row ${index + 1} in ${filePath}`);
    }

    const categoryData = {};
    for (const field of REQUIRED_FIELDS) {
      const value = row[field];
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`Missing or invalid "${field}" in category row ${index + 1} of ${filePath}`);
      }
      categoryData[field] = value.trim();
    }

    if (categories.has(categoryData.category)) {
      throw new Error(`Duplicate blog category "${categoryData.category}" in ${filePath}`);
    }
    categories.add(categoryData.category);
    return categoryData;
  });
}

function loadDataset({ datasetName, environmentVariable, format, requiredFields, uniqueField }) {
  const selectedFormat = format || process.env[environmentVariable] || 'json';
  if (typeof selectedFormat !== 'string' || !SUPPORTED_FORMATS.has(selectedFormat.trim().toLowerCase())) {
    throw new Error(
      `Unsupported ${environmentVariable} "${selectedFormat}". Choose one of: ${[...SUPPORTED_FORMATS].join(', ')}`
    );
  }

  const normalizedFormat = selectedFormat.trim().toLowerCase();
  const filePath = path.join(DATA_DIRECTORY, `${datasetName}.${normalizedFormat}`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Test data file does not exist: ${filePath}`);
  }

  const rows = readRows(filePath, normalizedFormat);
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`Test data must contain at least one row: ${filePath}`);
  }

  const seenValues = new Set();
  return rows.map((row, index) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error(`Invalid data row ${index + 1} in ${filePath}`);
    }

    const data = {};
    for (const field of requiredFields) {
      const value = row[field];
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`Missing or invalid "${field}" in data row ${index + 1} of ${filePath}`);
      }
      data[field] = value.trim();
    }

    if (seenValues.has(data[uniqueField])) {
      throw new Error(`Duplicate "${uniqueField}" value "${data[uniqueField]}" in ${filePath}`);
    }
    seenValues.add(data[uniqueField]);
    return data;
  });
}

function loadBlogCategoryData(format = process.env.BLOG_TEST_DATA_FORMAT || 'json') {
  const normalizedFormat = format.trim().toLowerCase();
  if (!SUPPORTED_FORMATS.has(normalizedFormat)) {
    throw new Error(
      `Unsupported BLOG_TEST_DATA_FORMAT "${format}". Choose one of: ${[...SUPPORTED_FORMATS].join(', ')}`
    );
  }

  const filePath = path.join(DATA_DIRECTORY, `blogCategories.${normalizedFormat}`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Blog test data file does not exist: ${filePath}`);
  }

  return validateRows(readRows(filePath, normalizedFormat), filePath);
}

function loadExcelRow(fileName, sheetName, cellReference, requiredFields) {
  const filePath = path.resolve(DATA_DIRECTORY, fileName);
  const relativePath = path.relative(DATA_DIRECTORY, filePath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new Error(`Excel test data file must be inside the data directory: ${fileName}`);
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel test data file does not exist: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath, { raw: false });
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Worksheet "${sheetName}" not found in ${fileName}`);
  }

  let decodedCell;
  try {
    decodedCell = XLSX.utils.decode_cell(cellReference);
  } catch {
    throw new Error(`Invalid Excel cell reference: ${cellReference}`);
  }

  const rows = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    raw: false,
  });
  const headers = rows[0];
  const values = rows[decodedCell.r];
  if (!headers || !values) {
    throw new Error(`No Excel row found for cell reference ${cellReference} in ${fileName}`);
  }

  const row = {};
  headers.forEach((header, index) => {
    row[header] = values[index];
  });

  for (const field of requiredFields) {
    const value = row[field];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`Missing or invalid "${field}" in Excel cell reference ${cellReference}`);
    }
    row[field] = value.trim();
  }

  return row;
}

function loadBlogCategoryDataFromExcel(fileName, sheetName, cellReference) {
  const row = loadExcelRow(fileName, sheetName, cellReference, REQUIRED_FIELDS);
  const filePath = path.join(DATA_DIRECTORY, fileName);
  return validateRows([row], filePath)[0];
}

function loadPaintingCleaningCityFromExcel(fileName, sheetName, cellReference) {
  return loadExcelRow(fileName, sheetName, cellReference, ['cityName', 'citySlug']);
}

function loadSearchTestData(format) {
  return loadDataset({
    datasetName: 'searchScenarios',
    environmentVariable: 'SEARCH_TEST_DATA_FORMAT',
    format,
    requiredFields: ['tcId', 'category', 'city', 'landmark', 'expectedUrlPart'],
    uniqueField: 'tcId',
  });
}

function loadPaintingCleaningTestData(format) {
  return loadDataset({
    datasetName: 'paintingCleaningCities',
    environmentVariable: 'PAINTING_CLEANING_TEST_DATA_FORMAT',
    format,
    requiredFields: ['cityName', 'citySlug'],
    uniqueField: 'cityName',
  });
}

module.exports = {
  loadBlogCategoryData,
  loadBlogCategoryDataFromExcel,
  loadPaintingCleaningTestData,
  loadPaintingCleaningCityFromExcel,
  loadSearchTestData,
};
