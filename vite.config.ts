import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Lớp 11 — Ôn thi Kết nối tri thức',
        short_name: 'Lớp 11',
        description:
          'Ứng dụng ôn thi Lớp 11 GDPT 2018 (Kết nối tri thức: Vật Lí 11, Toán 11, Tiếng Anh 11 Global Success & Hóa Học 11) chống mất gốc, học và thi thử offline.',
        lang: 'vi',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,woff,woff2,ttf}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallbackDenylist: [
          /^\/portal(\/|$)/,
          /^\/shared(\/|$)/,
          /^\/toan11(\/|$)/,
          /^\/vatli11(\/|$)/,
          /^\/hoahoc11(\/|$)/,
          /^\/tienganh11(\/|$)/,
          /^\/api(\/|$)/,
        ],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/katex/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'katex-cdn-cache',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/katex')) return 'katex';
          if (id.includes('node_modules/dexie')) return 'dexie';
          if (id.includes('node_modules/zod')) return 'zod';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-router/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('src/lib/parametric-engine')) return 'parametric-engine';
          if (id.includes('src/subjects/anh11/data')) return 'content-anh11';
          if (id.includes('src/subjects/hoa11/data')) return 'content-hoa11';
          if (id.includes('src/content/question-factory-hk2')) return 'content-q-hk2';
          if (id.includes('src/content/question-factory') || id.includes('src/content/seed-questions')) {
            return 'content-q-hk1';
          }
          if (
            id.includes('src/content/lessons-extra') ||
            id.includes('src/content/sample-lessons') ||
            id.includes('src/content/formulas')
          ) {
            return 'content-lessons';
          }
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
