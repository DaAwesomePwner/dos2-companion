import { describe, expect, it } from 'vitest';
import {
  formatHashRoute,
  getPageNavItems,
  getRouteDocumentTitle,
  parseHashRoute,
  type HashRoute,
} from '../hashRoute';

const GRIMOIRE: HashRoute = { page: 'grimoire' };
const WALKTHROUGH: HashRoute = { page: 'tactician', section: 'walkthrough' };
const BUILDS: HashRoute = { page: 'tactician', section: 'builds' };

describe('parseHashRoute', () => {
  it.each(['', '#', '#/', '/', '#//', '#/   '])('treats %j as the Grimoire', (hash) => {
    expect(parseHashRoute(hash)).toEqual(GRIMOIRE);
  });

  it.each(['#/unknown', '#/grimoire/whatever', '#/tacticianx', '#/act1', '#/?tactician'])(
    'falls back to the Grimoire for unknown path %j',
    (hash) => {
      expect(parseHashRoute(hash)).toEqual(GRIMOIRE);
    },
  );

  it.each([
    '#/tactician',
    '#/tactician/',
    '#tactician',
    'tactician',
    '#/Tactician',
    '#/TACTICIAN/',
    '#/tactician/walkthrough',
    '#/tactician?act=act2',
    '#//tactician//',
    '#/tactician/unknown-section',
  ])('parses %j as the Tactician walkthrough', (hash) => {
    expect(parseHashRoute(hash)).toEqual(WALKTHROUGH);
  });

  it.each([
    '#/tactician/builds',
    '#/tactician/builds/',
    '#/Tactician/Builds',
    '#/tactician/builds?filter=tank',
    '#/tactician/builds#party',
    'tactician/builds',
  ])('parses %j as the Tactician builds section', (hash) => {
    expect(parseHashRoute(hash)).toEqual(BUILDS);
  });
});

describe('formatHashRoute', () => {
  it('produces canonical hashes', () => {
    expect(formatHashRoute(GRIMOIRE)).toBe('#/');
    expect(formatHashRoute(WALKTHROUGH)).toBe('#/tactician');
    expect(formatHashRoute(BUILDS)).toBe('#/tactician/builds');
  });

  it.each([GRIMOIRE, WALKTHROUGH, BUILDS])('round-trips %j', (route) => {
    expect(parseHashRoute(formatHashRoute(route))).toEqual(route);
  });
});

describe('route → page mapping', () => {
  it('titles each page distinctly, keeping the original Grimoire title', () => {
    expect(getRouteDocumentTitle(GRIMOIRE)).toBe(
      'Rivellon Completionist Grimoire — DOS2: Definitive Edition',
    );
    expect(getRouteDocumentTitle(WALKTHROUGH)).toBe('Tactician Guide · Rivellon Grimoire');
    expect(getRouteDocumentTitle(BUILDS)).toContain('Tactician Guide · Rivellon Grimoire');
  });

  it('marks exactly the active page as current in the page switcher', () => {
    const forHash = (hash: string) =>
      getPageNavItems(parseHashRoute(hash)).map(({ page, href, current }) => ({
        page,
        href,
        current,
      }));

    expect(forHash('')).toEqual([
      { page: 'grimoire', href: '#/', current: true },
      { page: 'tactician', href: '#/tactician', current: false },
    ]);
    for (const hash of ['#/tactician', '#/tactician/builds']) {
      expect(forHash(hash)).toEqual([
        { page: 'grimoire', href: '#/', current: false },
        { page: 'tactician', href: '#/tactician', current: true },
      ]);
    }
  });

  it('labels the pages for navigation', () => {
    expect(getPageNavItems(GRIMOIRE).map((item) => item.label)).toEqual([
      'Completionist Grimoire',
      'Tactician Guide',
    ]);
  });
});
