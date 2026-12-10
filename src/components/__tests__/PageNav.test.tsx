import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseHashRoute } from '../../state/hashRoute';
import { PageNav } from '../PageNav';

/** Each rendered link as { href, current, label }, in document order. */
function renderLinks(hash: string) {
  const html = renderToStaticMarkup(<PageNav route={parseHashRoute(hash)} />);
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, body]) => ({
    href: /href="([^"]*)"/.exec(attrs)?.[1],
    current: /aria-current="page"/.test(attrs),
    label: body.replace(/<[^>]+>/g, '').trim(),
  }));
}

describe('PageNav', () => {
  it('renders a labelled nav landmark of real links', () => {
    const html = renderToStaticMarkup(<PageNav route={parseHashRoute('#/')} />);
    expect(html).toMatch(/^<nav class="page-nav" aria-label="Guide pages">/);
    expect(renderLinks('#/').map(({ href, label }) => ({ href, label }))).toEqual([
      { href: '#/', label: 'Completionist Grimoire' },
      { href: '#/tactician', label: 'Tactician Guide' },
      { href: '#/map', label: 'Act Maps' },
    ]);
  });

  it.each(['', '#/', '#/unknown'])('marks the Grimoire as the current page at %j', (hash) => {
    expect(renderLinks(hash).map((link) => link.current)).toEqual([true, false, false]);
  });

  it.each(['#/tactician', '#/tactician/builds'])(
    'marks the Tactician Guide as the current page at %j',
    (hash) => {
      expect(renderLinks(hash).map((link) => link.current)).toEqual([false, true, false]);
    },
  );

  it.each(['#/map', '#/map/act1', '#/map/act4', '#/Map/unknown'])(
    'marks Act Maps as the current page at %j',
    (hash) => {
      expect(renderLinks(hash).map((link) => link.current)).toEqual([false, false, true]);
    },
  );

  it('renders an icon for every page link', () => {
    const html = renderToStaticMarkup(<PageNav route={parseHashRoute('#/map')} />);
    expect(html.match(/<svg\b/g)).toHaveLength(3);
    expect(html).toContain('href="#/map" aria-current="page"');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  });

  it('sets aria-current only on the active link', () => {
    const html = renderToStaticMarkup(<PageNav route={parseHashRoute('#/tactician/builds')} />);
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toContain('href="#/tactician" aria-current="page"');
  });
});
