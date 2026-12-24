module.exports = {
root: true,
extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
parser: '@typescript-eslint/parser',
plugins: ['@typescript-eslint'],
env: { es2021: true, node: true, jest: true },
globals: { detox: 'readonly', element: 'readonly', by: 'readonly', waitFor: 'readonly' },
rules: {},
overrides: [
  { files: ['**/*.js'], rules: { '@typescript-eslint/no-require-imports': 'off' } },
  {
    files: ['jest.setup.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  { files: ['__tests__/**/*.tsx'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
],
};
