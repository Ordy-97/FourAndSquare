import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath, URL } from 'node:url';

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { readonly version: string };

const TEST_THREADS = Math.max(2, Math.min(3, cpus().length - 1));

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    environmentMatchGlobs: [
      ['**/*.test.tsx', 'happy-dom'],
      ['**/*.spec.tsx', 'happy-dom'],
    ],
    globals: true,
    css: false,
    setupFiles: ['./src/test/vitestSetup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    pool: 'vmThreads',
    poolOptions: {
      vmThreads: {
        minThreads: 1,
        maxThreads: TEST_THREADS,
        memoryLimit: '1.2GB',
      },
    },
  },
});
