import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    css: false,
    pool: 'vmThreads',
    poolOptions: {
      vmThreads: {
        minThreads: 1,
        maxThreads: 2,
      },
    },
  },
});
