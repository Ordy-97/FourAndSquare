import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';

export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/android/**',
      '**/.husky/**',
      '**/coverage/**',
      '**/*.d.ts',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      boundaries,
    },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
        node: {
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      },
      'boundaries/include': [
        'apps/mobile/src/**/*',
        'packages/game-core/src/**/*',
        'packages/ui/src/**/*',
      ],
      'boundaries/elements': [
        { type: 'app', pattern: 'apps/mobile/src/app', mode: 'folder' },
        {
          type: 'module',
          pattern: 'apps/mobile/src/modules/*',
          mode: 'folder',
          capture: ['moduleName'],
        },
        { type: 'shared', pattern: 'apps/mobile/src/shared', mode: 'folder' },
        { type: 'game-core', pattern: 'packages/game-core', mode: 'folder' },
        { type: 'ui', pattern: 'packages/ui', mode: 'folder' },
      ],
      'boundaries/ignore': ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts'],
    },
    rules: {
      'max-lines': [
        'error',
        {
          max: 150,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      'max-lines-per-function': [
        'error',
        {
          max: 40,
          skipBlankLines: true,
          skipComments: true,
          IIFEs: true,
        },
      ],
      complexity: ['error', 10],
      'max-params': ['error', 4],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              from: 'app',
              allow: ['app', 'module', 'shared', 'game-core', 'ui'],
            },
            {
              from: 'module',
              allow: [
                ['module', { moduleName: '${from.moduleName}' }],
                ['module', { moduleName: '!${from.moduleName}' }],
                'shared',
                'game-core',
                'ui',
              ],
            },
            {
              from: 'shared',
              allow: ['shared', 'game-core', 'ui'],
            },
            {
              from: 'game-core',
              allow: ['game-core'],
            },
            {
              from: 'ui',
              allow: ['ui'],
            },
          ],
        },
      ],
      'boundaries/entry-point': [
        'error',
        {
          default: 'disallow',
          rules: [
            {
              target: ['module'],
              allow: ['index.ts', 'index.js'],
            },
            {
              target: ['shared', 'app', 'game-core', 'ui'],
              allow: '**',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', 'eslint.config.mjs'],
    rules: {
      'max-lines-per-function': 'off',
    },
  },
];
