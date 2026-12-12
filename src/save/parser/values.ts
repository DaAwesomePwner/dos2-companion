import type { LsfValue } from '../lsf';
import { view } from './sections';

// Fixed widths by Larian AttributeType. Unsupported compound values are
// opaque to extraction, but still must fit within their declared span.
const widths = [0, 1, 2, 2, 4, 4, 4, 8, 8, 12, 16, 8, 12, 16, 16, 36, 48, 48, 64, 1];
widths[24] = widths[26] = widths[32] = 8;
widths[27] = 1;
widths[31] = 16;

export function valueReader(bytes: Uint8Array) {
  const dv = view(bytes);
  const td = new TextDecoder('utf-8', { fatal: true });

  function string(start: number, end: number) {
    while (end > start && bytes[end - 1] === 0) end--;
    const value = td.decode(bytes.subarray(start, end));
    if (value.includes('\0')) throw new Error('Invalid LSF string.');
    return value;
  }

  // DOS2 strings include their terminator. Translated strings encode the
  // display text and localization handle as two length-prefixed strings.
  function checkString(start: number, end: number) {
    if (end <= start || bytes[end - 1] !== 0) throw new Error('Invalid LSF string terminator.');
  }

  function checkTranslation(start: number, end: number, formatted: boolean) {
    let pos = start;
    function word() {
      if (pos + 4 > end) throw new Error('Truncated LSF translated string.');
      pos += 4;
      return dv.getUint32(pos - 4, true);
    }
    function field() {
      const size = word();
      if (pos + size > end) throw new Error('Invalid LSF translated string length.');
      checkString(pos, pos + size);
      pos += size;
    }
    function translation(depth: number) {
      if (depth > 32) throw new Error('LSF translation nesting too deep.');
      field();
      field();
      if (formatted) {
        const count = word();
        if (count > 4096) throw new Error('Too many LSF translation arguments.');
        for (let i = 0; i < count; i++) {
          field();
          translation(depth + 1);
          field();
        }
      }
    }
    translation(0);
    if (pos !== end) throw new Error('Trailing LSF translation data.');
  }

  function validate(type: number, off: number, len: number) {
    if (type > 33 || off + len > bytes.length ||
        (widths[type] !== undefined && widths[type] !== len) ||
        (type === 19 && bytes[off] > 1)) {
      throw new Error('Invalid LSF attribute type, length or value.');
    }
    if ((type >= 20 && type <= 23) || type === 29 || type === 30) checkString(off, off + len);
    if (type === 28 || type === 33) checkTranslation(off, off + len, type === 33);
  }

  function read(type: number, off: number, len: number): LsfValue | undefined {
    switch (type) {
      case 1: return bytes[off];
      case 2: return dv.getInt16(off, true);
      case 3: return dv.getUint16(off, true);
      case 4: return dv.getInt32(off, true);
      case 5: return dv.getUint32(off, true);
      case 6: return dv.getFloat32(off, true);
      case 7: return dv.getFloat64(off, true);
      case 19: return bytes[off] !== 0;
      case 20: case 21: case 22: case 23: case 29: case 30:
        return string(off, off + len);
      case 24: return dv.getBigUint64(off, true).toString();
      case 25: // Only expose scratch buffers shaped like engine handles.
        return len === 8 ? dv.getBigUint64(off, true).toString() : undefined;
      case 26: case 32: return dv.getBigInt64(off, true).toString();
      case 27: return dv.getInt8(off);
      case 28: {
        const end = off + 4 + dv.getUint32(off, true);
        return string(off + 4, end) || string(end + 4, off + len);
      }
      default: return undefined;
    }
  }
  return { validate, read };
}
