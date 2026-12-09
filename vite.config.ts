import react from '@vitejs/plugin-react';
import { copyFileSync } from 'node:fs';
import { checker } from 'vite-plugin-checker';
import readableClassnames from 'vite-plugin-readable-classnames';
import sassDts from 'vite-plugin-sass-dts';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

import type { Plugin } from 'vite';

/** Путь, по которому приложение опубликовано на GitHub Pages. */
const PAGES_BASE = '/cosmic-burger/';

/**
 * GitHub Pages не знает о маршрутах приложения и на прямой переход по ним
 * отдаёт 404.html — кладём туда копию index.html.
 */
const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  closeBundle(): void {
    copyFileSync('dist/index.html', 'dist/404.html');
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [
    spaFallback(),
    checker({
      typescript: true,
    }),
    react(),
    readableClassnames(),
    sassDts({
      enabledMode: ['development'],
      esmExport: true,
    }),
    tsconfigPaths(),
  ],
  base: command === 'build' || isPreview ? PAGES_BASE : '/',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest-setup.ts'],
    // Тесты Playwright из e2e запускаются отдельно.
    include: ['src/**/*.test.{ts,tsx}'],
  },
  server: {
    open: true,
  },
}));
