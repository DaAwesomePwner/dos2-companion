import { DecodeBudget } from './parser/limits';
import { readNames, readSections, view } from './parser/sections';
import { valueReader } from './parser/values';

export type LsfValue = string | number | boolean;

export interface LsfNode {
  id: number;
  name: string;
  parentIdx: number;
  firstAttrIdx: number;
  children: LsfNode[];
}

export interface LsfDocument {
  version: number;
  roots: LsfNode[];
  nodes: LsfNode[];
  getAttrs(node: LsfNode): Record<string, LsfValue>;
  findRegion(name: string): LsfNode | undefined;
}

/** DOS2 compact and extended LSF layouts. Validate every link before handing
 * out a document, including regions that the importer never queries. */
export async function parseLsf(buf: Uint8Array, budget = new DecodeBudget()): Promise<LsfDocument> {
  const { version, extended, stride, raw } = await readSections(buf, budget);
  const [namesRaw, nodesRaw, attrsRaw, valsRaw] = raw;
  const nameAt = readNames(namesRaw);
  const n = view(nodesRaw);
  const a = view(attrsRaw);
  const values = valueReader(valsRaw);
  const nodes: LsfNode[] = [];
  const roots: LsfNode[] = [];
  const count = nodesRaw.length / stride;
  const depths = new Uint16Array(count);
  const attrCount = attrsRaw.length / stride;

  // Parent records precede children. This bounds traversal and excludes cycles.
  for (let id = 0; id < count; id++) {
    const pos = id * stride;
    const parentIdx = n.getInt32(pos + (extended ? 4 : 8), true);
    const firstAttrIdx = n.getInt32(pos + (extended ? 12 : 4), true);
    if (parentIdx < -1 || parentIdx >= id || firstAttrIdx < -1 || firstAttrIdx >= attrCount) {
      throw new Error('Invalid LSF parent or attribute reference.');
    }
    const name = nameAt(n.getUint32(pos, true));
    const node: LsfNode = { id, name, parentIdx, firstAttrIdx, children: [] };
    nodes.push(node);
    if (parentIdx === -1) {
      roots.push(node);
    } else {
      depths[id] = depths[parentIdx] + 1;
      if (depths[id] > 256) throw new Error('LSF tree too deep.');
      nodes[parentIdx].children.push(node);
    }
  }
  const regions = new Map(roots.map((node) => [node.name, node]));
  if (regions.size !== roots.length) throw new Error('Duplicate LSF region.');
  if (extended) {
    const linked = new Uint8Array(count);
    for (const node of nodes) {
      const sibling = n.getInt32(node.id * stride + 8, true);
      if (sibling === -1) continue;
      if (sibling <= node.id || nodes[sibling]?.parentIdx !== node.parentIdx || linked[sibling]) {
        throw new Error('Invalid LSF sibling link.');
      }
      linked[sibling] = 1;
    }
  }

  const offsets = new Uint32Array(attrCount);
  const next = new Int32Array(attrCount).fill(-1);
  const last = new Int32Array(count).fill(-1);
  let total = 0;
  let ordered = true;
  for (let i = 0; i < attrCount; i++) {
    const pos = i * stride;
    const packed = a.getUint32(pos + 4, true);
    const length = packed >>> 6;
    const link = a.getInt32(pos + 8, true);
    offsets[i] = extended ? a.getUint32(pos + 12, true) : total;
    if (offsets[i] !== total) ordered = false;
    total += length;
    if (extended) {
      if (link < -1 || link >= attrCount) throw new Error('Invalid LSF attribute link.');
      next[i] = link;
    } else {
      if (link < 0 || link >= count) throw new Error('Invalid LSF attribute owner.');
      const previous = last[link];
      if (previous !== -1) next[previous] = i;
      else if (nodes[link].firstAttrIdx !== i) throw new Error('Invalid first LSF attribute.');
      last[link] = i;
    }
  }
  if (total !== valsRaw.length) throw new Error('LSF value size mismatch.');

  // Explicit offsets may arrive out of order. Check that they cover the
  // value section exactly once before decoding any variable-length fields.
  if (!ordered) {
    const order = new Uint32Array(attrCount);
    for (let i = 0; i < attrCount; i++) order[i] = i;
    order.sort((i, j) => offsets[i] - offsets[j]);
    let end = 0;
    for (const i of order) {
      const length = a.getUint32(i * stride + 4, true) >>> 6;
      if (length && offsets[i] !== end) throw new Error('Overlapping or missing LSF values.');
      end += length;
    }
  }
  for (let i = 0; i < attrCount; i++) {
    const packed = a.getUint32(i * stride + 4, true);
    values.validate(packed & 63, offsets[i], packed >>> 6);
  }

  const seen = new Uint8Array(attrCount);
  const keys = new Set<string>();
  let visited = 0;
  for (const node of nodes) {
    if (node.firstAttrIdx === -1) continue;
    keys.clear();
    for (let i = node.firstAttrIdx; i !== -1; i = next[i]) {
      if (seen[i]) throw new Error('Cyclic or shared LSF attribute link.');
      seen[i] = 1;
      visited++;
      const key = nameAt(a.getUint32(i * stride, true));
      if (keys.has(key) || keys.size >= 4096) throw new Error('Duplicate or excessive LSF attributes.');
      keys.add(key);
    }
  }
  if (visited !== attrCount) throw new Error('Unreachable LSF attribute.');

  function getAttrs(node: LsfNode): Record<string, LsfValue> {
    const out: Record<string, LsfValue> = Object.create(null);
    for (let i = node.firstAttrIdx; i !== -1; i = next[i]) {
      const pos = i * stride;
      const key = nameAt(a.getUint32(pos, true));
      const packed = a.getUint32(pos + 4, true);
      const value = values.read(packed & 63, offsets[i], packed >>> 6);
      if (value !== undefined) out[key] = value;
    }
    return out;
  }

  return { version, roots, nodes, getAttrs, findRegion: (name) => regions.get(name) };
}
