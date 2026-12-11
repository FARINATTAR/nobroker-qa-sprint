module.exports = {
    default: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/cucumber-report.html'],
        parallel: 1
    },
    all: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/cucumber-report.html'],
        parallel: 1
    },
    tenantPlans: {
        paths: ['BDD/features/tenant-plans.feature'],
        require: [
            'BDD/Hooks/tenant-plans.hooks.js',
            'BDD/StepDefinitions/tenant-plans.steps.js'
        ],
        format: ['progress', 'html:test-results/tenant-plans-report.html'],
        parallel: 1
    },
    rentReceipt: {
        paths: ['BDD/features/rent-receipt.feature'],
        require: [
            'BDD/Hooks/hooks.js',
            'BDD/StepDefinitions/rent-receipt.steps.js'
        ],
        format: ['progress', 'html:test-results/rent-receipt-report.html'],
        parallel: 1
    },
    homeServices: {
        paths: ['BDD/features/home-services.feature'],
        require: [
            'BDD/Hooks/home-services.hooks.js',
            'BDD/StepDefinitions/home-services.steps.js'
        ],
        format: ['progress', 'html:test-results/home-services-report.html'],
        parallel: 1
    },
    buyerPlans: {
        paths: ['BDD/features/buyer-plans.feature'],
        require: [
            'BDD/Hooks/buyer-plans.hooks.js',
            'BDD/StepDefinitions/buyer-plans.steps.js'
        ],
        format: ['progress', 'html:test-results/buyer-plans-report.html'],
        parallel: 1
    },
    propertySearch: {
        paths: ['BDD/features/property-search.feature'],
        require: [
            'BDD/Hooks/property-search.hooks.js',
            'BDD/StepDefinitions/property-search.steps.js'
        ],
        format: ['progress', 'html:test-results/property-search-report.html'],
        parallel: 1
    },
    chromium: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/chromium-report.html'],
        parallel: 1
    },
    firefox: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/firefox-report.html'],
        parallel: 1
    },
    webkit: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/webkit-report.html'],
        parallel: 1
    },
    parallel: {
        paths: ['BDD/features/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress', 'html:test-results/parallel-report.html'],
        parallel: 5
    }
};
