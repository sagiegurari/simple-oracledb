'use strict';

const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
    js.configs.recommended,
    {
        linterOptions: {
            reportUnusedDisableDirectives: 'off'
        },
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'commonjs',
            globals: Object.assign({}, globals.node, globals.mocha)
        },
        rules: {
            'no-unused-vars': [
                'error',
                {
                    caughtErrors: 'none'
                }
            ],
            'no-useless-assignment': 'off',
            indent: [
                'error',
                4
            ],
            'linebreak-style': [
                'error',
                'unix'
            ],
            quotes: [
                'error',
                'single'
            ],
            semi: [
                'error',
                'always'
            ]
        }
    }
];
