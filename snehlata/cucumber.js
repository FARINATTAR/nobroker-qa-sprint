module.exports = {
    default: {
        paths: ['tests/bdd/features/**/*.feature'],
        require: [
            'tests/bdd/support/**/*.js',
            'tests/bdd/step-definitions/**/*.js'
        ],
        format: ['progress'],
        parallel: 1
    }
};
