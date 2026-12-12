import type { LsfDocument } from '../lsf';
import { child, text } from './fields';

export { extractQuests } from './journal';

function handle(value: unknown) {
  const id = text(value);
  if (!id || id === '-1' || id === '18446744073709551615' ||
      /^(?:0+|f{16})$/i.test(id) || id.trim() !== id) return null;
  return id;
}

export function extractOwnedItemStats(doc: LsfDocument) {
  const handles = new Set<string>();
  for (const group of doc.findRegion('PartyManager')?.children ?? []) {
    if (group.name !== 'Party') continue;
    for (const player of child(group, 'Players')?.children ?? []) {
      const id = handle(doc.getAttrs(player).Handle);
      if (id) handles.add(id);
    }
  }
  const items = child(child(doc.findRegion('Items'), 'ItemFactory'), 'Items');
  if (!items || !handles.size) return null;

  // Only a current party owner counts. OriginalOwnerCharacter is historical,
  // and Parent alone cannot distinguish a backpack from a world container.
  const owned = new Set<string>();
  for (const item of items.children) {
    const attrs = doc.getAttrs(item);
    const owner = handle(attrs.owner ?? attrs.Owner);
    if (!owner || !handles.has(owner)) continue;
    const stat = text(attrs.Stats);
    if (stat && !stat.startsWith('_')) owned.add(stat);
  }
  return [...owned].sort();
}
