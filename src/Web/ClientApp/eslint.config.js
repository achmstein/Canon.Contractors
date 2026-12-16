import globals from 'globals'
import js from '@eslint/js'
import pluginQuery from '@tanstack/eslint-plugin-query'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['dist', 'src/components/ui'] },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      ...pluginQuery.configs['flat/recommended'],
    ],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'no-console': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      // Enforce type-only imports for TypeScript types
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
          disallowTypeAnnotations: false,
        },
      ],
      // Prevent duplicate imports from the same module
      'no-duplicate-imports': 'error',
    },
  },
  {
    // One type scale and one palette (docs/ux-structure-plan.md §5): sizes from the scale, colors
    // from theme tokens. Error and placeholder pages keep their oversized titles.
    files: ['src/**/*.tsx'],
    ignores: ['src/features/errors/**', 'src/components/coming-soon.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/(^|\\s)text-\\[\\d/]',
          message:
            'Use the type scale (text-xs, text-sm, text-base, text-lg, text-2xl, text-3xl), not an arbitrary size.',
        },
        {
          selector: 'Literal[value=/(^|\\s)uppercase(\\s|$)/]',
          message: 'No uppercase micro-labels: use text-xs text-muted-foreground.',
        },
        {
          selector:
            'Literal[value=/(^|\\s)(text|bg|border)-(red|green|amber|yellow|orange|emerald|lime|rose)-\\d/]',
          message: 'Use a theme token (destructive, warning, success, chart-1…5), not a raw palette color.',
        },
      ],
    },
  }
)
