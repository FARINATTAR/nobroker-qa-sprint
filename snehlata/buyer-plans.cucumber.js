module.exports = {
    default: {
        paths: ['BDD/features/buyer-plans.feature'],
        require: [
            'BDD/Hooks/buyer-plans.hooks.js',
            'BDD/StepDefinitions/buyer-plans.steps.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
