import { cpus } from 'node:os';
import { defineConfig } from 'vitest/config';

const TEST_THREADS = Math.max(2, Math.min(3, cpus().length - 1));
const REPORTER = process.env.VITEST_REPORTER ?? 'dot';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    isolate: false,
    silent: 'passed-only',
    reporters: [REPORTER],
    testTimeout: 120000,
    pool: 'vmThreads',
    poolOptions: {
      vmThreads: {
        minThreads: 1,
        maxThreads: TEST_THREADS,
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/types.ts', 'src/types.ts'],
      thresholds: {
        lines: 90,
        branches: 90,
        functions: 90,
        statements: 90,
      },
    },
  },
});
