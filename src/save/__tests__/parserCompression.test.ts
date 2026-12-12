import { describe, expect, it } from 'vitest';
import { lz4Decompress, zlibDecompress } from '../decompress';
import { DecodeBudget, MAX_SECTION_BYTES } from '../parser/limits';
import { xxhash32 } from '../parser/xxhash';
import { frame, join, u32 } from './fixtures/binary';

describe('bounded save decompression', () => {
  it.each([
    [[], 0], [[0x1f, 65], 1], [[0xf0, 255], 270], [[0x30, 65], 3], [[0x10, 65], 2], [[0x10, 65], 0],
    [[0x10, 65, 1], 5], [[0x10, 65, 0, 0], 5], [[0x10, 65, 2, 0], 5],
    [[0x1f, 65, 1, 0, 255], 275], [[0x10, 65, 1, 0], 4],
  ] as const)('rejects truncated or mis-sized raw LZ4 %#', (src, size) => {
    expect(() => lz4Decompress(new Uint8Array(src), size)).toThrow(/LZ4/);
  });

  it('checks frame bounds, descriptor, end marker, and trailing bytes', () => {
    const valid = frame(u32(3));
    expect(lz4Decompress(valid, 4)).toEqual(u32(3));
    for (let len = 0; len < valid.length; len++) {
      expect(() => lz4Decompress(valid.slice(0, len), 4)).toThrow(/LZ4/);
    }
    for (const index of [4, 5, 6, 7]) {
      const corrupt = valid.slice();
      corrupt[index] ^= 1;
      expect(() => lz4Decompress(corrupt, 4)).toThrow(/LZ4/);
    }
    expect(() => lz4Decompress(valid, 3)).toThrow(/LZ4/);
    expect(() => lz4Decompress(valid, 5)).toThrow(/LZ4/);
    expect(() => lz4Decompress(join(valid, u32(0)), 4)).toThrow(/trailing/i);
  });

  it('checks optional frame checksums, declared length and independent block history', () => {
    const data = new TextEncoder().encode('abcd');
    const repeated = join(data, data);
    const match = Uint8Array.of(0, 4, 0);
    function make(flags: number) {
      const header = join(Uint8Array.of(flags, 64), u32(8, 0));
      return join(u32(0x184d2204), header, Uint8Array.of(xxhash32(header) >>> 8),
        u32(0x80000004), data, u32(xxhash32(data)), u32(3), match, u32(xxhash32(match)),
        u32(0, xxhash32(repeated)));
    }
    const valid = make(0x5c);
    expect(lz4Decompress(valid, 8)).toEqual(repeated);
    expect(() => lz4Decompress(make(0x7c), 8)).toThrow(/offset/);
    expect(() => lz4Decompress(valid, 7)).toThrow(/size/);
    for (const index of [19, valid.length - 1]) {
      const corrupt = valid.slice();
      corrupt[index] ^= 1;
      expect(() => lz4Decompress(corrupt, 8)).toThrow(/checksum/);
    }
  });

  it('limits cumulative decoding before allocating', () => {
    expect(() => lz4Decompress(u32(0), MAX_SECTION_BYTES + 1)).toThrow(/limit/);
    const budget = new DecodeBudget();
    budget.reserve(MAX_SECTION_BYTES);
    budget.reserve(MAX_SECTION_BYTES);
    expect(() => budget.reserve(1)).toThrow(/limit/);
  });

  it('streams zlib with exact sizes and aborts excessive or corrupt output', async () => {
    const original = new Uint8Array(512 * 1024).fill(65);
    const compressed = new Blob([original]).stream().pipeThrough(new CompressionStream('deflate'));
    const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
    const decoded = await zlibDecompress(bytes, original.length);
    expect(decoded.length).toBe(original.length);
    expect(decoded.every((b) => b === 65)).toBe(true);
    await expect(zlibDecompress(bytes, 20)).rejects.toThrow(/limit/);
    await expect(zlibDecompress(bytes, original.length + 1)).rejects.toThrow(/mismatch/);
    await expect(zlibDecompress(bytes.slice(0, -1), original.length)).rejects.toThrow();
  });
});
