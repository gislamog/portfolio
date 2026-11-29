import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollToTop } from './ScrollToTop';
import { CityScene } from '../pages/CityScene';
import { isExploreModal } from '../pages/ExplorePage';
import { CityNav } from '../pages/CityNav';
import { PortfolioFooter } from '../pages/PortfolioHome';
import './Layout.css';

function PageScrollbar({ viewport }: { viewport: HTMLDivElement | null }) {
  const control = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const scrollbar = control.current;
    if (!viewport || !scrollbar) return;

    let scrollTimer = 0;

    function syncPosition() {
      const distance = viewport!.scrollHeight - viewport!.clientHeight;
      scrollbar!.value = String(distance > 0 ? 100 * viewport!.scrollTop / distance : 0);
    }

    function syncSize() {
      const { clientHeight, scrollHeight } = viewport!;
      scrollbar!.hidden = scrollHeight <= clientHeight;
      if (!scrollbar!.hidden) {
        const height = scrollbar!.clientHeight * clientHeight / scrollHeight;
        scrollbar!.style.setProperty('--scroll-thumb-height', `${Math.max(28, height)}px`);
      }
      syncPosition();
    }

    function onScroll() {
      syncPosition();
      scrollbar!.dataset.scrolling = '';
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        delete scrollbar!.dataset.scrolling;
      }, 180);
    }

    const resize = new ResizeObserver(syncSize);
    resize.observe(viewport);
    for (const child of viewport.children) resize.observe(child);
    viewport.addEventListener('scroll', onScroll, { passive: true });
    syncSize();
    return () => {
      resize.disconnect();
      viewport.removeEventListener('scroll', onScroll);
      window.clearTimeout(scrollTimer);
      delete scrollbar.dataset.scrolling;
    };
  }, [viewport]);

  return (
    <input ref={control} className="app-scrollbar" type="range" min={0} max={100}
      defaultValue={0} hidden aria-label="Page scroll position"
      onChange={(event) => {
        if (!viewport) return;
        viewport.scrollTo({
          top: event.currentTarget.valueAsNumber / 100 * (viewport.scrollHeight - viewport.clientHeight),
          behavior: 'instant',
        });
      }} />
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, state } = useLocation();
  const route = pathname.replace(/\/$/, '').toLowerCase() || '/';
  const isHome = route === '/';
  const isWork = route === '/experience';
  const isEducation = route === '/education' || route.startsWith('/education/');
  const background = isWork ? 'work' : isEducation ? 'education' : 'city';
  const isInterior = route === '/contact' || isEducation || route === '/projects' || route.startsWith('/projects/') || route === '/explore' || route.startsWith('/explore/');
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  return (
    <div data-city-background={background} className={`app-shell portfolio-shell${isHome ? ' portfolio-home' : isWork ? ' portfolio-interior portfolio-work' : isInterior ? ' portfolio-interior' : ''}`}>
      <ScrollToTop target={viewport} scrollPath={isExploreModal(state) && route.startsWith('/explore/') ? '/explore' : undefined} />
      <CityScene streetRain={isHome} background={background} viewport={isWork ? viewport : null} />
      <CityNav />
      <div className="app-body">
        <div className="app-stage">
          <div ref={setViewport} className="app-viewport">
            <main>{children}</main>
            <PortfolioFooter />
          </div>
        </div>
      </div>
      <PageScrollbar viewport={viewport} />
    </div>
  );
}
