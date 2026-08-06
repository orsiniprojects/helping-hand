import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import { globalIgnores } from 'eslint/config'

export default tseslint.config(
  globalIgnores([
    'apps/**', // apps/docs ships its own eslint.config.mjs (eslint-config-next flat, Task 4)
    '**/dist/**',
    '**/coverage/**',
    '**/playwright-report/**',
    '**/test-results/**',
  ]),
  {
    files: ['packages/**/*.ts', 'packages/**/*.tsx', 'packages/**/*.mjs', 'scripts/**/*.mjs'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // react-hooks registered manually with explicit rules (immune to the plugin's
    // config-shape churn across majors; the docs app gets these via eslint-config-next)
    files: ['packages/react/**/*.ts', 'packages/react/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
)
