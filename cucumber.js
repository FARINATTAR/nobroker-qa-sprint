// Unified Cucumber configuration file with shared & per-member profiles
const common = {
  require: ['hooks/**/*.js', 'stepDefinitions/**/*.js'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json'
  ]
};

module.exports = {
  // Run all 133 scenarios across all 5 team members
  default: {
    ...common,
    paths: ['features/**/*.feature']
  },

  // Run all scenarios in parallel (3 workers)
  parallel: {
    ...common,
    paths: ['features/**/*.feature'],
    parallel: 3
  },

  // Per-member profiles
  farin: {
    ...common,
    paths: [
      'features/ts01_navigation_city.feature',
      'features/ts02_emi_calculator.feature',
      'features/ts03_emi_edge_cases.feature',
      'features/ts04_apply_now.feature',
      'features/ts05_banks_faq_links.feature'
    ]
  },
  mehak: {
    ...common,
    paths: [
      'features/click-and-earn.feature',
      'features/nri-services.feature',
      'features/pay-tuition-fees.feature'
    ]
  },
  pratiksha: {
    ...common,
    paths: [
      'features/commercial.feature',
      'features/corporateEnquiry.feature',
      'features/freeListing.feature',
      'features/pratikshaHomeLoan.feature',
      'features/rentAgreement.feature'
    ]
  },
  rushikesh: {
    ...common,
    paths: [
      'features/blog.feature',
      'features/packersMovers.feature',
      'features/paintingCleaning.feature',
      'features/referAndEarn.feature',
      'features/seatch.feature'
    ]
  },
  snehlata: {
    ...common,
    paths: [
      'features/buyer-plans.feature',
      'features/home-services.feature',
      'features/property-search.feature',
      'features/rent-receipt.feature',
      'features/tenant-plans.feature'
    ]
  },

  // Home Loan module profiles
  ts01: { ...common, paths: ['features/ts01_navigation_city.feature'] },
  ts02: { ...common, paths: ['features/ts02_emi_calculator.feature'] },
  ts03: { ...common, paths: ['features/ts03_emi_edge_cases.feature'] },
  ts04: { ...common, paths: ['features/ts04_apply_now.feature'] },
  ts05: { ...common, paths: ['features/ts05_banks_faq_links.feature'] },

  // Pratiksha single-feature module profiles
  commercial: { ...common, paths: ['features/commercial.feature'] },
  corporateEnquiry: { ...common, paths: ['features/corporateEnquiry.feature'] },
  freeListing: { ...common, paths: ['features/freeListing.feature'] },
  pratikshaHomeLoan: { ...common, paths: ['features/pratikshaHomeLoan.feature'] },
  rentAgreement: { ...common, paths: ['features/rentAgreement.feature'] },

  // Tag-based profiles
  positive: { ...common, paths: ['features/**/*.feature'], tags: '@positive or @Positive' },
  negative: { ...common, paths: ['features/**/*.feature'], tags: '@negative or @Negative' },
  smoke: { ...common, paths: ['features/**/*.feature'], tags: '@Smoke' },
  regression: { ...common, paths: ['features/**/*.feature'], tags: '@Regression' }
};
