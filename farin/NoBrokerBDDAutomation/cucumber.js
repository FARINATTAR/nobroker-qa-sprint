// Cucumber configuration file
module.exports = {
  default: {
    // Path to feature files
    paths: ['features/**/*.feature'],
    // Path to step definitions and hooks
    require: ['stepDefinitions/**/*.js'],
    // Console progress + built-in HTML report
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html'
    ],
    // Publish quiet output
    publishQuiet: true
  }
};
