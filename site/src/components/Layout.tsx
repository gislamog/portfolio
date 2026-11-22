import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { railFor } from '../data/rails';
import { SideRail } from './SideRail';
import { ScrollToTop } from './ScrollToTop';
import { CityScene } from '../pages/CityScene';
import { isExploreModal } from '../pages/ExplorePage';
import { CityNav } from '../pages/CityNav';
import { PortfolioFooter } from '../pages/PortfolioHome';
import './Layout.css';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, state } = useLocation();
  const route = pathname.replace(/\/$/, '').toLowerCase() || '/';
  const isHome = route === '/';
  const isWork = route === '/experience';
  const background = isWork ? 'work' : route === '/education' ? 'education' : 'city';
  const isInterior = route === '/contact' || route === '/education' || route === '/projects' || route.startsWith('/projects/') || route === '/explore' || route.startsWith('/explore/');
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const rail = railFor(route);

  return (
    <div data-city-background={background} className={`app-shell portfolio-shell${isHome ? ' portfolio-home' : isWork ? ' portfolio-interior portfolio-work' : isInterior ? ' portfolio-interior' : ''}`}>
      <ScrollToTop target={viewport} scrollPath={isExploreModal(state) && route.startsWith('/explore/') ? '/explore' : undefined} />
      <CityScene streetRain={isHome} background={background} viewport={isWork ? viewport : null} />
      <CityNav />
      <div className="app-body">
        {rail && <SideRail {...rail} scrollRoot={viewport} />}
        <div className="app-stage">
          <div ref={setViewport} className="app-viewport">
            <main>{children}</main>
            <PortfolioFooter />
          </div>
        </div>
      </div>
    </div>
  );
}
