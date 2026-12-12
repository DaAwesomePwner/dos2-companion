// Node-only integration tests, as in actMapIntegrity.test.ts. No @types/node dependency.
// @ts-ignore -- Node built-in
import { spawnSync } from 'node:child_process';
// @ts-ignore -- Node built-in
import { mkdtempSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
// @ts-ignore -- Node built-in
import { tmpdir } from 'node:os';
// @ts-ignore -- Node built-in
import { join } from 'node:path';
// @ts-ignore -- Node built-in
import { execPath } from 'node:process';
import { expect, it } from 'vitest';
import { MAX_SAVE_BYTES } from '../parser/limits';
import { buildSave } from './fixtures/save';

function check(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(execPath, ['scripts/check-save.mjs', ...args], {
    encoding: 'utf8', timeout: 15_000,
  });
  return { status, stdout, stderr };
}

it('requires one explicit file and never echoes an argument', () => {
  const mistake = { status: 1, stdout: '', stderr: 'Supply one local .lsv file.\n' };
  expect(check()).toEqual(mistake);
  expect(check('Private.json')).toEqual(mistake);
  expect(check('Private.lsv', 'Other.lsv')).toEqual(mistake);
});

it('checks synthetic files offline and keeps paths and contents out of all reports', () => {
  const dir = mkdtempSync(join(tmpdir(), 'synthetic-save-'));
  const path = join(dir, 'Private name.LSV');
  try {
    writeFileSync(path, new Uint8Array(buildSave()));
    expect(check(path)).toEqual({
      status: 0, stderr: '',
      stdout: 'Save check passed. Preview, Apply, reload, JSON restore and undo succeeded in memory.\n',
    });
    writeFileSync(path, 'Private contents');
    expect(check(path)).toEqual({ status: 1, stdout: '', stderr: 'Could not parse or preview this save.\n' });
    truncateSync(path, MAX_SAVE_BYTES + 1);
    expect(check(path)).toEqual({
      status: 1, stdout: '', stderr: 'Check file access, size and whether the file is still changing.\n',
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
