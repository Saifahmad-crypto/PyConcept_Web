import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  // Support GitHub Pages base path /PyConcept_Web/ and root / on Vercel
  const isVercel = Boolean(process.env.VERCEL);
  const isProd = mode === 'production' || process.env.GITHUB_PAGES === 'true';
  const base = isVercel ? '/' : isProd ? '/PyConcept_Web/' : '/';

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'maskable-icon-512x512.png',
        ],
        manifest: {
          name: 'PyVerse',
          short_name: 'PyVerse',
          description:
            'Think. Code. Experiment. Master Python Conditional Statements and Loops through interactive visual simulations and flowcharts.',
          theme_color: '#E10906',
          background_color: '#090101',
          display: 'standalone',
          orientation: 'any',
          scope: base,
          start_url: base,
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: 'maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,json}'],
          globIgnores: ['**/vendor-three*.js', '**/vendor-r3f*.js', '**/vendor-troika*.js', '**/*3D*.js', '**/*three*.js', '**/pyodide*'],
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/^\/api\//, /generativelanguage\.googleapis\.com/],
          runtimeCaching: [
            {
              // Runtime cache Pyodide CDN assets (WASM, Python stdlib zip, package metadata)
              urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/pyodide\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'pyverse-pyodide-runtime-cache',
                expiration: {
                  maxEntries: 25,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              // Runtime cache 3D chunks on demand when user opens 3D mode
              urlPattern: ({ url }) =>
                url.pathname.includes('three') ||
                url.pathname.includes('vendor-three') ||
                url.pathname.includes('3D'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'pyverse-3d-runtime-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
              },
            },
            {
              // Do NOT cache AI Tutor API, Google Generative Language, or GoatCounter analytics
              urlPattern: ({ url }) =>
                url.pathname.startsWith('/api/') ||
                url.hostname.includes('googleapis.com') ||
                url.hostname.includes('goatcounter.com') ||
                url.hostname.includes('zgo.at'),
              handler: 'NetworkOnly',
            },
            {
              // Cache Google Fonts stylesheets
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'google-fonts-stylesheets',
              },
            },
            {
              // Cache Google Fonts webfonts for 1 year
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
              },
            },
          ],
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('src/data/curriculumData') || id.includes('src/data/ecosystemData')) {
              return 'data-curriculum';
            }
            if (id.includes('node_modules')) {
              if (id.includes('three-stdlib')) {
                return 'vendor-three-stdlib';
              }
              if (id.includes('troika')) {
                return 'vendor-troika';
              }
              if (id.includes('@react-three')) {
                return 'vendor-r3f';
              }
              if (id.includes('/three/') || id.includes('\\three\\')) {
                return 'vendor-three-core';
              }
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('motion')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('canvas-confetti')) {
                return 'vendor-confetti';
              }
            }
          },
        },
      },
      chunkSizeWarningLimit: 650,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  };
});
