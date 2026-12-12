import type { Plugin } from 'vite';
import { ACT4_MAP } from '../src/data/maps/act4';
import { ALL_ENTRIES } from '../src/data';
import { catalogEntry } from '../src/data/catalogEntry';

// Vite bundles the config (and watches its source dependencies) in Node.
// Only the projection crosses into the browser's module graph.
export function campaignCatalog(): Plugin {
  const id = 'virtual:campaign-catalog';
  return {
    name: 'campaign-catalog',
    resolveId(source) {
      if (source === id) return '\0' + id;
    },
    load(source) {
      // Arx filters step links with ACT4_ENTRIES. Materialize the finished
      // map here so opening any map doesn't pull in the Act IV walkthrough.
      if (source.endsWith('/src/data/maps/act4.ts')) {
        return `export const ACT4_MAP = ${JSON.stringify(ACT4_MAP)};`;
      }
      if (source === '\0' + id) {
        return `export default ${JSON.stringify(ALL_ENTRIES.map(catalogEntry))};`;
      }
    },
  };
}
