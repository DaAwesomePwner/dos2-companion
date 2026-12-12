import { lz4Decompress, zlibDecompress } from '../decompress';
import { checkSize, type DecodeBudget } from './limits';

export function view(raw: Uint8Array) {
  return new DataView(raw.buffer, raw.byteOffset, raw.length);
}

export async function readSections(buf: Uint8Array, budget: DecodeBudget) {
  checkSize(buf.length);
  if (buf.length < 52 || view(buf).getUint32(0, false) !== 0x4c534f46) {
    throw new Error('Missing or invalid LSF header (expected LSOF).');
  }
  const dv = view(buf);
  const version = dv.getUint32(4, true);
  const format = dv.getUint32(48, true);
  const method = buf[44] & 15;
  if (version !== 2 && version !== 3) throw new Error(`Unsupported LSF version ${version}.`);
  if (format > 2 || (format === 1 && version < 3)) throw new Error('Unsupported LSF metadata format.');
  if (method > 2) throw new Error('Unsupported LSF compression.');
  const extended = format === 1;
  const stride = extended ? 16 : 12;
  let pos = 52;
  const sections = [12, 20, 28, 36].map((offset) => {
    const size = dv.getUint32(offset, true);
    const stored = dv.getUint32(offset + 4, true);
    budget.reserve(size);
    const end = pos + (stored || size);
    if (end > buf.length || (!method && stored && stored !== size)) {
      throw new Error('Invalid LSF section bounds.');
    }
    const bytes = buf.subarray(pos, end);
    pos = end;
    return { bytes, size, compressed: method && stored };
  });
  if (pos !== buf.length) throw new Error('Trailing LSF section data.');
  const nodes = sections[1].size / stride;
  const attrs = sections[2].size / stride;
  if (!Number.isInteger(nodes) || !Number.isInteger(attrs) || !nodes ||
      nodes > 1_000_000 || attrs > 6_000_000 || sections[0].size > 16 * 1024 * 1024) {
    throw new Error('Invalid LSF record count or size.');
  }

  const raw: Uint8Array[] = [];
  for (const { bytes, size, compressed } of sections) {
    if (!compressed) raw.push(bytes);
    else if (method === 1) raw.push(await zlibDecompress(bytes, size));
    else raw.push(lz4Decompress(bytes, size));
  }
  return { version, extended, stride, raw };
}

export function readNames(raw: Uint8Array) {
  const dv = view(raw);
  if (raw.length < 4) throw new Error('Missing LSF name table.');
  const count = dv.getUint32(0, true);
  if (count > 65536) throw new Error('Invalid LSF name bucket count.');
  const buckets: string[][] = [];
  const td = new TextDecoder('utf-8', { fatal: true });
  let pos = 4;
  function readShort() {
    if (pos + 2 > raw.length) throw new Error('Truncated LSF name table.');
    pos += 2;
    return dv.getUint16(pos - 2, true);
  }
  let total = 0;
  for (let i = 0; i < count; i++) {
    const size = readShort();
    total += size;
    if (total > 250_000) throw new Error('Too many LSF names.');
    const names: string[] = [];
    for (let j = 0; j < size; j++) {
      const len = readShort();
      if (pos + len > raw.length || len > 1024) throw new Error('Invalid LSF name length.');
      names.push(td.decode(raw.subarray(pos, pos + len)));
      pos += len;
    }
    buckets.push(names);
  }
  if (pos !== raw.length) throw new Error('Trailing LSF name data.');
  return (index: number): string => {
    const name = buckets[index >>> 16]?.[index & 65535];
    if (!name || name.includes('\0')) throw new Error('Invalid LSF name reference.');
    return name;
  };
}
