export default {
 paths: ['tests/features/**/*.feature'],
 import: ['tests/stepDefinitions/**/*.js', 'tests/support/**/*.js'],
 publishQuiet: true,
 format: ['progress', 'html:reports/report.html'],
};