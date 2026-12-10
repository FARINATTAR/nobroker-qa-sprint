module.exports = {
    default: {
        paths: ['BDD/features/home-services.feature'],
        require: [
            'BDD/Hooks/home-services.hooks.js',
            'BDD/StepDefinitions/home-services.steps.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
