module.exports = {
    default: {
        paths: ['BDD/features/property-search.feature'],
        require: [
            'BDD/Hooks/property-search.hooks.js',
            'BDD/StepDefinitions/property-search.steps.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
