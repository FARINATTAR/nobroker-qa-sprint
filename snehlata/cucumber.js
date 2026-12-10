module.exports = {
    default: {
        paths: ['BDD/features/rent-receipt.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
