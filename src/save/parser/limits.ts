const MiB = 1024 * 1024;
export const MAX_SAVE_BYTES = 128 * MiB;
export const MAX_SECTION_BYTES = 192 * MiB;

export function checkSize(bytes: number, limit = MAX_SECTION_BYTES): void {
  if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > limit) {
    throw new Error('Save exceeds the supported size limit.');
  }
}

// One budget per import, including the archive directory, extracted files and
// their inner LSF sections. Reserve before allocating any decoded buffers.
export class DecodeBudget {
  private remaining = 384 * MiB;

  reserve(bytes: number): void {
    checkSize(bytes, Math.min(this.remaining, MAX_SECTION_BYTES));
    this.remaining -= bytes;
  }
}
