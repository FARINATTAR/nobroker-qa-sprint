module.exports = {
  default: {
    require: ['features/hooks/**/*.js', 'features/stepdefinitions/**/*.js'],
    format: ['progress', 'html:cucumber-report.html'],
  },
};
