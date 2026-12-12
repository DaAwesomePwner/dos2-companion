import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_ENTRIES } from '../../data';
import { createInitialState, getActiveProfile, type SaveResult } from '../../state/profileStore';
import { createSyncSession } from '../sync/session';
import { pickSaveFile } from '../sync/pickFile';
import * as folders from '../folderSync';
import { parseDos2SaveFile } from '../parseSave';
import { makeSyntheticSave } from './mappingFixtures';

vi.mock('../parseSave', () => ({ parseDos2SaveFile: vi.fn() }));
vi.mock('../sync/pickFile', () => ({ pickSaveFile: vi.fn() }));
vi.mock('../folderSync', () => ({
  pickSaveFolder: vi.fn(), loadLinkedFolderHandle: vi.fn(), rememberFolder: vi.fn(),
  findLatestSaveInFolder: vi.fn(), supportsSaveFolderSync: () => true,
}));

const file = { name: 'Save.lsv' } as File;
const drop = { kind: 'drop', file } as const;
const folder = { name: 'Story' } as folders.DirectoryHandleLike;
const parse = vi.mocked(parseDos2SaveFile);
const scan = vi.mocked(folders.findLatestSaveInFolder);

function pending<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function setup() {
  const state = createInitialState();
  const activeProfile = getActiveProfile(state);
  const save = vi.fn<() => SaveResult>(() => ({ ok: true, state }));
  const session = createSyncSession({ activeProfile, allEntries: ALL_ENTRIES, onApplySync: save });
  const close = session.mount();
  return { ...session, close, save, activeProfile };
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(folders.loadLinkedFolderHandle).mockResolvedValue(folder);
  vi.mocked(folders.pickSaveFolder).mockResolvedValue(folder);
  parse.mockResolvedValue(makeSyntheticSave());
  scan.mockResolvedValue({ file, relativePath: 'Story/Save.lsv' });
});

describe('local save session', () => {
  it('aborts before a picker resolves and ignores stale errors and finally', async () => {
    const session = setup();
    const old = pending<ReturnType<typeof makeSyntheticSave>>();
    parse.mockReturnValueOnce(old.promise);
    const inFlight = session.request(drop);
    const picker = pending<File | null>();
    vi.mocked(pickSaveFile).mockReturnValueOnce(picker.promise);
    const next = session.request({ kind: 'file' });
    expect(parse.mock.calls[0][1]?.signal?.aborted).toBe(true);
    old.reject(Error('old failure'));
    await inFlight;
    expect(session.getSnapshot().busy).toBeTruthy();
    expect(session.getSnapshot().error).toBeUndefined();
    await session.request(drop);
    const preview = session.getSnapshot().preview;
    picker.resolve(file);
    await next;
    expect(parse).toHaveBeenCalledTimes(2);
    expect(session.getSnapshot().preview).toBe(preview);
  });

  it('clears a preview on pick, cancellation, invalid drop and failed rescan', async () => {
    const session = setup();
    await session.request(drop);
    const stale = session.getSnapshot().preview!;
    vi.mocked(pickSaveFile).mockResolvedValueOnce(null);
    const picker = session.request({ kind: 'file' });
    session.apply(stale);
    await picker;
    expect(session.getSnapshot().preview).toBeUndefined();
    await session.request(drop);
    await session.request({ kind: 'drop', file: { name: 'bad.zip' } as File });
    expect(session.getSnapshot().error).toMatch(/lsv/);
    expect(session.getSnapshot().preview).toBeUndefined();
    await session.request(drop);
    scan.mockRejectedValueOnce(Error('permission'));
    await session.request({ kind: 'rescan' });
    expect(session.getSnapshot().preview).toBeUndefined();
    expect(session.getSnapshot().error).toBe('permission');
    expect(session.save).not.toHaveBeenCalled();
  });

  it('ignores a late folder picker and restore after unlink, and aborts rescans', async () => {
    const restore = pending<typeof folder>();
    vi.mocked(folders.loadLinkedFolderHandle).mockReturnValueOnce(restore.promise);
    const session = setup();
    const picker = pending<typeof folder>();
    vi.mocked(folders.pickSaveFolder).mockReturnValueOnce(picker.promise);
    const old = session.request({ kind: 'folder' });
    await session.request({ kind: 'folder' });
    expect(session.getSnapshot().preview?.source).toBe('Story/Save.lsv');
    const latest = pending<null>();
    scan.mockReturnValueOnce(latest.promise);
    const rescan = session.request({ kind: 'rescan' });
    expect(session.getSnapshot().preview).toBeUndefined();
    session.unlink();
    expect(scan.mock.calls[1][1].aborted).toBe(true);
    latest.resolve(null);
    picker.resolve(folder);
    restore.resolve(folder);
    await Promise.all([old, rescan]);
    expect(session.getSnapshot().folder).toBeNull();
    expect(session.getSnapshot().error).toBeUndefined();
    expect(folders.rememberFolder).toHaveBeenCalledTimes(2);
    expect(folders.rememberFolder).toHaveBeenLastCalledWith(null);
    expect(parse).toHaveBeenCalledTimes(1);
  });

  it('keeps manual import available if folder storage fails', async () => {
    vi.mocked(folders.loadLinkedFolderHandle).mockRejectedValueOnce(Error('blocked'));
    const session = setup();
    await session.request(drop);
    expect(session.getSnapshot().folderWarning).toMatch(/storage unavailable/);
    expect(session.getSnapshot().preview).toBeDefined();
  });

  it('disposes a profile revision before late parse or step results can take effect', async () => {
    const session = setup();
    await session.request(drop);
    const preview = session.getSnapshot().preview!;
    expect(preview.plan.expectedProfile).toBe(session.activeProfile);
    const steps = session.request('steps', preview);
    session.apply(preview);
    const late = pending<ReturnType<typeof makeSyntheticSave>>();
    parse.mockReturnValueOnce(late.promise);
    const reading = session.request(drop);
    session.close();
    expect(parse.mock.calls[1][1]?.signal?.aborted).toBe(true);
    late.resolve(makeSyntheticSave());
    await Promise.all([steps, reading]);
    session.apply(preview);
    expect(session.save).not.toHaveBeenCalled();
    expect(session.getSnapshot()).toEqual({});
  });

  it('rejects stale selections, surfaces failures, then consumes successful selections once', async () => {
    const session = setup();
    await session.request(drop);
    const old = session.getSnapshot().preview!;
    session.choose(old, { group: 'settings', id: 'currentAct' });
    session.apply(old);
    expect(session.save).not.toHaveBeenCalled();
    const current = session.getSnapshot().preview!;
    session.save.mockReturnValueOnce({ ok: false, error: 'quota exceeded' });
    expect(session.apply(current)).toBeUndefined();
    expect(session.getSnapshot()).toMatchObject({ preview: current, error: 'quota exceeded' });
    session.save.mockReturnValueOnce({ ok: true, state: createInitialState(), warning: 'backup failed' });
    expect(session.apply(current)?.warning).toBe('backup failed');
    session.apply(current);
    expect(session.save).toHaveBeenCalledTimes(2);
    expect(session.getSnapshot().preview).toBeUndefined();
  });
});
