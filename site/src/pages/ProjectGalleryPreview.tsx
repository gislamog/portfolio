import { useEffect, useRef } from 'react';
import { KMEANS_SAMPLES } from '../demos/kmeansSamples';
import { lloydTrace, maxAvgSeedTrace, mulberry32, type Point } from '../demos/kmeans';
import type { Project } from '../data/projects';
import outcomeSvg from '../assets/projects/academic-outcome-visualization.svg?raw';
import analyticsSvg from '../assets/projects/analytics-viz.svg?raw';
import departmentSvg from '../assets/projects/departmental-data.svg?raw';
import worktreeSvg from '../assets/projects/git-worktrees.svg?raw';
import uiSkillSvg from '../assets/projects/ui-refinement-skill.svg?raw';
import { darkenSvg } from './darkArt';

const clusterColors = ['#77d8fb', '#ffab78', '#bc9df4', '#87ddb6', '#f5d485'];

// Drawn illustrations go inline so their parts can animate when the card is hovered.
const inlineArt: Record<string, string> = {
  'academic-outcome-visualization': outcomeSvg,
  'analytics-viz': analyticsSvg,
  'departmental-data': departmentSvg,
  // The worktree drawing sits in a terminal window on the Projects page, so it goes dark like one.
  'git-worktrees': darkenSvg(worktreeSvg),
  'ui-refinement-skill': uiSkillSvg,
};

export const previewAlt: Record<string, string> = {
  'academic-outcome-visualization': 'Three stacked-bar charts with abstract filters and an expandable detail table.',
  'departmental-data': 'College and major data maps to Engineering or falls back to its university. An admissions dashboard filters application outcomes, results, statistics, and CSV export by department.',
  'git-worktrees': 'Three git branches, main, new-dashboard, and fix-nav-bug, each running at its own localhost address',
  'analytics-viz': 'Analytics workspace with relationship, trend and breakdown views, generic filters, and a summary table.',
  'ui-refinement-skill': 'A website with numbered review notes pinned to its navigation, heading, and button, next to a roadmap checklist',
  doremeadow: 'Paper-cutout meadow with a piano keyboard path on the DoReMeadow home page',
  capstone: 'Nash Healthcare Consulting application home screen',
};

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const HOLD_MS = 450;
const STEP_MS = 650;

/** Shows the finished clusters at rest; on hover, replays Lloyd's steps from gray points and seeds. */
export function ClusterPreview({ active = false }: { active?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const model = useRef<ReturnType<typeof buildModel>>();

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) return;
    model.current ??= buildModel(context.canvas.width, context.canvas.height);
    const { draw, steps } = model.current;
    const last = steps.length - 1;
    if (!active || reducedMotion()) {
      draw(context, steps[last].labels, steps[last].to);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed < HOLD_MS) {
        draw(context, null, steps[0].from);
      } else {
        const position = (elapsed - HOLD_MS) / STEP_MS;
        const index = Math.min(Math.floor(position), last);
        const t = index === last && position >= last + 1 ? 1 : Math.min(position - index, 1);
        const eased = 1 - (1 - t) ** 3;
        const { labels, from, to } = steps[index];
        draw(context, labels, from.map((p, i) => ({ x: p.x + (to[i].x - p.x) * eased, y: p.y + (to[i].y - p.y) * eased })));
        if (position >= last + 1) return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return <canvas ref={ref} width={520} height={234} role="img" aria-label="Five color-coded clusters with outlined centroids, using the project's 300 sample points" />;
}

function buildModel(width: number, height: number) {
  const points = KMEANS_SAMPLES.map(([x, y]) => ({ x, y }));
  // Random seeds take more steps to settle than K-Means++, so the replay has something to show.
  const rand = mulberry32(11);
  const seedIndexes = new Set<number>();
  while (seedIndexes.size < clusterColors.length) seedIndexes.add(Math.floor(rand() * points.length));
  let steps = lloydTrace(points, [...seedIndexes].map((index) => points[index]));
  if (steps.length < 3) {
    steps = lloydTrace(points, maxAvgSeedTrace(points, clusterColors.length, mulberry32(7)).map(({ index }) => points[index]));
  }
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX;
  const spanY = Math.max(...ys) - minY;
  const px = (x: number) => 40 + (x - minX) / spanX * (width - 80);
  const py = (y: number) => height - 24 - (y - minY) / spanY * (height - 48);

  const draw = (context: CanvasRenderingContext2D, labels: number[] | null, centers: Point[]) => {
    context.clearRect(0, 0, width, height);
    points.forEach(({ x, y }, index) => {
      context.beginPath();
      context.arc(px(x), py(y), 3.1, 0, Math.PI * 2);
      context.fillStyle = labels ? clusterColors[labels[index]] : '#8f8aa6';
      context.fill();
    });
    centers.forEach(({ x, y }, index) => {
      context.strokeStyle = labels ? '#fff7ed' : clusterColors[index];
      context.lineWidth = 2;
      context.strokeRect(px(x) - 5, py(y) - 5, 10, 10);
    });
  };

  return { draw, steps };
}

function HoverVideo({ src, active }: { src: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active && !reducedMotion()) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [active]);

  // The wrapper fades, not the video: some browsers stall opacity transitions on <video>.
  return (
    <div className="projects-preview-next projects-preview-video" aria-hidden="true">
      <video ref={ref} src={src} muted loop playsInline preload="none" />
    </div>
  );
}

export function ProjectGalleryPreview({ project, active = false }: { project: Project; active?: boolean }) {
  let preview;
  const art = inlineArt[project.id];

  if (art) {
    preview = <div className="projects-preview-art" role="img" aria-label={previewAlt[project.id] ?? project.title} dangerouslySetInnerHTML={{ __html: art }} />;
  } else if (project.id === 'mcs-collision') {
    preview = (
      <>
        <img src={project.images?.[0]} alt="Robot simulator with five colored distance-sensor beams" decoding="async" />
        <img className="projects-preview-robot-motion" src={project.images?.[1]} alt="" aria-hidden="true" decoding="async" />
      </>
    );
  } else if (project.id === 'mcs-kmeans') {
    preview = <ClusterPreview active={active} />;
  } else {
    const next = project.images?.[1];
    preview = (
      <>
        <img src={project.images?.[0] ?? project.image} alt={previewAlt[project.id] ?? project.title} decoding="async" />
        {project.hoverVideo
          ? <HoverVideo src={project.hoverVideo} active={active} />
          : next && <img className="projects-preview-next" src={next} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
      </>
    );
  }

  const still = !art && !project.hoverVideo && !project.images?.[1] && project.id !== 'mcs-kmeans' && project.id !== 'mcs-collision';
  return <div className={`projects-preview projects-preview--${project.id}${still ? ' projects-preview--still' : ''}`}>{preview}</div>;
}
