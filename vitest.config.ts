import { campaignCatalog } from './build/catalog';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [campaignCatalog()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
