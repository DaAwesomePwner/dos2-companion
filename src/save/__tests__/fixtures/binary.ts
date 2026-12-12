// Tiny synthetic encoders independent of the production readers. No game data.
export function join(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, bytes) => n + bytes.length, 0));
  let pos = 0;
  for (const bytes of parts) {
    out.set(bytes, pos);
    pos += bytes.length;
  }
  return out;
}

export function u32(...values: number[]) {
  const out = new Uint8Array(values.length * 4);
  const dv = new DataView(out.buffer);
  values.forEach((v, i) => dv.setUint32(i * 4, v, true));
  return out;
}

const utf8 = new TextEncoder();
const u16 = (v: number) => Uint8Array.of(v, v >>> 8);

export function literal(bytes: Uint8Array) {
  let remaining = bytes.length - 15;
  const header = [Math.min(bytes.length, 15) << 4];
  while (remaining >= 255) {
    header.push(255);
    remaining -= 255;
  }
  if (remaining >= 0) header.push(remaining);
  return join(new Uint8Array(header), bytes);
}

export function frame(bytes: Uint8Array) {
  // Independent, 64 KiB blocks, one uncompressed block.
  return join(u32(0x184d2204), Uint8Array.of(0x60, 0x40, 0x82),
    u32(0x80000000 | bytes.length), bytes, u32(0));
}

export interface FileEntry {
  name: string;
  bytes: Uint8Array;
  method?: number;
  decodedSize?: number;
  offset?: number;
  crc?: number;
}

export function buildArchive(files: FileEntry[]): ArrayBuffer {
  const data = join(...files.map((file) => file.bytes));
  const entries = new Uint8Array(files.length * 280);
  let position = 0;
  files.forEach(({ name, bytes, method = 0, decodedSize = 0, offset, crc = 0 }, i) => {
    entries.set(utf8.encode(name), i * 280);
    entries.set(u32(offset ?? position, bytes.length, decodedSize, 0, method, crc), i * 280 + 256);
    position += bytes.length;
  });
  const directory = join(u32(files.length), literal(entries));
  return join(data, directory, u32(13, data.length, directory.length, 1),
    new Uint8Array(16), u32(40), utf8.encode('LSPK')).buffer;
}

export type Attrs = Record<string, string | number | boolean | bigint | Uint8Array>;
export interface Tree {
  name: string;
  attrs: Attrs;
  children: Tree[];
}

export function node(name: string, attrs: Attrs = {}, ...children: Tree[]): Tree {
  return { name, attrs, children };
}

function encode(value: Attrs[string]): [number, Uint8Array] {
  if (typeof value === 'string') return [22, utf8.encode(value + '\0')];
  if (typeof value === 'boolean') return [19, Uint8Array.of(Number(value))];
  if (typeof value === 'number') return [4, u32(value)];
  if (typeof value === 'bigint') {
    const buf = new Uint8Array(8);
    new DataView(buf.buffer).setBigUint64(0, value, true);
    return [24, buf];
  }
  return [25, value];
}

interface LsfOptions {
  extended?: boolean;
  compress?: boolean;
  version?: number;
}

export function buildLsf(roots: Tree[], { extended, compress, version = 3 }: LsfOptions = {}) {
  const names = new Map<string, number>();
  const nodes: Uint8Array[] = [];
  const attrs: Uint8Array[] = [];
  const values: Uint8Array[] = [];
  let offset = 0;
  function index(name: string) {
    if (!names.has(name)) names.set(name, names.size);
    return names.get(name)!;
  }

  function append(children: Tree[], parent: number) {
    let previous: Uint8Array | undefined;
    for (const child of children) {
      const id = nodes.length;
      const fields = Object.entries(child.attrs);
      const first = fields.length ? attrs.length : -1;
      if (extended && previous) previous.set(u32(id), 8);
      previous = extended ? u32(index(child.name), parent, -1, first) : u32(index(child.name), first, parent);
      nodes.push(previous);
      fields.forEach(([name, value], i) => {
        const [type, bytes] = encode(value);
        const packed = (bytes.length << 6) | type;
        const next = i === fields.length - 1 ? -1 : attrs.length + 1;
        attrs.push(extended ? u32(index(name), packed, next, offset) : u32(index(name), packed, id));
        values.push(bytes);
        offset += bytes.length;
      });
      append(child.children, id);
    }
  }
  append(roots, -1);
  const namesRaw = join(u32(1), u16(names.size), ...[...names.keys()].map((name) => {
    const bytes = utf8.encode(name);
    return join(u16(bytes.length), bytes);
  }));
  const sections = [namesRaw, join(...nodes), join(...attrs), join(...values)];
  const stored = compress ? sections.map((s, i) => i === 0 ? literal(s) : frame(s)) : sections;
  const sizes = sections.flatMap((s, i) => [s.length, compress ? stored[i].length : 0]);
  return join(utf8.encode('LSOF'), u32(version, 0, ...sizes, compress ? 2 : 0, extended ? 1 : 0), ...stored);
}
