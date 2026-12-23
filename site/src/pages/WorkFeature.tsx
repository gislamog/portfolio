import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { TagPill } from '../components/technologyIcons';
import type { Project } from '../data/projects';
import { MotionStage, usePanelActive, type Beat } from './MotionStage';
import { previewAlt } from './ProjectGalleryPreview';
import { darkenSvg } from './darkArt';
import outcomeSvg from '../assets/projects/academic-outcome-visualization.svg?raw';
import analyticsSvg from '../assets/projects/analytics-viz.svg?raw';
import departmentSvg from '../assets/projects/departmental-data.svg?raw';
import './WorkFeature.css';

// Each drawing is 1600 by 1000, so a point (x, y) in it sits at (x / 16, y / 10) percent of the screen.
type Walkthrough = { art: string; beats: Beat[]; still: number; label: string };

const walkthroughs: Record<string, Walkthrough> = {
  'academic-outcome-visualization': {
    art: darkenSvg(outcomeSvg),
    still: 3,
    label: 'A drawn walkthrough with sample data: a filter opens, one band is highlighted across the stacked-bar charts, and the detail table expands and closes.',
    beats: [
      { ms: 1700, at: [75, 13.3], state: { stage: 'all' } },
      { ms: 1100, at: [93.6, 38.7], click: true, state: { stage: 'menu' } },
      { ms: 1900, at: [86.3, 49], click: true, state: { stage: 'highlight' } },
      { ms: 2600, at: [75.7, 66.7], click: true, state: { stage: 'details' } },
      { ms: 1400, at: [75.7, 19.8], click: true, state: { stage: 'highlight' } },
      { ms: 1300, at: [87.5, 38.6], click: true, state: { stage: 'all' } },
    ],
  },
  'analytics-viz': {
    art: darkenSvg(analyticsSvg),
    still: 4,
    label: 'A drawn walkthrough with sample data: the relationships, trends and breakdown tabs open in turn, and one series is highlighted from the filter.',
    beats: [
      { ms: 1700, at: [75.9, 13.5], state: { view: 'relationships', menu: 0, highlight: 0 } },
      { ms: 1800, at: [55.7, 7.3], click: true, state: { view: 'trends' } },
      { ms: 1000, at: [93.6, 49.6], click: true, state: { menu: 1 } },
      { ms: 2000, at: [86.6, 58.9], click: true, state: { menu: 0, highlight: 1 } },
      { ms: 2000, at: [67.5, 7.3], click: true, state: { view: 'breakdown' } },
      { ms: 1200, at: [84.4, 56.5], click: true, state: { highlight: 0 } },
      { ms: 1300, at: [43.1, 7.3], click: true, state: { view: 'relationships' } },
    ],
  },
  'departmental-data': {
    art: darkenSvg(departmentSvg),
    still: 3,
    label: 'A drawn walkthrough with sample data: an imported college and major row maps to its department, the match feeds the report, and choosing the department filters the chart.',
    beats: [
      { ms: 1500, at: [78, 14], state: { focus: 'none', flow: 0, department: 'all' } },
      { ms: 1800, at: [29.4, 28], state: { focus: 'import' } },
      { ms: 2200, at: [26, 58.7], state: { focus: 'mapping', flow: 1 } },
      { ms: 2800, at: [81, 33.2], click: true, state: { department: 'engineering' } },
      { ms: 1400, click: true, state: { focus: 'none', flow: 0, department: 'all' } },
    ],
  },
};

export type WorkEntry = {
  id: string;
  label: string;
  description: string;
  fact: string;
  tags: string[];
  accent: string;
};

/** A project from work told in one wide panel: its walkthrough set into a dark mat, the copy beside it. */
export function WorkFeature({ project, entry, flip }: { project: Project; entry: WorkEntry; flip: boolean }) {
  const walk = walkthroughs[project.id];
  const [active, panel] = usePanelActive();
  return (
    <article className={`work-feature${flip ? ' work-feature--flip' : ''}`} id={project.id} tabIndex={-1} {...panel}
      aria-labelledby={`${project.id}-title`} style={{ '--accent': entry.accent } as CSSProperties}>
      <div className="work-sheet">
        <MotionStage className="work-motion" beats={walk.beats} still={walk.still} active={active}
          label={walk.label || previewAlt[project.id]}>
          <div className={`work-screen work-screen--${project.id}`}>
            <div className="work-art" dangerouslySetInnerHTML={{ __html: walk.art }} />
            <span className="motion-cursor" />
          </div>
        </MotionStage>
      </div>
      <div className="work-copy">
        <p className="work-label">{entry.label}</p>
        <h3 id={`${project.id}-title`}>{project.title}</h3>
        <p className="work-description">{entry.description}</p>
        <p className="work-fact">{entry.fact}</p>
        <ul className="projects-tags" aria-label="Technologies and topics">
          {entry.tags.map((tag) => <TagPill tag={tag} key={tag} />)}
        </ul>
        <Link className="paper-button paper-button--accent work-link" to={`/projects/${project.id}`} aria-label={`View project: ${project.title}`}>
          View project <FiArrowRight aria-hidden="true" />
        </Link>
        <p className="work-note">Drawn example with sample data, not the company’s product.</p>
      </div>
    </article>
  );
}
