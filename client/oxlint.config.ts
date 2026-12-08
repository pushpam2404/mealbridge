import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  rules: {
    'react/only-export-components': ['warn', { allowConstantExport: true }],

    // Temporarily disabled for baseline migration; evaluate one rule per commit.
    '@typescript-eslint/no-misused-promises': 'off',
    'react/button-has-type': 'off',
    'react/set-state-in-effect': 'off',
    'react/use-memo': 'off',
    'typescript/no-floating-promises': 'off',
    'unicorn/catch-error-name': 'off',
    'unicorn/consistent-function-scoping': 'off',
    'unicorn/numeric-separators-style': 'off',
    'unicorn/prefer-string-replace-all': 'off',
  },
  overrides: [
    {
      files: ['**/server/src/**'],
      rules: {
        '@nkzw/no-instanceof': 'off',
        curly: 'off',
        'no-console': 'off',
        'quality/no-array-filter-map': 'off',
        'typescript/use-unknown-in-catch-callback-variable': 'off',
        'unicorn/prefer-string-raw': 'off',
      },
    },
  ],
});
