const fs = require('node:fs');
const path = require('node:path');

const common = {
  require: ['BDD/StepDefinition/**/*.js', 'BDD/Hooks/**/*.js'],
  strict: false,
  formatOptions: {
    snippetInterface: 'async-await',
  },
};

const allFeatureFiles = [
  'BDD/features/commercial.feature',
  'BDD/features/corporateEnquiry.feature',
  'BDD/features/freeListing.feature',
  'BDD/features/homeLoan.feature',
  'BDD/features/rentAgreement.feature',
];

const reportDirectory = path.resolve(__dirname, 'reports/cucumber-report');
fs.mkdirSync(reportDirectory, { recursive: true });

function createProfile({ paths, tags, reportName, browserName, parallel }) {
  const reportSuffix = process.env.BROWSER_REPORT_SUFFIX || '';
  const profile = {
    ...common,
    paths,
    format: [
      'progress-bar',
      'summary',
      `html:reports/cucumber-report/${reportName}${reportSuffix}.html`,
      `json:reports/cucumber-report/${reportName}${reportSuffix}.json`,
    ],
    worldParameters: {
      browserName: browserName || (process.env.BROWSER || 'chromium').toLowerCase(),
    },
  };

  if (tags) profile.tags = tags;
  if (parallel !== undefined) profile.parallel = parallel;
  return profile;
}

module.exports = {
  default: createProfile({
    paths: allFeatureFiles,
    reportName: 'index',
  }),
  all: createProfile({
    paths: allFeatureFiles,
    reportName: 'index',
  }),
  commercial: createProfile({
    paths: ['BDD/features/commercial.feature'],
    reportName: 'commercial',
  }),
  corporate: createProfile({
    paths: ['BDD/features/corporateEnquiry.feature'],
    reportName: 'corporate-enquiry',
  }),
  freeListing: createProfile({
    paths: ['BDD/features/freeListing.feature'],
    reportName: 'free-listing',
  }),
  homeLoan: createProfile({
    paths: ['BDD/features/homeLoan.feature'],
    reportName: 'home-loan',
  }),
  rentAgreement: createProfile({
    paths: ['BDD/features/rentAgreement.feature'],
    reportName: 'rent-agreement',
  }),
  positive: createProfile({
    paths: allFeatureFiles,
    tags: '@Positive',
    reportName: 'positive',
  }),
  negative: createProfile({
    paths: allFeatureFiles,
    tags: '@Negative',
    reportName: 'negative',
  }),
  static: createProfile({
    paths: allFeatureFiles,
    tags: '@Static',
    reportName: 'static',
  }),
  dynamic: createProfile({
    paths: allFeatureFiles,
    tags: '@Dynamic',
    reportName: 'dynamic',
  }),
  datadriven: createProfile({
    paths: allFeatureFiles,
    tags: '@DataDriven',
    reportName: 'data-driven',
  }),
  parameterized: createProfile({
    paths: allFeatureFiles,
    tags: '@Parameterized',
    reportName: 'parameterized',
  }),
  chromium: createProfile({
    paths: allFeatureFiles,
    reportName: 'chromium',
    browserName: 'chromium',
  }),
  firefox: createProfile({
    paths: allFeatureFiles,
    reportName: 'firefox',
    browserName: 'firefox',
  }),
  edge: createProfile({
    paths: allFeatureFiles,
    reportName: 'edge',
    browserName: 'edge',
  }),
  serial: createProfile({
    paths: allFeatureFiles,
    reportName: 'serial',
    parallel: 0,
  }),
  parallel: createProfile({
    paths: allFeatureFiles,
    reportName: 'parallel',
    parallel: 2,
  }),
};
