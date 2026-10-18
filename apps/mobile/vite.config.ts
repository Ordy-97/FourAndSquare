import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

function woff2OnlyPlugin(): Plugin {
  return {
    name: 'vite-plugin-woff2-only',
    enforce: 'pre',
    transform(code: string, id: string) {
      if (id.includes('@fontsource') && id.endsWith('.css')) {
        return {
          code: code
            .replace(/,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g, '')
            .replace(/url\([^)]+\.woff\)\s*format\(['"]woff['"]\),\s*/g, ''),
          map: null,
        };
      }
      return null;
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    assetsInlineLimit: 0,
  },
  plugins: [woff2OnlyPlugin(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
