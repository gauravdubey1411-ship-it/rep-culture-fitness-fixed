import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {fileURLToPath,URL} from 'node:url';
import prismHosts from './scripts/prism-hosts-babel.mjs';

export default defineConfig({
  base: './',
  plugins: [react({babel:{plugins:[prismHosts]}}),tailwind()],
  resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},
  server: {
    host: true,
    port: 5173
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Minify executable source only; original image/audio files remain byte-for-byte unchanged.
    minify: 'esbuild',
    cssMinify: 'esbuild',
    assetsInlineLimit: 0
  }
});
