import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
//
// `base` is relative in production so the same build runs from any subpath
// (GitHub Pages, Vercel, a plain static host) without rebuilding. Dev keeps
// the root base so `npm run dev` stays at http://localhost:5173/.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? './' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4173,
  },
}));
