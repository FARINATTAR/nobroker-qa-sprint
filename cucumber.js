// Unified Cucumber configuration file with shared & per-module profiles
const common = {
  require: ['hooks/**/*.js', 'stepDefinitions/**/*.js'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json'
  ]
};

module.exports = {
  // Run all feature files across the team
  default: {
    ...common,
    paths: ['features/**/*.feature']
  },

  // Run all feature files in parallel (3 workers)
  parallel: {
    ...common,
    paths: ['features/**/*.feature'],
    parallel: 3
  },

  // Home Loan module profiles
  ts01: {
    ...common,
    paths: ['features/ts01_navigation_city.feature']
  },
  ts02: {
    ...common,
    paths: ['features/homeLoan.feature']
  },
  ts03: {
    ...common,
    paths: ['features/ts03_emi_edge_cases.feature']
  },
  ts04: {
    ...common,
    paths: ['features/ts04_apply_now.feature']
  },
  ts05: {
    ...common,
    paths: ['features/ts05_banks_faq_links.feature']
  },

  // Tag-based profiles
  positive: {
    ...common,
    paths: ['features/**/*.feature'],
    tags: '@positive or @Positive'
  },
  negative: {
    ...common,
    paths: ['features/**/*.feature'],
    tags: '@negative or @Negative'
  },
  smoke: {
    ...common,
    paths: ['features/**/*.feature'],
    tags: '@Smoke'
  },
  regression: {
    ...common,
    paths: ['features/**/*.feature'],
    tags: '@Regression'
  }
};
