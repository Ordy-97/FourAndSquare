import { defineConfig } from 'vitest/config';

const REPORTER = process.env.VITEST_REPORTER ?? 'dot';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    css: false,
    silent: 'passed-only',
    reporters: [REPORTER],
    pool: 'vmThreads',
    poolOptions: {
      vmThreads: {
        minThreads: 1,
        maxThreads: 2,
      },
    },
  },
});
