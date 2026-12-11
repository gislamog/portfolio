import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { rainDefaults } from './rainSettings';
import { startGlass, type CityBackground, type GlassScroll } from './renderGlass';
import { startRain } from './renderRain';
import { fetchPriority } from '../utils/fetchPriority';

const city = `${import.meta.env.BASE_URL}images/city/city-front-on`;

const workBackground = `${import.meta.env.BASE_URL}images/city/work-background.webp`;
const educationBackground = `${import.meta.env.BASE_URL}images/city/education-background.webp`;
const workImageZoom = 1.12;

function shouldLimitWeather() {
  return window.matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4;
}

export function CityScene({ streetRain, background, viewport }: {
  streetRain: boolean;
  background: CityBackground;
  viewport: HTMLDivElement | null;
}) {
  const wipeId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const cityImage = useRef<HTMLImageElement>(null);
  const workImage = useRef<HTMLImageElement>(null);
  const educationImage = useRef<HTMLImageElement>(null);
  const initialBackground = useRef(background);
  const wipe = useRef<SVGMaskElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const scroll = useRef<GlassScroll>({ top: 0, imagePosition: 0, zoom: workImageZoom });

  useLayoutEffect(() => {
    const pane = view.current;
    if (background !== 'work' || !pane) return;

    function syncScroll() {
      const top = Math.max(0, viewport?.scrollTop ?? 0);
      const distance = viewport ? viewport.scrollHeight - viewport.clientHeight : 0;
      const imagePosition = distance > 0 ? Math.min(1, top / distance) : 0;
      scroll.current.top = top;
      scroll.current.imagePosition = imagePosition;
      pane!.style.setProperty('--city-image-position', `${imagePosition * 100}%`);
    }

    pane.style.setProperty('--city-image-zoom', String(workImageZoom));
    syncScroll();
    if (!viewport) return;
    viewport.addEventListener('scroll', syncScroll, { passive: true });
    const resize = new ResizeObserver(syncScroll);
    resize.observe(viewport);
    for (const child of viewport.children) resize.observe(child);
    return () => {
      viewport.removeEventListener('scroll', syncScroll);
      resize.disconnect();
    };
  }, [viewport, background]);

  // The DOM background also follows the route when WebGL is unavailable or disabled.
  function syncStaticBackground() {
    const pane = view.current;
    const image = { city: cityImage.current, work: workImage.current, education: educationImage.current }[background];
    if (!pane || glass.current?.hasAttribute('data-ready') || !image?.complete || !image.naturalWidth) return;
    pane.dataset.background = background;
  }

  useLayoutEffect(() => {
    syncStaticBackground();
  }, [background]);

  useEffect(() => {
    const surface = glass.current;
    const city = cityImage.current;
    const work = workImage.current;
    const education = educationImage.current;
    const mask = wipe.current;
    if (!surface || !city || !work || !education || !mask) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;

    function update() {
      stop?.();
      stop = undefined;
      if (motion.matches) return;
      try {
        stop = startGlass(surface!, { city: city!, work: work!, education: education! }, mask!, 1, scroll.current);
      } catch (error) {
        console.warn('Rain on glass unavailable', error);
      }
    }

    motion.addEventListener('change', update);
    update();
    return () => {
      motion.removeEventListener('change', update);
      stop?.();
    };
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    if (!streetRain || !surface) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let generation = 0;
    let stop: (() => void) | undefined;

    function update() {
      const current = ++generation;
      stop?.();
      stop = undefined;
      if (motion.matches) return;
      const active = () => current === generation;
      const limited = shouldLimitWeather();
      const settings = limited ? { ...rainDefaults, density: 680 } : rainDefaults;
      try {
        stop = startRain(surface!, active, settings, limited ? 1 : 1.5);
      } catch (error) {
        console.warn('City rain unavailable', error);
      }
    }

    motion.addEventListener('change', update);
    update();
    return () => {
      generation++;
      stop?.();
      motion.removeEventListener('change', update);
    };
  }, [streetRain]);

  return (
    <div className="city-scene" aria-hidden="true">
      <div className="city-view" ref={view} data-background={initialBackground.current}>
        <svg className="city-wipe-definitions" width="0" height="0" aria-hidden="true">
          <defs>
            <path id={`${wipeId}-brush`} d="M-51 -3C-56 -21 -39 -29 -32 -40C-22 -56 -8 -46 7 -50
              C26 -55 28 -38 43 -30C55 -23 46 -12 53 1C60 14 43 24 38 34
              C30 48 18 45 7 51C-7 60 -19 44 -33 42C-49 39 -41 25 -49 16C-57 8 -47 4 -51 -3Z" />
            <filter id={`${wipeId}-feather`} x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency="0.032 0.047"
                numOctaves="3" seed="17" result="texture" />
              <feDisplacementMap in="SourceGraphic" in2="texture" scale="34"
                xChannelSelector="R" yChannelSelector="G" result="contour" />
              <feGaussianBlur in="contour" stdDeviation="5.5" result="softEdge" />
              <feGaussianBlur in="contour" stdDeviation="1.8" result="clearCenter" />
              <feMerge>
                <feMergeNode in="softEdge" />
                <feMergeNode in="clearCenter" />
              </feMerge>
            </filter>
            <mask ref={wipe} id={wipeId} x="0" y="0" width="100%" height="100%"
              maskContentUnits="userSpaceOnUse">
              <rect fill="white" />
              <g fill="black" filter={`url(#${wipeId}-feather)`} />
            </mask>
          </defs>
        </svg>
        <div className="city-street">
          <picture>
            <source media="(max-width: 700px)" srcSet={`${city}-mobile.webp`} />
            <img ref={cityImage} data-city-image="city" src={`${city}.webp`}
              {...fetchPriority(background === 'city' ? 'high' : 'low')} onLoad={syncStaticBackground} alt="" />
          </picture>
          <img ref={workImage} className="city-work-image" data-city-image="work" src={workBackground}
            {...fetchPriority(background === 'work' ? 'high' : 'low')} onLoad={syncStaticBackground} alt="" />
          <img ref={educationImage} data-city-image="education" src={educationBackground}
            {...fetchPriority(background === 'education' ? 'high' : 'low')} onLoad={syncStaticBackground} alt="" />
          {streetRain && <canvas ref={canvas} className="city-rain" aria-hidden="true" />}
        </div>
        <div className="city-fog" aria-hidden="true" />
        <div className="city-hero-fog" aria-hidden="true" />
        <canvas ref={glass} className="city-glass" aria-hidden="true" />
      </div>
    </div>
  );
}
