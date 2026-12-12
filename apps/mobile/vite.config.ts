import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { readonly version: string };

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

const pwaPlugin = VitePWA({
  registerType: 'autoUpdate',
  injectRegister: false,
  includeAssets: ['favicon.svg', 'logo.svg', 'logo.png'],
  manifest: {
    id: './',
    name: 'FourAndSquare',
    short_name: 'FourAndSquare',
    description:
      'Le jeu de stratégie abstrait où chaque point compte. Reliez les points, formez des carrés et dominez la grille !',
    theme_color: '#0f172a',
    background_color: '#0f172a',
    display: 'standalone',
    lang: 'fr',
    orientation: 'portrait',
    start_url: './',
    scope: './',
    icons: [
      {
        src: 'logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: 'logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: 'logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  },
  workbox: {
    importScripts: ['sw-push.js'],
    globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2,mp3}'],
    globIgnores: ['**/privacy.html', '**/privacy-en.html'],
    navigateFallbackDenylist: [/^\/privacy(-en)?\.html$/],
  },
});

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    assetsInlineLimit: 0,
  },
  plugins: [woff2OnlyPlugin(), react(), pwaPlugin],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
