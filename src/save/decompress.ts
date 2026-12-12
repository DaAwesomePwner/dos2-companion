import { checkSize, MAX_SECTION_BYTES } from './parser/limits';
import { xxhash32 } from './parser/xxhash';

export function lz4BlockDecompressInto(
  src: Uint8Array,
  dst: Uint8Array,
  dstStart: number,
  historyStart = 0,
): number {
  checkSize(dstStart, dst.length);
  checkSize(historyStart, dstStart);
  if (!src.length) throw new Error('Empty LZ4 block.');
  let sp = 0;
  let dp = dstStart;

  function length(nibble: number): number {
    let size = nibble;
    if (size === 15) {
      let extra: number;
      do {
        if (sp === src.length) throw new Error('Truncated LZ4 length.');
        extra = src[sp++];
        size += extra;
      } while (extra === 255);
    }
    return size;
  }

  while (sp < src.length) {
    const token = src[sp++];
    const literals = length(token >>> 4);
    if (sp + literals > src.length || dp + literals > dst.length) {
      throw new Error('Invalid LZ4 literal length.');
    }
    dst.set(src.subarray(sp, sp + literals), dp);
    sp += literals;
    dp += literals;
    if (sp === src.length) {
      if (token & 15) throw new Error('Truncated LZ4 match.');
      break;
    }

    if (sp + 2 > src.length) throw new Error('Truncated LZ4 offset.');
    const offset = src[sp] | (src[sp + 1] << 8);
    sp += 2;
    if (!offset || offset > dp - historyStart) throw new Error('Invalid LZ4 match offset.');
    const match = length(token & 15) + 4;
    if (dp + match > dst.length) throw new Error('LZ4 match exceeds output size.');
    // A match can overlap the bytes it is copying.
    for (let i = 0; i < match; i++, dp++) dst[dp] = dst[dp - offset];
  }
  return dp;
}

function decodeFrame(src: Uint8Array, out: Uint8Array): number {
  const view = new DataView(src.buffer, src.byteOffset, src.length);
  const flags = src[4];
  const bd = src[5];
  const code = bd >>> 4;
  if (src.length < 7 || (flags & 0xc3) !== 0x40 || (bd & 0x8f) || code < 4) {
    throw new Error('Unsupported or malformed LZ4 frame descriptor.');
  }
  const maxBlock = 1 << (8 + code * 2);
  let pos = 6;
  function word() {
    if (pos + 4 > src.length) throw new Error('Truncated LZ4 frame.');
    pos += 4;
    return view.getUint32(pos - 4, true);
  }
  if ((flags & 8) && (word() !== out.length || word() !== 0)) {
    throw new Error('LZ4 frame content size mismatch.');
  }
  if (((xxhash32(src.subarray(4, pos)) >>> 8) & 255) !== src[pos]) {
    throw new Error('Invalid LZ4 header checksum.');
  }
  pos++;
  let written = 0;
  let blocks = 0;
  for (let descriptor = word(); descriptor !== 0; descriptor = word()) {
    const size = descriptor & 0x7fffffff;
    if (size > maxBlock || pos + size > src.length || ++blocks > 100_000) {
      throw new Error('Invalid LZ4 frame block.');
    }
    const block = src.subarray(pos, pos + size);
    pos += size;
    if ((flags & 16) && word() !== xxhash32(block)) throw new Error('Invalid LZ4 block checksum.');
    if (descriptor >>> 31) {
      if (written + size > out.length) throw new Error('LZ4 block exceeds output size.');
      out.set(block, written);
      written += size;
    } else {
      const target = out.subarray(0, written + maxBlock);
      written = lz4BlockDecompressInto(block, target, written, flags & 32 ? written : 0);
    }
  }
  if ((flags & 4) && word() !== xxhash32(out)) throw new Error('Invalid LZ4 content checksum.');
  if (pos !== src.length) throw new Error('Trailing LZ4 frame data.');
  return written;
}

export function lz4Decompress(src: Uint8Array, uncompressedSize: number): Uint8Array {
  checkSize(uncompressedSize);
  const out = new Uint8Array(uncompressedSize);
  const frame = src[0] === 4 && src[1] === 34 && src[2] === 77 && src[3] === 24;
  const end = frame ? decodeFrame(src, out) : lz4BlockDecompressInto(src, out, 0);
  if (end !== out.length) throw new Error('LZ4 output size mismatch.');
  return out;
}

export async function zlibDecompress(src: Uint8Array, expectedSize?: number): Promise<Uint8Array> {
  const limit = expectedSize ?? MAX_SECTION_BYTES;
  checkSize(limit);
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser does not support DecompressionStream("deflate").');
  }

  // Feeding the entire compressed input at once can queue all output before
  // the first read. Apply backpressure to small input slices instead.
  let pos = 0;
  const input = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(controller) {
      if (pos === src.length) return controller.close();
      const chunk = src.slice(pos, pos + 4096);
      pos += chunk.length;
      controller.enqueue(chunk);
    },
  });
  let out = new Uint8Array(expectedSize ?? 0);
  let written = 0;
  await input.pipeThrough(new DecompressionStream('deflate')).pipeTo(new WritableStream({
    write(chunk) {
      const end = written + chunk.length;
      if (end > limit) throw new Error('Zlib output exceeds size limit.');
      if (end > out.length) {
        const larger = new Uint8Array(Math.min(limit, Math.max(end, out.length * 2)));
        larger.set(out);
        out = larger;
      }
      out.set(chunk, written);
      written = end;
    },
  }));
  if (expectedSize !== undefined && written !== expectedSize) throw new Error('Zlib output size mismatch.');
  return out.subarray(0, written);
}
