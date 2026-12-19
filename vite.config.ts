import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The app is published on GitHub Pages under /hibr/, so every asset path is
// relative to that base. Change `base` to '/' when hosting at a domain root.
export default defineConfig({
  // GitHub Pages serves the app under /hibr/; a root host (Netlify, Vercel, a
  // domain) builds with VITE_BASE=/ instead.
  base: (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.VITE_BASE ?? '/hibr/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    target: 'es2020',
  },
});
