module.exports = {
    default: {
        paths: ['BDD/features/tenant-plans.feature'],
        require: [
            'BDD/Hooks/tenant-plans.hooks.js',
            'BDD/StepDefinitions/tenant-plans.steps.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
