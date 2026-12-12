import type { ActId, GrimoireEntry } from '../types/grimoire';

const loaders: Record<ActId, () => Promise<GrimoireEntry[]>> = {
  act1: async () => (await import('./act1')).ACT1_ENTRIES,
  act2: async () => (await import('./act2')).ACT2_ENTRIES,
  act3: async () => (await import('./act3')).ACT3_ENTRIES,
  act4: async () => (await import('./act4')).ACT4_ENTRIES,
};

export async function loadAct(act: ActId) {
  const entries = await loaders[act]();
  return { entries, byId: new Map(entries.map((entry) => [entry.id, entry])) };
}

export type ActContent = Awaited<ReturnType<typeof loadAct>>;
