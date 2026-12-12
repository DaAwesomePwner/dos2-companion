import { checkSize, DecodeBudget, MAX_SAVE_BYTES } from './parser/limits';
import { lz4Decompress, zlibDecompress } from './decompress';

export interface LspkFileEntry {
  name: string;
  offset: number;
  sizeOnDisk: number;
  uncompressedSize: number;
  archivePart: number;
  compressionMethod: number;
  crc: number;
}

export interface LspkArchive {
  version: number;
  entries: Map<string, LspkFileEntry>;
  listFiles(): string[];
  extractFile(name: string): Promise<Uint8Array>;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});

function crc32(bytes: Uint8Array) {
  let crc = -1;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return ~crc >>> 0;
}

const LSPK_MAGIC = 'LSPK';
const FILE_ENTRY_V13_SIZE = 280;
const FILE_NAME_V13_SIZE = 256;

function readAscii(bytes: Uint8Array, start: number, len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(bytes[start + i]);
  }
  return out;
}

/**
 * Parses a DOS2:DE `.lsv` (LSPK v13) package in memory without inflating files
 * until `extractFile()` is requested.
 */
export function parseLspkArchive(buffer: ArrayBuffer, budget = new DecodeBudget()): LspkArchive {
  checkSize(buffer.byteLength, MAX_SAVE_BYTES);
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 44) {
    throw new Error('File is too small to be a valid Divinity: Original Sin 2 (.lsv) save.');
  }

  const dv = new DataView(buffer);
  const footerMagic = readAscii(bytes, bytes.length - 4, 4);
  if (footerMagic !== LSPK_MAGIC) {
    const headerMagic = readAscii(bytes, 0, 4);
    if (headerMagic === LSPK_MAGIC) {
      throw new Error(
        'This looks like a newer Larian package (e.g. Baldur’s Gate 3 / LSPK v15+), not a DOS2:DE save.',
      );
    }
    throw new Error('Not a valid DOS2:DE save file (missing LSPK signature).');
  }

  const headerSize = dv.getUint32(bytes.length - 8, true);
  if (headerSize !== 40) {
    throw new Error(`Invalid LSPK header size (${headerSize}).`);
  }

  const headerStart = bytes.length - headerSize;
  const version = dv.getUint32(headerStart, true);
  if (version !== 13) {
    throw new Error(
      `Unsupported LSPK package version ${version}. Expected version 13 (DOS2: Definitive Edition).`,
    );
  }

  const fileListOffset = dv.getUint32(headerStart + 4, true);
  const fileListSize = dv.getUint32(headerStart + 8, true);
  if (bytes[headerStart + 14] & 4) throw new Error('Solid LSPK archives are unsupported.');
  if (dv.getUint16(headerStart + 12, true) !== 1) {
    throw new Error('Expected a single-part LSPK archive.');
  }
  if (fileListSize < 5 || fileListOffset + fileListSize !== headerStart) {
    throw new Error('Corrupt LSPK file list bounds.');
  }

  const numFiles = dv.getUint32(fileListOffset, true);
  if (!numFiles || numFiles > 50_000) {
    throw new Error(`Unexpected file count in save archive (${numFiles}).`);
  }

  budget.reserve(numFiles * FILE_ENTRY_V13_SIZE);
  const compressedList = bytes.subarray(fileListOffset + 4, fileListOffset + fileListSize);
  const rawList = lz4Decompress(compressedList, numFiles * FILE_ENTRY_V13_SIZE);
  const listDv = new DataView(rawList.buffer, rawList.byteOffset, rawList.byteLength);
  const td = new TextDecoder('utf-8', { fatal: true });

  const entries = new Map<string, LspkFileEntry>();
  for (let i = 0; i < numFiles; i++) {
    const base = i * FILE_ENTRY_V13_SIZE;
    let nameEnd = base;
    const maxNameEnd = base + FILE_NAME_V13_SIZE;
    while (nameEnd < maxNameEnd && rawList[nameEnd] !== 0) nameEnd++;
    const name = td.decode(rawList.subarray(base, nameEnd));

    const offset = listDv.getUint32(base + 256, true);
    const sizeOnDisk = listDv.getUint32(base + 260, true);
    const uncompressedSize = listDv.getUint32(base + 264, true);
    const archivePart = listDv.getUint32(base + 268, true);
    const flags = listDv.getUint32(base + 272, true);
    const crc = listDv.getUint32(base + 276, true);

    const compressionMethod = flags & 0x0f;
    if (!name || nameEnd === maxNameEnd || entries.has(name.toLowerCase())) {
      throw new Error('Invalid or duplicate LSPK file name.');
    }
    if (archivePart || compressionMethod > 2) {
      throw new Error('Unsupported archive part or compression method.');
    }
    if (offset + sizeOnDisk > fileListOffset ||
        (!compressionMethod && uncompressedSize !== 0 && uncompressedSize !== sizeOnDisk)) {
      throw new Error('Invalid LSPK file bounds or size.');
    }
    entries.set(name.toLowerCase(), {
      name,
      offset,
      sizeOnDisk,
      uncompressedSize,
      archivePart,
      compressionMethod,
      crc,
    });
  }

  let end = 0;
  for (const entry of [...entries.values()].sort((a, b) => a.offset - b.offset)) {
    if (!entry.sizeOnDisk) continue;
    if (entry.offset < end) throw new Error('Overlapping LSPK files.');
    end = entry.offset + entry.sizeOnDisk;
  }
  return {
    version,
    entries,
    listFiles() {
      return Array.from(entries.values(), (entry) => entry.name);
    },
    async extractFile(name: string): Promise<Uint8Array> {
      const entry = entries.get(name.toLowerCase());
      if (!entry) {
        throw new Error(`Missing "${name}" inside save archive.`);
      }
      budget.reserve(entry.compressionMethod ? entry.uncompressedSize : entry.sizeOnDisk);
      const slice = bytes.subarray(entry.offset, entry.offset + entry.sizeOnDisk);
      if (entry.crc && crc32(slice) !== entry.crc) throw new Error('Invalid LSPK file checksum.');
      switch (entry.compressionMethod) {
        case 0:
          return slice;
        case 1:
          return zlibDecompress(slice, entry.uncompressedSize);
        case 2:
          return lz4Decompress(slice, entry.uncompressedSize);
        default:
          throw new Error(
            `Unsupported compression method ${entry.compressionMethod} for "${name}".`,
          );
      }
    },
  };
}
