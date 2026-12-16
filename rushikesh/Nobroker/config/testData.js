const path = require('path');

const EXCEL_DATA_FILE = path.resolve(
  __dirname,
  '..',
  'tests',
  'TestData',
  'testData.xlsx'
);

const EXCEL_SHEET_NAMES = {
  BLOG_CATEGORIES: 'BlogCategories',
  PAINTING_CLEANING_CITIES: 'PaintingCleaningCities',
  SEARCH_SCENARIOS: 'SearchScenarios',
};

module.exports = {
  EXCEL_DATA_FILE,
  EXCEL_SHEET_NAMES,
};
