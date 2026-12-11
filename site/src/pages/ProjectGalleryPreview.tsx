import { useEffect, useRef } from 'react';
import { FiArrowRight, FiGitBranch, FiLock } from 'react-icons/fi';
import { KMEANS_SAMPLES } from '../demos/kmeansSamples';
import { lloydTrace, maxAvgSeedTrace, mulberry32 } from '../demos/kmeans';
import type { Project } from '../data/projects';
import { fetchPriority } from '../utils/fetchPriority';

const clusterColors = ['#77d8fb', '#ffab78', '#bc9df4', '#87ddb6', '#f5d485'];

export function ClusterPreview() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) return;
    const { width, height } = context.canvas;
    const points = KMEANS_SAMPLES.map(([x, y]) => ({ x, y }));
    const seeds = maxAvgSeedTrace(points, clusterColors.length, mulberry32(7));
    const steps = lloydTrace(points, seeds.map(({ index }) => points[index]));
    const final = steps[steps.length - 1];
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const spanX = Math.max(...xs) - minX;
    const spanY = Math.max(...ys) - minY;
    const px = (x: number) => 40 + (x - minX) / spanX * (width - 80);
    const py = (y: number) => height - 24 - (y - minY) / spanY * (height - 48);

    context.clearRect(0, 0, width, height);
    points.forEach(({ x, y }, index) => {
      context.beginPath();
      context.arc(px(x), py(y), 3.1, 0, Math.PI * 2);
      context.fillStyle = clusterColors[final.labels[index]];
      context.fill();
    });

    for (const { x, y } of final.to) {
      context.strokeStyle = '#fff7ed';
      context.lineWidth = 2;
      context.strokeRect(px(x) - 5, py(y) - 5, 10, 10);
    }
  }, []);

  return <canvas ref={ref} width={520} height={234} role="img" aria-label="Five color-coded clusters with outlined centroids, using the project's 300 sample points" />;
}

export function ProjectGalleryPreview({ project }: { project: Project }) {
  let preview;

  switch (project.id) {
    case 'git-worktrees':
      preview = (
        <div className="projects-preview-terminal" role="img" aria-label="Example Git worktree command branching into an isolated frontend and an isolated PHP environment">
          <code><span>$</span> git worktree add ../branch-a branch-a</code>
          <div className="projects-preview-branches" aria-hidden="true">
            <span><FiGitBranch /> <code>branch-a.local</code><small>Caddy frontend</small></span>
            <span><FiGitBranch /> <code>branch-b.local</code><small>nginx + PHP</small></span>
          </div>
        </div>
      );
      break;
    case 'mcs-collision':
      preview = (
        <>
          <img src={project.images?.[0]} alt="Robot simulator with five colored distance-sensor beams" decoding="async" />
          <img className="projects-preview-robot-motion" src={project.images?.[1]} alt="" aria-hidden="true" decoding="async" />
        </>
      );
      break;
    case 'mcs-kmeans':
      preview = <ClusterPreview />;
      break;
    case 'mcs-crypto':
      preview = (
        <div className="projects-preview-crypto" role="img" aria-label="RSA demonstration showing a message transformed into ciphertext">
          <FiLock aria-hidden="true" />
          <div aria-hidden="true"><code>Message</code><FiArrowRight /><code>Ciphertext</code></div>
        </div>
      );
      break;
    default: {
      const piano = project.id === 'piano-pogo';
      const featured = project.id === 'academic-quintiles';
      preview = <img
        src={project.images?.[piano ? 1 : 0] ?? project.image}
        alt={featured ? 'Admissions dashboard with stacked bars comparing applications, admissions, and enrollments by GPA quintile' : piano ? 'Colorful Piano Pogo lesson roadmap' : 'Nash Healthcare Consulting application home screen'}
        {...fetchPriority(featured ? 'high' : 'auto')}
        decoding="async"
      />;
    }
  }

  return <div className={`projects-preview projects-preview--${project.id}`}>{preview}</div>;
}
