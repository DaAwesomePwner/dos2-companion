import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  formatHashRoute,
  getPageNavItems,
  getPageScrollAction,
  getRouteDocumentTitle,
  parseHashRoute,
  planHashNavigation,
  useHashRoute,
  type AppPage,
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

describe('planHashNavigation', () => {
  it('does nothing when already on the canonical hash', () => {
    expect(planHashNavigation('#/', GRIMOIRE)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/tactician', WALKTHROUGH)).toEqual({ kind: 'none' });
    expect(planHashNavigation('#/tactician/builds', BUILDS)).toEqual({ kind: 'none' });
  });

  it.each([
    ['#/tactician/', WALKTHROUGH, '#/tactician'],
    ['#/Tactician/Walkthrough', WALKTHROUGH, '#/tactician'],
    ['#/tactician/builds/', BUILDS, '#/tactician/builds'],
    ['', GRIMOIRE, '#/'],
    ['#/unknown', GRIMOIRE, '#/'],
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
  });
});

describe('getPageScrollAction', () => {
  it('scrolls to a pending entry once the Grimoire is rendered', () => {
    expect(getPageScrollAction('grimoire', 'grimoire', true)).toBe('entry');
    expect(getPageScrollAction('tactician', 'grimoire', true)).toBe('entry');
  });

  it('keeps a jump made from the guide pending until the Grimoire renders', () => {
    expect(getPageScrollAction('tactician', 'tactician', true)).toBe('none');
  });

  it('scrolls to top on a plain page switch and stays put otherwise', () => {
    expect(getPageScrollAction('grimoire', 'tactician', false)).toBe('top');
    expect(getPageScrollAction('tactician', 'grimoire', false)).toBe('top');
    expect(getPageScrollAction('grimoire', 'grimoire', false)).toBe('none');
    expect(getPageScrollAction('tactician', 'tactician', false)).toBe('none');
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
