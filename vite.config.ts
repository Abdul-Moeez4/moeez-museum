import { defineConfig } from 'vite';

export default defineConfig({
  // The deploy workflow passes the GitHub Pages path; './' works for any static host.
  base: process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, '')}/` : './',
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 800,
  },
});
