import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so GitHub Pages (project subpath or custom domain) and local preview both work seamlessly.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
