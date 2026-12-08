import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Hash-based routing for the static GitHub Pages build (`base: './'`), so every page is
 * bookmarkable and works with back/forward without any server-side rewrites.
 *
 *   #/                    → Completionist Grimoire (also '', '#', unknown paths)
 *   #/tactician           → Tactician Guide, walkthrough section
 *   #/tactician/builds    → Tactician Guide, builds & party comps section
 */
export type TacticianRouteSection = 'walkthrough' | 'builds';

export type HashRoute =
  | { page: 'grimoire' }
  | { page: 'tactician'; section: TacticianRouteSection };

export type AppPage = HashRoute['page'];

export const GRIMOIRE_ROUTE: HashRoute = { page: 'grimoire' };

const BASE_DOCUMENT_TITLE = 'Rivellon Completionist Grimoire — DOS2: Definitive Edition';

/** Parses `location.hash` (with or without the leading '#') into a route. Never throws. */
export function parseHashRoute(hash: string): HashRoute {
  const path = hash.replace(/^#/, '').split(/[?#]/)[0];
  const segments = path
    .split('/')
    .map((segment) => segment.trim().toLowerCase())
    .filter((segment) => segment.length > 0);

  if (segments[0] !== 'tactician') return GRIMOIRE_ROUTE;
  if (segments.length === 1 || segments[1] === 'walkthrough') {
    return { page: 'tactician', section: 'walkthrough' };
  }
  if (segments[1] === 'builds') return { page: 'tactician', section: 'builds' };
  // Unknown sub-section: still the guide, landing on its default section.
  return { page: 'tactician', section: 'walkthrough' };
}

/** Canonical hash for a route; `parseHashRoute(formatHashRoute(r))` round-trips. */
export function formatHashRoute(route: HashRoute): string {
  if (route.page === 'grimoire') return '#/';
  return route.section === 'builds' ? '#/tactician/builds' : '#/tactician';
}

export function getRouteDocumentTitle(route: HashRoute): string {
  if (route.page === 'tactician') {
    return route.section === 'builds'
      ? 'Builds & Party Comps · Tactician Guide · Rivellon Grimoire'
      : 'Tactician Guide · Rivellon Grimoire';
  }
  return BASE_DOCUMENT_TITLE;
}

export interface PageNavItem {
  page: AppPage;
  label: string;
  href: string;
  current: boolean;
}

/** Top-level page switcher entries for the current route. */
export function getPageNavItems(route: HashRoute): PageNavItem[] {
  return [
    {
      page: 'grimoire',
      label: 'Completionist Grimoire',
      href: formatHashRoute(GRIMOIRE_ROUTE),
      current: route.page === 'grimoire',
    },
    {
      page: 'tactician',
      label: 'Tactician Guide',
      href: formatHashRoute({ page: 'tactician', section: 'walkthrough' }),
      current: route.page === 'tactician',
    },
  ];
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const readHash = () => window.location.hash;
const readServerHash = () => '';

/**
 * Current route from `window.location.hash`, plus a navigate function that pushes a new
 * history entry (so back/forward work). Renders the Grimoire route outside the browser.
 */
export function useHashRoute(): [HashRoute, (route: HashRoute) => void] {
  const hash = useSyncExternalStore(
    typeof window === 'undefined' ? () => () => {} : subscribeToHash,
    typeof window === 'undefined' ? readServerHash : readHash,
    readServerHash,
  );
  const route = useMemo(() => parseHashRoute(hash), [hash]);

  const navigate = useCallback((next: HashRoute) => {
    if (typeof window === 'undefined') return;
    const target = formatHashRoute(next);
    if (window.location.hash !== target) window.location.hash = target;
  }, []);

  return [route, navigate];
}
