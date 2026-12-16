const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');

function readJson(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function readCsv(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  const lines = fs
    .readFileSync(fullPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] !== undefined ? values[index] : '';
    });
    return row;
  });
}

function getRowByCaseId(rows, caseId) {
  const row = rows.find((item) => item.caseId === caseId);
  if (!row) {
    throw new Error(`Test data row not found for caseId: ${caseId}`);
  }
  return row;
}

module.exports = {
  readJson,
  readCsv,
  getRowByCaseId,
};
