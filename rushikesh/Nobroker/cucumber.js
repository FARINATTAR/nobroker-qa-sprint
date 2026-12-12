const fs = require('fs');
const path = require('path');

const reportDirectory = path.resolve(__dirname, 'reports');
fs.mkdirSync(reportDirectory, { recursive: true });

const browserSuffix = process.env.BROWSER_REPORT_SUFFIX || '';
const common = {
  require: ['features/hooks/**/*.js', 'features/stepdefinitions/**/*.js'],
  format: [
    'progress-bar',
    'summary',
    `html:reports/cucumber-report${browserSuffix}.html`,
  ],
};

const featureFiles = [
  'features/feature/paintingCleaning.feature',
  'features/feature/referAndEarn.feature',
  'features/feature/packersMovers.feature',
  'features/feature/blog.feature',
  'features/feature/seatch.feature',
];

function createProfile(paths, tags, parallel) {
  return {
    ...common,
    paths,
    ...(tags ? { tags } : {}),
    ...(parallel ? { parallel } : {}),
  };
}

module.exports = {
  default: createProfile(featureFiles),
  parallel: createProfile(featureFiles, undefined, 3),
  automated: createProfile(featureFiles, '@Automated'),
  positive: createProfile(featureFiles, '@Positive or @positive'),
  negative: createProfile(featureFiles, '@Negative or @negative'),
  static: createProfile(featureFiles, '@Static or @static'),
  parametrized: createProfile(featureFiles, '@Parametrized or @parametrized'),
  paintingCleaning: createProfile(['features/feature/paintingCleaning.feature']),
  referAndEarn: createProfile(['features/feature/referAndEarn.feature']),
  packersMovers: createProfile(['features/feature/packersMovers.feature']),
  blog: createProfile(['features/feature/blog.feature']),
  search: createProfile(['features/feature/seatch.feature']),
};
