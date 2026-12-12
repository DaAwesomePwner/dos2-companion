import { describe, expect, it } from 'vitest';
import { lz4Decompress } from '../decompress';
import { parseLspkArchive } from '../lspk';
import {
  experienceToLevel,
  levelNameToAct,
} from '../extractSaveData';

describe('LZ4 & LSPK low-level helpers', () => {
  it('decompresses a raw LZ4 literal + overlapping match block', () => {
    // 4 literals "ABCD" (token 0x42 => lit=4, match=2+4=6), offset=4 => "ABCDABCDAB" (10 bytes)
    const block = new Uint8Array([0x42, 65, 66, 67, 68, 4, 0]);
    const out = lz4Decompress(block, 10);
    expect(new TextDecoder().decode(out)).toBe('ABCDABCDAB');
  });

  it('rejects invalid files and BG3 LSPK v15+ headers with clear errors', () => {
    expect(() => parseLspkArchive(new ArrayBuffer(12))).toThrow(/too small/i);

    const bg3 = new Uint8Array(64);
    bg3.set([0x4c, 0x53, 0x50, 0x4b], 0); // LSPK at header (v15+)
    expect(() => parseLspkArchive(bg3.buffer)).toThrow(/Baldur/i);

    const garbage = new Uint8Array(64);
    expect(() => parseLspkArchive(garbage.buffer)).toThrow(/missing LSPK/i);
  });
});

describe('experienceToLevel & levelNameToAct', () => {
  it('computes exact DOS2:DE levels and progress percentages', () => {
    expect(experienceToLevel(0)).toEqual({ level: 1, xpPercentToNext: 0 });
    expect(experienceToLevel(2_000)).toEqual({ level: 2, xpPercentToNext: 0 });
    expect(experienceToLevel(1_834_000)).toEqual({ level: 15, xpPercentToNext: 0 });
    expect(experienceToLevel(2_236_300)).toEqual({ level: 15, xpPercentToNext: 56 });
    expect(experienceToLevel(2_556_000)).toEqual({ level: 16, xpPercentToNext: 0 });
    expect(experienceToLevel(18_541_000)).toEqual({ level: 22, xpPercentToNext: 100 });
  });

  it('maps level names including Lady Vengeance transitions to the right Act', () => {
    expect(levelNameToAct('FJ_FortJoy_Main', ['act1'])).toBe('act1');
    expect(levelNameToAct('RC_Main', ['act1', 'act2'])).toBe('act2');
    expect(levelNameToAct('CoS_Main', ['act1', 'act2', 'act3'])).toBe('act3');
    expect(levelNameToAct('Arx_Main', ['act1', 'act2', 'act3', 'act4'])).toBe('act4');
    expect(levelNameToAct('LV_HoE_Main', ['act1', 'act2'])).toBe('act2');
  });
});
