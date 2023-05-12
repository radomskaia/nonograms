module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  extends: ['airbnb-base', 'prettier'],
  rules: {
    'import/extensions': ['error', 'ignorePackages'],
  },
  overrides: [
    {
      files: ['vite.config.js', 'postcss.config.js', 'commitlint.config.cjs'],
      env: { node: true },
      rules: {
        'import/no-extraneous-dependencies': [
          'error',
          { devDependencies: true },
        ],
      },
    },
  ],
};
