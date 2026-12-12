import { parseDos2SaveBuffer, type ParsedDos2Save } from './extractSaveData';
import { checkSize, MAX_SAVE_BYTES } from './parser/limits';
import type { SaveWorkerRequest, SaveWorkerResponse } from './saveWorker';

let nextRequestId = 1;

export interface ParseSaveOptions {
  signal?: AbortSignal;
  /** Includes reading the file. Defaults to 30 seconds. */
  timeoutMs?: number;
}

/** Dedicated local worker per import. Without Worker, cancellation can
 * discard a late result but cannot preempt synchronous decoding. */
export async function parseDos2SaveFile(
  file: File,
  { signal, timeoutMs = 30_000 }: ParseSaveOptions = {},
): Promise<ParsedDos2Save> {
  signal?.throwIfAborted();
  checkSize(file.size, MAX_SAVE_BYTES);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > 0x7fffffff) {
    throw new Error('Invalid save parser timeout.');
  }

  let worker: Worker | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let finished = false;
  let abort: (() => void) | undefined;
  try {
    return await new Promise<ParsedDos2Save>((resolve, reject) => {
      abort = () => reject(signal?.reason ?? new DOMException('Save import aborted.', 'AbortError'));
      signal?.addEventListener('abort', abort, { once: true });
      timeout = setTimeout(() => {
        reject(new DOMException('Save parser timed out.', 'TimeoutError'));
      }, timeoutMs);

      async function run() {
        const buffer = await file.arrayBuffer();
        if (finished || signal?.aborted) return;
        checkSize(buffer.byteLength, MAX_SAVE_BYTES);
        if (typeof Worker === 'undefined') {
          resolve(await parseDos2SaveBuffer(buffer, file.name));
          return;
        }
        worker = new Worker(new URL('./saveWorker.ts', import.meta.url), { type: 'module' });
        const id = nextRequestId++;
        worker.onmessage = (event: MessageEvent<SaveWorkerResponse>) => {
          const response = event.data;
          if (response?.id !== id) return;
          if (response.ok) resolve(response.data);
          else reject(new Error(response.error));
        };
        worker.onerror = (err) => reject(new Error(err.message || 'Save parser worker crashed.'));
        worker.onmessageerror = () => reject(new Error('Unreadable save parser response.'));
        const request: SaveWorkerRequest = { id, fileName: file.name, buffer };
        worker.postMessage(request, [buffer]);
      }
      run().catch(reject);
    });
  } finally {
    finished = true;
    clearTimeout(timeout);
    if (abort) signal?.removeEventListener('abort', abort);
    if (worker) {
      worker.onmessage = worker.onmessageerror = worker.onerror = null;
      worker.terminate();
    }
  }
}
