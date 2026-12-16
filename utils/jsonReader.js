// Utility to read test data from JSON files for Data-Driven Testing
const fs = require('fs');
const path = require('path');

/**
 * Reads and parses a JSON file and returns the data.
 * @param {string} filePath - Relative or absolute path to the JSON file
 * @returns {any} Parsed JSON content
 */
function readJsonData(filePath) {
  const resolvedPath = path.resolve(filePath);
  const rawData = fs.readFileSync(resolvedPath, 'utf-8');
  return JSON.parse(rawData);
}

module.exports = { readJsonData };
