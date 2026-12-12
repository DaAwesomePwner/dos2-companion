// Seed-zero XXH32 for the LZ4 descriptor and optional block/content checksums.
const P1 = 0x9e3779b1;
const P2 = 0x85ebca77;
const P3 = 0xc2b2ae3d;
const P4 = 0x27d4eb2f;
const P5 = 0x165667b1;

function rotate(value: number, by: number) {
  return (value << by) | (value >>> (32 - by));
}

export function xxhash32(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let i = 0;
  function lane(acc: number) {
    const word = view.getUint32(i, true);
    i += 4;
    return Math.imul(rotate(acc + Math.imul(word, P2), 13), P1);
  }
  let hash = P5;
  if (bytes.length >= 16) {
    let a = P1 + P2;
    let b = P2;
    let c = 0;
    let d = -P1;
    while (i + 16 <= bytes.length) {
      a = lane(a);
      b = lane(b);
      c = lane(c);
      d = lane(d);
    }
    hash = rotate(a, 1) + rotate(b, 7) + rotate(c, 12) + rotate(d, 18);
  }
  hash += bytes.length;
  while (i + 4 <= bytes.length) {
    hash += Math.imul(view.getUint32(i, true), P3);
    hash = Math.imul(rotate(hash, 17), P4);
    i += 4;
  }
  while (i < bytes.length) {
    hash += Math.imul(bytes[i++], P5);
    hash = Math.imul(rotate(hash, 11), P1);
  }
  hash = Math.imul(hash ^ (hash >>> 15), P2);
  hash = Math.imul(hash ^ (hash >>> 13), P3);
  return (hash ^ (hash >>> 16)) >>> 0;
}
