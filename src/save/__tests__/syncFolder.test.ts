import { afterEach, expect, it, vi } from 'vitest';
import {
  findLatestSaveInFolder, pickSaveFolder, supportsSaveFolderSync,
  type DirectoryHandleLike, type FileSystemHandleLike,
} from '../folderSync';

function dir(name: string, ...items: FileSystemHandleLike[]): DirectoryHandleLike {
  return { kind: 'directory', name, async *values() { yield* items; } };
}
function file(name: string, lastModified: number) {
  return { kind: 'file' as const, name, getFile: vi.fn(async () => ({ name, lastModified } as File)) };
}

afterEach(() => vi.unstubAllGlobals());

it('only requests read access to the folder and handles unsupported browsers', async () => {
  vi.stubGlobal('window', {});
  expect(supportsSaveFolderSync()).toBe(false);
  const showDirectoryPicker = vi.fn().mockResolvedValue(dir('Story'));
  vi.stubGlobal('window', { showDirectoryPicker });
  await pickSaveFolder();
  expect(showDirectoryPicker).toHaveBeenCalledWith(expect.objectContaining({ mode: 'read' }));
});

it('scans bounded save directories for the newest .lsv only', async () => {
  const ignored = file('Screenshot.png', 500);
  const deep = file('Deep.lsv', 999);
  const story = dir('Story', file('A.lsv', 123), ignored,
    dir('B', file('B.LSV', 456), dir('C', dir('D', deep))));
  story.queryPermission = vi.fn(async () => 'prompt' as const);
  story.requestPermission = vi.fn(async () => 'granted' as const);
  const latest = await findLatestSaveInFolder(story, new AbortController().signal);
  expect(latest?.relativePath).toBe('Story/B/B.LSV');
  expect(story.requestPermission).toHaveBeenCalledWith({ mode: 'read' });
  expect(ignored.getFile).not.toHaveBeenCalled();
  expect(deep.getFile).not.toHaveBeenCalled();
});

it('stops before reading on denied permission or cancellation', async () => {
  const save = file('A.lsv', 0);
  const folder = dir('Story', save);
  const request = new AbortController();
  folder.queryPermission = async () => 'denied';
  await expect(findLatestSaveInFolder(folder, request.signal)).rejects.toThrow(/permission/);
  folder.queryPermission = async () => { request.abort(); return 'prompt'; };
  folder.requestPermission = vi.fn();
  await expect(findLatestSaveInFolder(folder, request.signal)).rejects.toMatchObject({ name: 'AbortError' });
  expect(folder.requestPermission).not.toHaveBeenCalled();
  expect(save.getFile).not.toHaveBeenCalled();
});
