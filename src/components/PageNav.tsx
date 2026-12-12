import { Map as MapIcon, ScrollText, Swords } from 'lucide-react';
import { getPageNavItems, type AppPage, type HashRoute } from '../state/hashRoute';

const PAGE_ICONS: Record<AppPage, typeof ScrollText> = {
  grimoire: ScrollText,
  tactician: Swords,
  map: MapIcon,
};

interface PageNavProps {
  route: HashRoute;
}

/** Top-level switcher between the app's hash-routed pages; plain links so back/forward and bookmarks work. */
export function PageNav({ route }: PageNavProps) {
  return (
    <nav className="page-nav" aria-label="Guide pages">
      <ul className="page-nav__list">
        {getPageNavItems(route).map((item) => {
          const Icon = PAGE_ICONS[item.page];
          return (
            <li key={item.page} className="page-nav__item">
              <a
                className="page-nav__link"
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                <span>
                  {item.page === 'grimoire'
                    ? <><span className="sr-only">Completionist </span>Grimoire</>
                    : item.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
