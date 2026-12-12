import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../../App';
import { CATALOG } from '../../data/catalog';
import { loadAct } from '../../data/actLoader';
import { ACT_METADATA } from '../../data/meta';
import { createInitialState, STORAGE_KEY } from '../../state/profileStore';
import * as content from '../../state/useActContent';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('shows all four progress totals during loading and keeps the ribbon available on error', () => {
  const state = createInitialState();
  state.profiles[0].currentAct = 'act3';
  for (const act of ACT_METADATA) {
    const entry = CATALOG.find((item) => item.act === act.id)!;
    state.profiles[0].entries[entry.id] = 'done';
  }
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => key === STORAGE_KEY ? JSON.stringify(state) : null,
  });
  const request = vi.spyOn(content, 'useActContent');
  const loading = renderToStaticMarkup(<App />);
  expect(request).toHaveBeenCalledWith('act3');
  expect(loading).toContain('Loading act entries');
  for (const act of ACT_METADATA) {
    expect(loading).toContain(`1/${CATALOG.filter((entry) => entry.act === act.id).length} (`);
  }
  request.mockReturnValue('failed');
  const failed = renderToStaticMarkup(<App />);
  expect(failed).toContain('Could not load this act');
  expect(failed).toContain('Reload Page');
  expect(failed).toContain('aria-label="Game Acts"');
  expect(failed).not.toContain('No Entries Match');
});

it('renders only the selected act’s cards while counting all campaign achievements', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null });
  const act = await loadAct('act1');
  vi.spyOn(content, 'useActContent').mockReturnValue(act);
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('0 / 97');
  expect(html).toContain('Try This Next');
  expect(html.match(/id="entry-[^"]+"/g)).toHaveLength(act.entries.length);
  expect(html).not.toContain('id="entry-q-a2-');
  expect(html).not.toContain(act.entries[0].hint);
});
