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
    'react/set-state-in-effect': 'off',
    'typescript/no-floating-promises': 'off',
    'unicorn/consistent-function-scoping': 'off',
  },
  overrides: [
    {
      // useAsync forwards a caller-supplied deps array to useCallback.
      files: ['**/src/hooks/useAsync.js'],
      rules: {
        'react/use-memo': 'off',
      },
    },
    {
      files: ['**/server/src/**'],
      rules: {
        '@nkzw/no-instanceof': 'off',
        'no-console': 'off',
        'typescript/use-unknown-in-catch-callback-variable': 'off',
      },
    },
  ],
});
