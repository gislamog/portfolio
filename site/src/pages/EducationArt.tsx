import { useEffect, useRef, type RefObject } from 'react';
import './EducationArt.css';

/* The drawings on the Education panels. They are drawn from points here, so every line can move on hover. */

type Point = readonly [number, number];

/** A smooth curve through the points. */
function curve(points: readonly Point[]) {
  let path = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    path += `C${segment(points, i).map((value) => value.toFixed(1)).join(' ')}`;
  }
  return path;
}

/** The two control points and the end of the curve's piece after point i. */
function segment(points: readonly Point[], i: number) {
  const [before, from, to, after] = [points[Math.max(i - 1, 0)], points[i], points[i + 1], points[Math.min(i + 2, points.length - 1)]];
  return [
    from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6,
    to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6, to[0], to[1],
  ];
}

/** The same curve with extra points along it, so a wave can pass through. */
function refine(points: readonly Point[], pieces: number): Point[] {
  const refined: Point[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay, bx, by, x, y] = segment(points, i);
    for (let k = 1; k <= pieces; k++) {
      const t = k / pieces;
      const s = 1 - t;
      const mix = (from: number, a: number, b: number, to: number) => s ** 3 * from + 3 * s * s * t * a + 3 * s * t * t * b + t ** 3 * to;
      refined.push([mix(points[i][0], ax, bx, x), mix(points[i][1], ay, by, y)]);
    }
  }
  return refined;
}

/** `lag` is how far each line runs behind the one before: near 0 they move together, like cloth. */
type Sheet = { lines: Point[][]; height: number; waves: number; speed: number; lag: number };

/** Lines blended from one curve to another; a pull above 1 gathers the lines toward the first curve there. */
function sheet(count: number, first: readonly Point[], last: readonly Point[], motion: Omit<Sheet, 'lines'>, pull?: readonly number[]): Sheet {
  const lines = Array.from({ length: count }, (_, line) => refine(first.map(([x, y], i) => {
    const t = (line / (count - 1)) ** (pull?.[i] ?? 1);
    return [x + (last[i][0] - x) * t, y + (last[i][1] - y) * t] as const;
  }), 3));
  return { lines, ...motion };
}

/** One line of a sheet with a wave travelling along it. */
function wavingLine({ lines, height, waves, speed, lag }: Sheet, line: number, time: number, strength: number) {
  const points = lines[line];
  // The later lines are the steepest, and a full wave would kink them.
  const rise = height * strength * (1 - 0.6 * line / (lines.length - 1));
  return curve(points.map(([x, y], i) => {
    const phase = (i / (points.length - 1)) * waves * Math.PI * 2 - time * speed + line * lag;
    // Still lines keep the shape they were drawn in; the wave grows with the breeze.
    return [x, y + rise * Math.sin(phase)] as const;
  }));
}

/**
 * A breeze that picks up while the pointer or focus is on the panel and dies down after.
 * It draws with the time it has blown for and its strength, from 0 to 1, and stops when still.
 */
function useBreeze(art: RefObject<HTMLDivElement>, draw: (root: HTMLDivElement, time: number, strength: number) => void) {
  useEffect(() => {
    const root = art.current;
    const card = root?.closest('.education-card');
    if (!root || !card) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previous = 0;
    let time = 0;
    let strength = 0;
    let hovered = false;
    let focused = false;

    function step(now: number) {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      const target = (hovered || focused) && !calm.matches ? 1 : 0;
      strength += (target - strength) * (1 - Math.exp(-seconds * (target ? 2.6 : 1.7)));
      time += seconds * strength;
      if (!target && strength < 0.004) strength = 0;
      draw(root!, time, strength);
      frame = target || strength ? requestAnimationFrame(step) : 0;
    }

    function wake() {
      if (frame || calm.matches) return;
      previous = performance.now();
      frame = requestAnimationFrame(step);
    }

    const enter = () => { hovered = true; wake(); };
    const leave = () => { hovered = false; };
    const focus = () => { focused = true; wake(); };
    const blur = () => { focused = false; };
    draw(root, 0, 0);
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('focusin', focus);
    card.addEventListener('focusout', blur);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointerleave', leave);
      card.removeEventListener('focusin', focus);
      card.removeEventListener('focusout', blur);
    };
  }, [art, draw]);
}

function drawLines(root: HTMLElement, name: string, lines: Sheet, time: number, strength: number) {
  root.querySelectorAll(`#${name} path`).forEach((path, i) => path.setAttribute('d', wavingLine(lines, i, time, strength)));
}

/** Slides a band of light along the lines, once every few seconds of breeze. */
function drawGlint(root: HTMLElement, name: string, width: number, time: number, strength: number) {
  const travel = ((time / 3.2) % 1) * width * 2.2 - width * 0.6;
  root.querySelector(`#${name}-glint`)?.setAttribute('gradientTransform', `translate(${travel.toFixed(1)} 0)`);
  root.querySelector(`#${name}-light`)?.setAttribute('opacity', strength.toFixed(3));
}

/** A sheet's lines, drawn in their own color and, with a glint's width, once more in a passing light. */
function Lines({ name, lines, stroke, glint, strokeWidth = 1 }: { name: string; lines: Sheet; stroke: string; glint?: number; strokeWidth?: number }) {
  return (
    <>
      <defs>
        <g id={name}>{lines.lines.map((_, i) => <path key={i} />)}</g>
        {glint && <linearGradient id={`${name}-glint`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={glint} y2="0">
          <stop offset="0" stopColor="#ffe3d2" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffe3d2" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe3d2" stopOpacity="0" />
        </linearGradient>}
      </defs>
      <use href={`#${name}`} stroke={`url(#${stroke})`} strokeWidth={strokeWidth} />
      {glint && <use id={`${name}-light`} href={`#${name}`} stroke={`url(#${name}-glint)`} strokeWidth={strokeWidth} opacity="0" />}
    </>
  );
}

const mastersWave = sheet(14,
  [[4, -8], [92, 13], [160, 41], [214, 69], [282, 86]],
  [[222, -8], [229, 7], [241, 20], [258, 31], [282, 39]],
  // One long, slow swell: anything shorter makes the lines wriggle.
  { height: 3, waves: 0.45, speed: 0.95, lag: 0.05 }, [1, 1.5, 1.9, 1.5, 1]);
// Its own low swell along the panel's bottom edge.
const mastersGround = sheet(9,
  [[-8, 145], [60, 121], [130, 109], [215, 119], [300, 126], [376, 113]],
  [[74, 145], [124, 136], [172, 131], [236, 137], [306, 141], [376, 134]],
  { height: 5, waves: 1.6, speed: 1.8, lag: 0.2 });
const certificateWave = sheet(9,
  [[2, 34], [44, 17], [88, 6], [130, 1], [172, 6]],
  [[46, 34], [76, 25], [106, 21], [138, 27], [172, 44]],
  { height: 4, waves: 1.4, speed: 2.6, lag: 0.2 });

function drawMasters(root: HTMLDivElement, time: number, strength: number) {
  drawLines(root, 'education-masters-wave', mastersWave, time, strength);
  drawLines(root, 'education-masters-ground', mastersGround, time, strength);
  drawGlint(root, 'education-masters-ground', 365, time + 1.4, strength);
}

export function MastersArt() {
  const art = useRef<HTMLDivElement>(null);
  useBreeze(art, drawMasters);
  return (
    <div className="education-art" ref={art} aria-hidden="true">
      <svg className="art-masters-wave" viewBox="0 0 270 145" fill="none">
        <linearGradient id="education-wave" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="270" y2="0">
          <stop offset="0" stopColor="#e69bb0" stopOpacity="0" />
          <stop offset="0.45" stopColor="#e69bb0" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffc0b0" stopOpacity="0.72" />
        </linearGradient>
        <Lines name="education-masters-wave" lines={mastersWave} stroke="education-wave" strokeWidth={0.75} />
      </svg>
      <svg className="art-masters-ground" viewBox="0 0 365 135" fill="none">
        <linearGradient id="education-ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="365" y2="0">
          <stop offset="0" stopColor="#e69bb0" stopOpacity="0" />
          <stop offset="0.4" stopColor="#e69bb0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#e69bb0" stopOpacity="0.28" />
        </linearGradient>
        <Lines name="education-masters-ground" lines={mastersGround} stroke="education-ground" glint={130} />
      </svg>
    </div>
  );
}

const backRidge: Point[] = [[0, 119], [68, 99], [128, 85], [167, 82], [218, 57], [255, 51], [303, 58], [340, 74], [400, 92]];
const frontRidge: Point[] = [[0, 122], [80, 104], [150, 89], [213, 93], [250, 85], [303, 57], [345, 48], [400, 49]];

export function BachelorsArt() {
  return (
    <div className="education-art" aria-hidden="true">
      <svg className="art-bachelors" viewBox="0 0 393 130" fill="none">
        <defs>
          <linearGradient id="education-hill-back" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="393" y2="0">
            <stop offset="0" stopColor="#a87a9c" stopOpacity="0" />
            <stop offset="0.6" stopColor="#a87a9c" stopOpacity="0.42" />
            <stop offset="1" stopColor="#a87a9c" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="education-hill-front" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="393" y2="0">
            <stop offset="0" stopColor="#4b3450" stopOpacity="0" />
            <stop offset="0.5" stopColor="#4b3450" stopOpacity="0.7" />
            <stop offset="0.8" stopColor="#54395a" />
          </linearGradient>
          <linearGradient id="education-ridge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="393" y2="0">
            <stop offset="0.05" stopColor="#d79bb0" stopOpacity="0" />
            <stop offset="0.72" stopColor="#eeb0b4" stopOpacity="0.75" />
            <stop offset="1" stopColor="#d79bb0" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="education-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd3ae" />
            <stop offset="0.6" stopColor="#ffb491" />
          </linearGradient>
          <radialGradient id="education-glow">
            <stop offset="0.25" stopColor="#ffab8c" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffab8c" stopOpacity="0" />
          </radialGradient>
          {/* The sun shows only above the hills, however high it has risen. */}
          <clipPath id="education-sky"><path d={`${curve([...backRidge.slice(0, 7), ...frontRidge.slice(6)])}V-120H0Z`} /></clipPath>
        </defs>
        <g clipPath="url(#education-sky)">
          <circle className="art-glow" cx="303" cy="50" r="66" fill="url(#education-glow)" />
          <path className="art-cloud" fill="#8a6487" fillOpacity="0.55"
            d="M316 62C314 44 326 32 340 36C346 24 366 23 373 34C384 26 402 28 410 40V64Z" />
          <circle className="art-sun" cx="303" cy="55" r="29" fill="url(#education-sun)" />
        </g>
        <path d={`${curve(backRidge)}V134H0Z`} fill="url(#education-hill-back)" />
        <path d={curve(backRidge.slice(0, 7))} stroke="url(#education-ridge)" />
        <path d={`${curve(frontRidge)}V134H0Z`} fill="url(#education-hill-front)" />
        <path d={curve(frontRidge)} stroke="url(#education-ridge)" />
      </svg>
    </div>
  );
}

function drawCertificate(root: HTMLDivElement, time: number, strength: number) {
  drawLines(root, 'education-certificate-wave', certificateWave, time, strength);
  drawGlint(root, 'education-certificate-wave', 168, time, strength);
}

export function CertificateArt() {
  const art = useRef<HTMLDivElement>(null);
  useBreeze(art, drawCertificate);
  return (
    <div className="education-art" ref={art} aria-hidden="true">
      <svg className="art-certificate" viewBox="0 0 168 50" fill="none">
        <linearGradient id="education-ripple" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="168" y2="0">
          <stop offset="0" stopColor="#e69bb0" stopOpacity="0" />
          <stop offset="1" stopColor="#e69bb0" stopOpacity="0.7" />
        </linearGradient>
        <Lines name="education-certificate-wave" lines={certificateWave} stroke="education-ripple" glint={80} strokeWidth={0.9} />
      </svg>
    </div>
  );
}
