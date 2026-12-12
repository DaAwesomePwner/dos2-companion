import assert from 'node:assert/strict';
import { constants, open } from 'node:fs/promises';

// Read no more than the checked size even if the game is still writing.
async function readSave(path, limit) {
  const file = await open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const initial = await file.stat();
    const { size, mtimeMs } = initial;
    assert(initial.isFile() && size > 0 && size <= limit);
    const bytes = new Uint8Array(size);
    let pos = 0;
    while (pos < size) {
      const { bytesRead } = await file.read(bytes, pos, size - pos, pos);
      assert(bytesRead > 0);
      pos += bytesRead;
    }
    const after = await file.stat();
    assert(after.size === size && after.mtimeMs === mtimeMs);
    return bytes.buffer;
  } finally {
    await file.close();
  }
}

let failure = 'Supply one local .lsv file.';
try {
  const args = process.argv.slice(2);
  assert(args.length === 1 && /\.lsv$/i.test(args[0]));

  failure = 'Could not load the local checker. Check Node and installed dependencies.';
  const { runnerImport } = await import('vite');
  const { module: { campaignCatalog } } = await runnerImport('./build/catalog.ts', { logLevel: 'silent' });
  const { module: { memoryProfiles, reviewSave, MAX_SAVE_BYTES, exportGrimoireStateJson } } =
    await runnerImport('./src/save/__tests__/localSave.ts', { plugins: [campaignCatalog()], logLevel: 'silent' });

  failure = 'Check file access, size and whether the file is still changing.';
  const bytes = await readSave(args[0], MAX_SAVE_BYTES);
  failure = 'Could not parse or preview this save.';
  const { store, reload } = memoryProfiles();
  const before = store.getSnapshot().state;
  const { session, preview, close } = await reviewSave(store, bytes);
  const selection = preview();
  failure = 'The in-memory profile check failed.';
  assert(session.apply(selection)?.ok);
  close();
  const saved = reload();
  const { state, canUndo } = saved.getSnapshot();
  assert(canUndo);
  assert.deepEqual(state, store.getSnapshot().state);
  const copy = memoryProfiles();
  assert(copy.store.importJson(copy.store.getSnapshot().state, exportGrimoireStateJson(state)).ok);
  assert.deepEqual(copy.reload().getSnapshot().state, state);
  assert(saved.undoSaveSync(state).ok);
  assert.deepEqual(reload().getSnapshot().state, before);
  console.log('Save check passed. Preview, Apply, reload, JSON restore and undo succeeded in memory.');
} catch {
  // Exceptions may contain paths, assertions with entire profiles or raw parser data.
  console.error(failure);
  process.exitCode = 1;
}
