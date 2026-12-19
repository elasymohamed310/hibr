import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The app is published on GitHub Pages under /hibr/, so every asset path is
// relative to that base. Change `base` to '/' when hosting at a domain root.
export default defineConfig({
  base: '/hibr/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    target: 'es2020',
  },
});
