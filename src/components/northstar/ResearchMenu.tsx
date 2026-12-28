import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { researchNav } from '@/data/northStarResearch';

/** The menu under the navbar on every North Star page, so all of them are one step apart. */
const ResearchMenu = () => {
  const { pathname } = useLocation();
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // on a phone the menu is wider than the screen: start with the current page in view
    const menu = row.current;
    const current = menu?.querySelector('a[aria-current]')?.getBoundingClientRect();
    if (menu && current) menu.scrollLeft += current.left - (menu.clientWidth - current.width) / 2;
  }, [pathname]);

  const current = (to: string) => {
    if (pathname === to) return 'page';
    return to !== '/north-star' && pathname.startsWith(`${to}/`) ? 'true' : undefined;
  };

  return (
    <nav className="nr-menu" aria-label="North Star">
      <div className="ns-shell" ref={row}>
        <ul>
          {researchNav.map((item) => (
            <li key={item.to}>
              <Link to={item.to} aria-current={current(item.to)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default ResearchMenu;
