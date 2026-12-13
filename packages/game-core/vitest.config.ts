import { cpus } from 'node:os';
import { defineConfig } from 'vitest/config';

const TEST_THREADS = Math.max(1, Math.min(2, Math.floor(cpus().length / 2)));

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 120000,
    pool: 'threads',
    poolOptions: {
      threads: {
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
