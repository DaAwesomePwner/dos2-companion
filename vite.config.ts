import { campaignCatalog } from './build/catalog';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so GitHub Pages (project subpath or custom domain) and local preview both work seamlessly.
export default defineConfig({
  base: './',
  plugins: [react(), campaignCatalog()],
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('/src/data/act1/') || id.includes('\\src\\data\\act1\\')) return 'data-act1';
          if (id.includes('/src/data/act2/') || id.includes('\\src\\data\\act2\\')) return 'data-act2';
          if (id.includes('/src/data/act3/') || id.includes('\\src\\data\\act3\\')) return 'data-act3';
          if (id.includes('/src/data/act4/') || id.includes('\\src\\data\\act4\\')) return 'data-act4';
          if (id.includes('/src/data/tactician/') || id.includes('\\src\\data\\tactician\\')) {
            return 'data-tactician';
          }
          if (id.includes('/src/data/maps/') || id.includes('\\src\\data\\maps\\')) {
            return 'data-maps';
          }
          return undefined;
        },
      },
    },
  },
});
