// One input per request so a late change/cancel can never finish a newer picker.
export function pickSaveFile(signal: AbortSignal): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.lsv';
    const cancel = () => resolve(null);
    signal.addEventListener('abort', cancel, { once: true });
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = cancel;
    input.click();
  });
}
