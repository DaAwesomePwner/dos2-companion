import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseDos2SaveFile } from '../parseSave';
import { MAX_SAVE_BYTES } from '../parser/limits';
import type { SaveWorkerRequest } from '../saveWorker';
import { buildSave } from './fixtures/save';

class MockWorker {
  static instances: MockWorker[] = [];
  constructor() { MockWorker.instances.push(this); }
  terminate = vi.fn();
  postMessage = vi.fn((_request: SaveWorkerRequest, _transfer: Transferable[]) => {});
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: ((event: { message: string }) => void) | null = null;
  onmessageerror: (() => void) | null = null;
}

function makeFile() {
  const buffer = buildSave();
  return { name: 'synthetic.lsv', size: buffer.byteLength, arrayBuffer: vi.fn(async () => buffer) };
}

describe('save parser worker lifetime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MockWorker.instances = [];
    vi.stubGlobal('Worker', MockWorker);
  });
  afterEach(() => {
    const timers = vi.getTimerCount();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    expect(timers).toBe(0);
    for (const worker of MockWorker.instances) {
      expect(worker.terminate).toHaveBeenCalledOnce();
      expect(worker.onmessage).toBeNull();
      expect(worker.onmessageerror).toBeNull();
      expect(worker.onerror).toBeNull();
    }
    vi.restoreAllMocks();
  });

  it('transfers the buffer and ignores unrelated responses', async () => {
    const file = makeFile();
    const { signal } = new AbortController();
    const remove = vi.spyOn(signal, 'removeEventListener');
    const result = parseDos2SaveFile(file as unknown as File, { signal });
    await Promise.resolve();
    const worker = MockWorker.instances[0];
    const [[request, transfer]] = worker.postMessage.mock.calls;
    expect(request.fileName).toBe(file.name);
    expect(transfer).toEqual([request.buffer]);
    worker.onmessage!({ data: { id: -1, ok: false, error: 'wrong' } });
    worker.onmessage!({ data: { id: request.id, ok: true, data: { fileName: 'success' } } });
    await expect(result).resolves.toEqual({ fileName: 'success' });
    expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
  });

  it.each(['parse', 'crash', 'message', 'abort', 'timeout'])('cleans up after %s', async (reason) => {
    const controller = new AbortController();
    const result = parseDos2SaveFile(makeFile() as unknown as File, { signal: controller.signal, timeoutMs: 10 });
    await Promise.resolve();
    const worker = MockWorker.instances[0];
    const { id } = worker.postMessage.mock.calls[0][0];
    if (reason === 'parse') worker.onmessage!({ data: { id, ok: false, error: 'parse failed' } });
    if (reason === 'crash') worker.onerror!({ message: 'crashed' });
    if (reason === 'message') worker.onmessageerror!();
    if (reason === 'abort') controller.abort();
    if (reason === 'timeout') vi.advanceTimersByTime(10);
    await expect(result).rejects.toThrow(/parse|crash|response|abort|timed out/i);
  });

  it('terminates even when postMessage throws', async () => {
    vi.stubGlobal('Worker', class extends MockWorker {
      constructor() {
        super();
        this.postMessage.mockImplementation(() => { throw new Error('cannot transfer'); });
      }
    });
    await expect(parseDos2SaveFile(makeFile() as unknown as File)).rejects.toThrow(/transfer/);
  });

  it('releases listeners after file read or worker construction errors', async () => {
    const { signal } = new AbortController();
    const remove = vi.spyOn(signal, 'removeEventListener');
    const file = makeFile();
    file.arrayBuffer.mockRejectedValueOnce(new Error('read failed'));
    vi.stubGlobal('Worker', class { constructor() { throw new Error('worker blocked'); } });
    await expect(parseDos2SaveFile(file as unknown as File, { signal })).rejects.toThrow(/read failed/);
    await expect(parseDos2SaveFile(file as unknown as File, { signal })).rejects.toThrow(/blocked/);
    expect(remove).toHaveBeenCalledTimes(2);
  });

  it('rejects pre-aborted or oversized inputs before reading', async () => {
    const file = makeFile();
    const controller = new AbortController();
    controller.abort();
    await expect(parseDos2SaveFile(file as unknown as File, controller)).rejects.toMatchObject({ name: 'AbortError' });
    file.size = MAX_SAVE_BYTES + 1;
    await expect(parseDos2SaveFile(file as unknown as File)).rejects.toThrow(/limit/);
    expect(file.arrayBuffer).not.toHaveBeenCalled();
  });

  it.each(['abort', 'timeout'])('does not start a worker after %s during the read', async (reason) => {
    const file = makeFile();
    let finish!: (buffer: ArrayBuffer) => void;
    file.arrayBuffer.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const controller = new AbortController();
    const result = parseDos2SaveFile(file as unknown as File, { signal: controller.signal, timeoutMs: 1 });
    if (reason === 'abort') controller.abort();
    else vi.advanceTimersByTime(1);
    await expect(result).rejects.toMatchObject({ name: reason === 'abort' ? 'AbortError' : 'TimeoutError' });
    finish(buildSave());
    await Promise.resolve();
    expect(MockWorker.instances).toHaveLength(0);
  });

  it('parses locally when Worker is unavailable', async () => {
    vi.stubGlobal('Worker', undefined);
    const file = new File([buildSave()], 'local.lsv');
    await expect(parseDos2SaveFile(file)).resolves.toMatchObject({ fileName: 'local.lsv', partyLevel: 15 });
  });
});
