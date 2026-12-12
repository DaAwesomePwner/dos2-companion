import { describe, expect, it } from 'vitest';
import { parseLsf } from '../lsf';
import { parseLspkArchive } from '../lspk';
import { buildArchive, buildLsf, join, node, u32 } from './fixtures/binary';

describe('LSPK directory integrity', () => {
  const file = { name: 'meta.lsf', bytes: u32(123) };
  it('rejects invalid versions, directory sizes and truncated output', () => {
    for (const [offset, value] of [[-40, 14], [-36, 0xffffffff], [-32, 3], [-28, 2], [4, 2]]) {
      const buffer = buildArchive([file]);
      new DataView(buffer).setUint32(offset < 0 ? buffer.byteLength + offset : offset, value, true);
      expect(() => parseLspkArchive(buffer)).toThrow(/LSPK|LZ4/);
    }
  });
  it('rejects out-of-range, duplicate, overlapping and inconsistent entries', () => {
    for (const files of [
      [file, { ...file, name: 'META.LSF' }], [{ ...file, offset: 1 }],
      [file, { ...file, name: 'other', offset: 1 }], [{ ...file, decodedSize: 3 }], [{ ...file, method: 3 }],
    ]) expect(() => parseLspkArchive(buildArchive(files))).toThrow();
  });
  it('checks nonzero CRCs before extraction', async () => {
    const archive = parseLspkArchive(buildArchive([{ ...file, crc: 1 }]));
    await expect(archive.extractFile('meta.lsf')).rejects.toThrow(/checksum/);
  });
});

function fixture(extended = true) {
  const root = node('R', { A: 1, B: 2 }, node('C', { Flag: true }));
  const buf = buildLsf([root], { extended });
  const dv = new DataView(buf.buffer);
  const names = 52;
  const nodes = names + dv.getUint32(12, true);
  const attrs = nodes + dv.getUint32(20, true);
  const values = attrs + dv.getUint32(28, true);
  return { buf, dv, names, nodes, attrs, values };
}

describe('LSF structures', () => {
  it('reads the v2 compact layout and respects nonzero byte offsets', async () => {
    const buf = buildLsf([node('R', { N: 9 })], { version: 2 });
    const padded = new Uint8Array(buf.length + 4);
    padded.set(buf, 4);
    const doc = await parseLsf(padded.subarray(4));
    expect(doc.getAttrs(doc.roots[0])).toEqual({ N: 9 });
  });
  it('rejects truncated sections, bad version, oversized tables and partial records', async () => {
    const { buf } = fixture();
    for (const n of [0, 51, 52, buf.length - 1]) await expect(parseLsf(buf.slice(0, n))).rejects.toThrow(/LSF/);
    for (const [pos, value] of [[4, 5], [44, 3], [48, 4], [52, 0xffffffff], [12, 0xffffffff],
      [20, 31], [28, 47], [16, 1]]) {
      const bad = buf.slice();
      new DataView(bad.buffer).setUint32(pos, value, true);
      await expect(parseLsf(bad)).rejects.toThrow(/LSF|limit/);
    }
  });
  it('rejects broken references and malformed records, even outside queried regions', async () => {
    const { names, nodes, attrs, values } = fixture();
    for (const [pos, value] of [
      [names + 6, 500], [nodes, 9999], [nodes + 4, 0], [nodes + 8, 1], [nodes + 12, -2],
      [nodes + 20, 1], [nodes + 24, 1], [nodes + 28, 1], [nodes + 28, -1],
      [attrs + 8, 0], [attrs + 24, 0], [attrs + 8, 3], [attrs + 12, 9], [attrs + 28, 0],
      [attrs + 4, 4 | (2 << 6)], [attrs + 4, 63 | (4 << 6)], [attrs + 32, 80],
    ]) {
      const { buf, dv } = fixture();
      dv.setInt32(pos, value, true);
      await expect(parseLsf(buf)).rejects.toThrow(/LSF/);
    }
    const { buf } = fixture();
    buf[values + 8] = 2;
    await expect(parseLsf(buf)).rejects.toThrow(/attribute/);
  });
  it('checks string terminators and both lengths of translated text', async () => {
    const bad = buildLsf([node('R', { N: 'text' })]);
    bad[bad.length - 1] = 65;
    await expect(parseLsf(bad)).rejects.toThrow(/terminator/);

    const data = join(u32(2), Uint8Array.of(65, 0), u32(1), Uint8Array.of(0));
    const buf = buildLsf([node('R', { N: data })]);
    const attrs = buf.length - data.length - 12;
    buf[attrs + 4] = (buf[attrs + 4] & 0xc0) | 28;
    const doc = await parseLsf(buf);
    expect(doc.getAttrs(doc.roots[0]).N).toBe('A');
    for (const offset of [0, 6]) {
      const invalid = buf.slice();
      invalid.set(u32(0xffffffff), attrs + 12 + offset);
      await expect(parseLsf(invalid)).rejects.toThrow(/length/);
    }
  });
  it('rejects wrong compact attribute owners and excessive depth', async () => {
    const { buf, dv, attrs } = fixture(false);
    dv.setInt32(attrs + 8, 1, true);
    await expect(parseLsf(buf)).rejects.toThrow(/attribute/);
    let deep = node('N');
    for (let i = 0; i < 257; i++) deep = node('N', {}, deep);
    await expect(parseLsf(buildLsf([deep]))).rejects.toThrow(/deep/);
  });
});
