import type { LsfNode } from '../lsf';

export function child(node: LsfNode | undefined, name: string): LsfNode | undefined {
  let found: LsfNode | undefined;
  for (const entry of node?.children ?? []) {
    if (entry.name !== name) continue;
    if (found) throw new Error(`Ambiguous save section (${name}).`);
    found = entry;
  }
  return found;
}

export function flag(value: unknown): boolean | null {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  return null;
}

export function text(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  if (value.length > 4096) throw new Error('Save field exceeds length limit.');
  return value;
}
