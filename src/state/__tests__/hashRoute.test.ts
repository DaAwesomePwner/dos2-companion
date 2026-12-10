import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  formatHashRoute,
  getPageNavItems,
  getPageScrollAction,
  getRouteDocumentTitle,
  MAP_ROUTE,
  parseHashRoute,
  planHashNavigation,
  useHashRoute,
  type AppPage,
  type HashRoute,
} from '../hashRoute';

const GRIMOIRE: HashRoute = { page: 'grimoire' };
const WALKTHROUGH: HashRoute = { page: 'tactician', section: 'walkthrough' };
const BUILDS: HashRoute = { page: 'tactician', section: 'builds' };
const MAP: HashRoute = { page: 'map' };
const ACTS = ['act1', 'act2', 'act3', 'act4'] as const;
const act = (id: (typeof ACTS)[number]): HashRoute => ({ page: 'map', act: id });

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

describe('parseHashRoute (maps)', () => {
  it('exports MAP_ROUTE as the act picker route', () => {
    expect(MAP_ROUTE).toEqual(MAP);
  });

  it.each([
    '#/map',
    '#/map/',
    '#map',
    'map',
    '#/Map',
    '#/MAP/',
    '#/map?foo=bar',
    '#/map#frag',
    '#/map/unknown',
    '#/map/act5',
    '#/map/act',
    '#//map//',
  ])('parses %j as the Act Maps picker', (hash) => {
    expect(parseHashRoute(hash)).toEqual(MAP);
  });

  it.each(ACTS)('parses %s in several spellings', (id) => {
    for (const hash of [
      `#/map/${id}`,
      `#/map/${id}/`,
      `#/Map/${id.toUpperCase()}`,
      `map/${id}`,
      `#map/${id}`,
      `#/map/${id}?layer=quests`,
      `#/map/${id}#pin`,
      `#//map//${id}//`,
    ]) {
      expect(parseHashRoute(hash)).toEqual(act(id));
    }
  });

  it('requires the exact segment "map"', () => {
    expect(parseHashRoute('#/mapx')).toEqual(GRIMOIRE);
    expect(parseHashRoute('#/maps')).toEqual(GRIMOIRE);
    expect(parseHashRoute('#/map-act1')).toEqual(GRIMOIRE);
    expect(parseHashRoute('#/act1/map')).toEqual(GRIMOIRE);
  });
});

describe('formatHashRoute', () => {
  it('produces canonical hashes', () => {
    expect(formatHashRoute(GRIMOIRE)).toBe('#/');
    expect(formatHashRoute(WALKTHROUGH)).toBe('#/tactician');
    expect(formatHashRoute(BUILDS)).toBe('#/tactician/builds');
  });

  it('produces canonical map hashes', () => {
    expect(formatHashRoute(MAP)).toBe('#/map');
    for (const id of ACTS) expect(formatHashRoute(act(id))).toBe(`#/map/${id}`);
  });

  it.each([GRIMOIRE, WALKTHROUGH, BUILDS, MAP, ...ACTS.map(act)])('round-trips %j', (route) => {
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

  it('titles the map pages', () => {
    expect(getRouteDocumentTitle(MAP)).toBe('Act Maps · Rivellon Grimoire');
    expect(getRouteDocumentTitle(act('act1'))).toBe('Act I Map · Rivellon Grimoire');
    expect(getRouteDocumentTitle(act('act2'))).toBe('Act II Map · Rivellon Grimoire');
    expect(getRouteDocumentTitle(act('act3'))).toBe('Act III Map · Rivellon Grimoire');
    expect(getRouteDocumentTitle(act('act4'))).toBe('Act IV Map · Rivellon Grimoire');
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
      { page: 'map', href: '#/map', current: false },
    ]);
    for (const hash of ['#/tactician', '#/tactician/builds']) {
      expect(forHash(hash)).toEqual([
        { page: 'grimoire', href: '#/', current: false },
        { page: 'tactician', href: '#/tactician', current: true },
        { page: 'map', href: '#/map', current: false },
      ]);
    }
    for (const hash of ['#/map', '#/map/act3']) {
      expect(forHash(hash)).toEqual([
        { page: 'grimoire', href: '#/', current: false },
        { page: 'tactician', href: '#/tactician', current: false },
        { page: 'map', href: '#/map', current: true },
      ]);
    }
  });

  it('labels the pages for navigation', () => {
    expect(getPageNavItems(GRIMOIRE).map((item) => item.label)).toEqual([
      'Completionist Grimoire',
      'Tactician Guide',
      'Act Maps',
    ]);
  });
});

describe('planHashNavigation', () => {
  it('does nothing when already on the canonical hash', () => {
    expect(planHashNavigation('#/', GRIMOIRE)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/tactician', WALKTHROUGH)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/tactician/builds', BUILDS)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/map', MAP)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/map/act2', act('act2'))).toEqual({ kind: 'none' });
  });

  it.each([
    ['#/tactician/', WALKTHROUGH, '#/tactician'],
    ['#/Tactician/Walkthrough', WALKTHROUGH, '#/tactician'],
    ['#/tactician/builds/', BUILDS, '#/tactician/builds'],
    ['', GRIMOIRE, '#/'],
    ['#/unknown', GRIMOIRE, '#/'],
    ['#/map/', MAP, '#/map'],
    ['#/Map/unknown', MAP, '#/map'],
    ['#/MAP/ACT2/', act('act2'), '#/map/act2'],
    ['#/map/act2?x=1', act('act2'), '#/map/act2'],
  ] as const)('normalizes %j in place (no extra history entry)', (current, route, hash) => {
    expect(planHashNavigation(current, route)).toEqual({ kind: 'replace', hash });
  });

  it('pushes a history entry when the route changes', () => {
    expect(planHashNavigation('#/', WALKTHROUGH)).toEqual({ kind: 'push', hash: '#/tactician' });
    expect(planHashNavigation('#/tactician/', BUILDS)).toEqual({
      kind: 'push',
      hash: '#/tactician/builds',
    });
    expect(planHashNavigation('#/tactician/builds', GRIMOIRE)).toEqual({ kind: 'push', hash: '#/' });
    expect(planHashNavigation('#/', MAP)).toEqual({ kind: 'push', hash: '#/map' });
    expect(planHashNavigation('#/map', act('act1'))).toEqual({ kind: 'push', hash: '#/map/act1' });
    expect(planHashNavigation('#/map/act1', MAP)).toEqual({ kind: 'push', hash: '#/map' });
    expect(planHashNavigation('#/map/act4', WALKTHROUGH)).toEqual({
      kind: 'push',
      hash: '#/tactician',
    });
  });
});

describe('getPageScrollAction', () => {
  it('scrolls to a pending entry once the Grimoire is rendered', () => {
    expect(getPageScrollAction('grimoire', 'grimoire', true)).toBe('entry');
    expect(getPageScrollAction('tactician', 'grimoire', true)).toBe('entry');
    expect(getPageScrollAction('map', 'grimoire', true)).toBe('entry');
  });

  it('keeps a jump made from the guide pending until the Grimoire renders', () => {
    expect(getPageScrollAction('tactician', 'tactician', true)).toBe('none');
    expect(getPageScrollAction('map', 'map', true)).toBe('none');
  });

  it('scrolls to top on a plain page switch and stays put otherwise', () => {
    expect(getPageScrollAction('grimoire', 'tactician', false)).toBe('top');
    expect(getPageScrollAction('tactician', 'grimoire', false)).toBe('top');
    expect(getPageScrollAction('grimoire', 'grimoire', false)).toBe('none');
    expect(getPageScrollAction('tactician', 'tactician', false)).toBe('none');
    expect(getPageScrollAction('grimoire', 'map', false)).toBe('top');
    expect(getPageScrollAction('map', 'grimoire', false)).toBe('top');
    expect(getPageScrollAction('tactician', 'map', false)).toBe('top');
    expect(getPageScrollAction('map', 'tactician', false)).toBe('top');
    expect(getPageScrollAction('map', 'map', false)).toBe('none');
  });

  it('discards a pending jump when leaving the Grimoire for the maps', () => {
    expect(getPageScrollAction('grimoire', 'map', true)).toBe('discard-jump');
    expect(getPageScrollAction('tactician', 'map', true)).toBe('discard-jump');
  });

  it('discards a jump that never scrolled when leaving the Grimoire (no stale scroll later)', () => {
    // Repro: jump on #/, then navigate to #/tactician before the scroll frame fires.
    let pending = true;
    let page: AppPage = 'grimoire';
    const step = (next: AppPage) => {
      const action = getPageScrollAction(page, next, pending);
      page = next;
      if (action === 'entry' || action === 'discard-jump') pending = false;
      return action;
    };
    expect(step('tactician')).toBe('discard-jump');
    expect(pending).toBe(false);
    // A later ordinary visit to #/ scrolls to top, not to the old entry.
    expect(step('grimoire')).toBe('top');
  });
});

describe('useHashRoute outside the browser', () => {
  it('renders the Grimoire route and navigate is a safe no-op', () => {
    expect(typeof window).toBe('undefined');
    let captured: [HashRoute, (route: HashRoute) => void] | undefined;
    function Probe() {
      captured = useHashRoute();
      return createElement('span', null, captured[0].page);
    }
    expect(renderToStaticMarkup(createElement(Probe))).toBe('<span>grimoire</span>');
    expect(captured?.[0]).toEqual(GRIMOIRE);
    expect(() => captured?.[1](BUILDS)).not.toThrow();
  });
});
