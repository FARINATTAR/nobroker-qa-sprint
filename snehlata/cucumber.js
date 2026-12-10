module.exports = {
    default: {
        paths: ['BDD/features/**/*.feature'],
        require: [
            'BDD/Hooks/**/*.js',
            'BDD/StepDefinitions/**/*.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
