import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  rules: {
    'react/only-export-components': ['warn', { allowConstantExport: true }],
  },
  overrides: [
    {
      // Plain JS files cannot annotate .catch() parameters with ': unknown'.
      files: ['**/*.{js,jsx,mjs,cjs}'],
      rules: {
        'typescript/use-unknown-in-catch-callback-variable': 'off',
      },
    },
    {
      // useAsync forwards a caller-supplied deps array to useCallback.
      files: ['**/src/hooks/useAsync.js'],
      rules: {
        'react/use-memo': 'off',
      },
    },
    {
      // Server error middleware logs unexpected 500 failures.
      files: ['**/server/src/middleware/error.js'],
      rules: {
        'no-console': 'off',
      },
    },
    {
      files: ['**/server/src/**'],
      rules: {
        '@nkzw/no-instanceof': 'off',
      },
    },
  ],
});
