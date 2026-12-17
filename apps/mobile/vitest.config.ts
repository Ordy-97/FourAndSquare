import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath, URL } from 'node:url';

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { readonly version: string };

const TEST_THREADS = Math.max(2, Math.min(3, cpus().length - 1));
const REPORTER = process.env.VITEST_REPORTER ?? 'dot';

export default defineConfig({
  plugins: [react()],
  envDir: './src/test',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    css: false,
    silent: 'passed-only',
    reporters: [REPORTER],
    setupFiles: ['./src/test/vitestSetup.ts'],
    pool: 'vmThreads',
    poolOptions: {
      vmThreads: {
        minThreads: 1,
        maxThreads: TEST_THREADS,
        memoryLimit: '1.2GB',
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'mobile-node',
          environment: 'node',
          include: ['src/**/*.{test,spec}.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'mobile-dom',
          environment: 'happy-dom',
          include: ['src/**/*.{test,spec}.tsx'],
        },
      },
    ],
  },
});
