import { useEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import './MotionStage.css';

/**
 * One moment of a walkthrough. The pointer travels to `at`, clicks if `click` is set, and then `state` applies.
 * State is written onto the figure as data attributes (state.page = 'learn' becomes data-page="learn"), so each
 * walkthrough's stylesheet decides what every state looks like. Keys left out keep their earlier value.
 * `at` is in whatever units the scene uses: user units in an SVG, percent of the screen in HTML.
 */
export type Beat = {
  ms: number;
  at?: [number, number];
  click?: boolean;
  state?: Record<string, string | number>;
};

/** Whether a panel is pointed at or holds focus, with the handlers to spread onto it. */
export function usePanelActive() {
  const [active, setActive] = useState(false);
  return [active, {
    onPointerEnter: () => setActive(true),
    onPointerLeave: () => setActive(false),
    onFocus: () => setActive(true),
    onBlur: (event: FocusEvent<HTMLElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(false); },
  }] as const;
}

/**
 * A click anywhere on a panel opens `to`, as its own link does: links and buttons inside keep their own action,
 * and selecting text doesn't count as a click. Keyboard users reach the page through the panel's link.
 */
export function usePanelLink(to: string) {
  const navigate = useNavigate();
  return (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('a, button, input, select, textarea')) return;
    if (window.getSelection()?.toString()) return;
    navigate(to);
  };
}

const MOVE_MS = 650;
const CLICK_MS = 380;
const START_MS = 120;

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const change = () => setMatches(list.matches);
    change();
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, [query]);
  return matches;
}

/**
 * A short, looping walkthrough of an interface: what a visitor would see someone do in it.
 * It starts on its first frame and plays while `active` (the panel it sits in is hovered or focused), pausing where
 * it is when that ends. On touch
 * screens, which cannot hover, it plays while on screen instead. With reduced motion it holds one still frame, `still`.
 */
export function MotionStage({ beats, label, still = 0, active = false, paused = false, className = '', children }: {
  beats: Beat[];
  label: string;
  still?: number;
  active?: boolean;
  /** Set by a pause button: holds the current beat even where it would otherwise play, touch screens included. */
  paused?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const canHover = useMedia('(hover: hover)');
  const [beat, setBeat] = useState(reduced ? still : 0);
  const [applied, setApplied] = useState(beat);
  const [clicking, setClicking] = useState(false);
  const [visible, setVisible] = useState(false);

  // Every beat's full state and pointer position, carried forward from the beats before it.
  const resolved = useMemo(() => {
    let state: Record<string, string | number> = {};
    let at: [number, number] = [0, 0];
    return beats.map((b) => {
      state = { ...state, ...b.state };
      at = b.at ?? at;
      return { state, at };
    });
  }, [beats]);

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const playing = visible && !reduced && !paused && (active || !canHover);

  // Stopping only pauses: the next hover carries on from the same beat. Reduced motion holds the still frame.
  useEffect(() => { if (reduced) setBeat(still); }, [reduced, still]);

  const wasPlaying = useRef(false);

  useEffect(() => {
    const current = beats[beat];
    if (!playing) {
      wasPlaying.current = false;
      setApplied(beat);
      setClicking(false);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    // On hover, go straight on to the next step: the one it paused on is already showing, so waiting out its time
    // would look like lag.
    if (!wasPlaying.current) {
      wasPlaying.current = true;
      setApplied(beat);
      timers.push(setTimeout(() => setBeat((beat + 1) % beats.length), START_MS));
      return () => timers.forEach(clearTimeout);
    }
    if (current.click) {
      timers.push(setTimeout(() => setClicking(true), MOVE_MS));
      timers.push(setTimeout(() => setApplied(beat), MOVE_MS + 110));
      timers.push(setTimeout(() => setClicking(false), MOVE_MS + CLICK_MS));
    } else {
      setApplied(beat);
    }
    timers.push(setTimeout(() => setBeat((beat + 1) % beats.length), current.ms));
    return () => timers.forEach(clearTimeout);
  }, [beat, playing, beats]);

  const data = Object.fromEntries(Object.entries(resolved[applied].state).map(([key, value]) => [`data-${key}`, String(value)]));
  const style = { '--cx': resolved[beat].at[0], '--cy': resolved[beat].at[1], '--move-ms': `${MOVE_MS}ms` } as CSSProperties;

  return (
    <figure ref={figure} className={`motion ${className}`} style={style} {...data}
      data-playing={playing || undefined} data-still={reduced || undefined} data-clicking={clicking || undefined}>
      <div className="motion-screen" role="img" aria-label={label}>
        <div className="motion-scene" aria-hidden="true">{children}</div>
      </div>
    </figure>
  );
}
