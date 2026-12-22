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
      'features/home_loan/ts01_navigation_city.feature',
      'features/home_loan/ts02_emi_calculator.feature',
      'features/home_loan/ts03_emi_edge_cases.feature',
      'features/home_loan/ts04_apply_now.feature',
      'features/home_loan/ts05_banks_faq_links.feature'
    ]
  },
  mehak: {
    ...common,
    paths: [
      'features/nri_pay_and_earn/click-and-earn.feature',
      'features/nri_pay_and_earn/contact-us.feature',
      'features/nri_pay_and_earn/nri-services.feature',
      'features/nri_pay_and_earn/pay-tuition-fees.feature',
      'features/nri_pay_and_earn/post-property.feature'
    ]
  },
  pratiksha: {
    ...common,
    paths: [
      'features/commercial_and_listings/commercial.feature',
      'features/commercial_and_listings/corporateEnquiry.feature',
      'features/commercial_and_listings/freeListing.feature',
      'features/commercial_and_listings/pratikshaHomeLoan.feature',
      'features/commercial_and_listings/rentAgreement.feature'
    ]
  },
  rushikesh: {
    ...common,
    paths: [
      'features/services_and_blog/blog.feature',
      'features/services_and_blog/packersMovers.feature',
      'features/services_and_blog/paintingCleaning.feature',
      'features/services_and_blog/referAndEarn.feature',
      'features/services_and_blog/search.feature'
    ]
  },
  snehlata: {
    ...common,
    paths: [
      'features/plans_and_services/buyer-plans.feature',
      'features/plans_and_services/home-services.feature',
      'features/plans_and_services/property-search.feature',
      'features/plans_and_services/rent-receipt.feature',
      'features/plans_and_services/tenant-plans.feature'
    ]
  },

  // Home Loan module profiles
  ts01: { ...common, paths: ['features/home_loan/ts01_navigation_city.feature'] },
  ts02: { ...common, paths: ['features/home_loan/ts02_emi_calculator.feature'] },
  ts03: { ...common, paths: ['features/home_loan/ts03_emi_edge_cases.feature'] },
  ts04: { ...common, paths: ['features/home_loan/ts04_apply_now.feature'] },
  ts05: { ...common, paths: ['features/home_loan/ts05_banks_faq_links.feature'] },

  // Pratiksha module profiles
  commercial: { ...common, paths: ['features/commercial_and_listings/commercial.feature'] },
  corporateEnquiry: { ...common, paths: ['features/commercial_and_listings/corporateEnquiry.feature'] },
  freeListing: { ...common, paths: ['features/commercial_and_listings/freeListing.feature'] },
  pratikshaHomeLoan: { ...common, paths: ['features/commercial_and_listings/pratikshaHomeLoan.feature'] },
  rentAgreement: { ...common, paths: ['features/commercial_and_listings/rentAgreement.feature'] },

  // Rushikesh module profiles
  blog: { ...common, paths: ['features/services_and_blog/blog.feature'] },
  packersMovers: { ...common, paths: ['features/services_and_blog/packersMovers.feature'] },
  paintingCleaning: { ...common, paths: ['features/services_and_blog/paintingCleaning.feature'] },
  referAndEarn: { ...common, paths: ['features/services_and_blog/referAndEarn.feature'] },
  search: { ...common, paths: ['features/services_and_blog/search.feature'] },

  // Tag-based profiles
  positive: { ...common, paths: ['features/**/*.feature'], tags: '@positive or @Positive' },
  negative: { ...common, paths: ['features/**/*.feature'], tags: '@negative or @Negative' },
  smoke: { ...common, paths: ['features/**/*.feature'], tags: '@Smoke' },
  regression: { ...common, paths: ['features/**/*.feature'], tags: '@Regression' }
};
