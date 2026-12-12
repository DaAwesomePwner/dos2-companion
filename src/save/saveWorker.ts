import { parseDos2SaveBuffer, type ParsedDos2Save } from './extractSaveData';

export interface SaveWorkerRequest {
  id: number;
  fileName: string;
  buffer: ArrayBuffer;
}

export type SaveWorkerResponse =
  | { id: number; ok: true; data: ParsedDos2Save }
  | { id: number; ok: false; error: string };

self.onmessage = async (event: MessageEvent<SaveWorkerRequest>) => {
  const { id, fileName, buffer } = event.data;
  try {
    const data = await parseDos2SaveBuffer(buffer, fileName);
    const response: SaveWorkerResponse = { id, ok: true, data };
    self.postMessage(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse DOS2 save file.';
    const response: SaveWorkerResponse = { id, ok: false, error: message };
    self.postMessage(response);
  }
};
