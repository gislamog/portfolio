import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiArrowUpLeft, FiArrowUpRight, FiLock } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa6';
import { experience, jobId } from '../data/experience';
import { demoHref, projectHref, projects, requestAccessHref, type Project } from '../data/projects';
import { caseStudies } from '../data/caseStudies';
import { ProjectGalleryPreview } from './ProjectGalleryPreview';
import { DoReMeadowPanel } from './DoReMeadowPanel';
import { WorkFeature, type WorkEntry } from './WorkFeature';
import { MoreProjectVisual } from './MoreProjectVisual';
import { ProjectCaseStudy } from './ProjectCaseStudy';
import { TagPill } from '../components/technologyIcons';
import { getExperiment } from '../data/explore';
import { ProjectDemo } from './ProjectDemo';
import { BackLink, backState } from '../components/BackLink';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import './ProjectsPage.css';
import './ProjectStudy.css';

type CardEntry = { id: string; description: string; tags: string[]; label?: string };

// One grid: DoReMeadow, the three dashboards from work, then the tools and course projects.
// Each description says what I did, in one or two short sentences.
const workRows: WorkEntry[] = [
  { id: 'academic-outcome-visualization', label: 'Professional project', accent: '#3b78b4',
    description: 'The interactive chart I developed lets counselors filter admissions outcomes and compare results across academic groups.',
    tags: ['Nuxt', 'Vue', 'Data Visualization'] },
  { id: 'analytics-viz', label: 'Professional project', accent: '#7a5fb5',
    description: 'During our move from PHP to Nuxt, I built analytics features, corrected reporting errors, and led QA for the rebuild.',
    tags: ['Nuxt', 'PHP', 'Data Visualization'] },
  { id: 'departmental-data', label: 'Professional project', accent: '#2f9e88',
    description: 'My reporting tools let counselors filter a university’s admissions results by school or program, from the charts they view to the CSV they export.',
    tags: ['Nuxt', 'MySQL', 'Vitest'] },
];
const cards: CardEntry[] = [
  { id: 'git-worktrees', label: 'Professional project',
    description: 'The Bash CLI I wrote gives each branch its own hostname and port so developers can test one branch while working on another.',
    tags: ['Git', 'nginx', 'Docker'] },
  { id: 'ui-refinement-skill', label: 'Open source',
    description: 'My open-source skill guides a coding agent through a site’s design and accessibility, then helps the owner decide what to fix first.',
    tags: ['AI Agents', 'UX', 'Accessibility'] },
  { id: 'mcs-collision',
    description: 'In 1,000 simulated test cases, the PyTorch model I trained missed five robot collisions and raised one false alarm.',
    tags: ['PyTorch', 'Machine Learning'] },
  { id: 'mcs-kmeans',
    description: 'In my 300-point experiment, spacing the starting centers farther apart produced tighter clusters in fewer iterations than random initialization.',
    tags: ['Python', 'Clustering'] },
  { id: 'capstone',
    description: 'Clinic reviewers document violations by department, with photos and notes for each finding. As frontend lead, I built the review assignment and scheduling tools.',
    tags: ['React', 'Spring Boot', 'AWS Cognito'] },
];
// Each project page takes a color of its own: the work projects keep their panel's, the tools take their print's.
const studyAccents: Record<string, string> = {
  ...Object.fromEntries(workRows.map(({ id, accent }) => [id, accent])),
  doremeadow: '#6f9e4f',
  'git-worktrees': '#c98a3e',
  'mcs-collision': '#5f8fb4',
  'mcs-kmeans': '#4d9a76',
};
const studyAccent = (id: string) => ({ '--accent': studyAccents[id] ?? '#c97a5f' }) as CSSProperties;
const workProjects = new Set(['academic-outcome-visualization', 'departmental-data', 'analytics-viz', 'git-worktrees']);
const shownIds = new Set(['doremeadow', ...workRows.map(({ id }) => id), ...cards.map(({ id }) => id)]);
const archive = projects.filter(({ id }) => !shownIds.has(id));
const byId = (id: string) => projects.find((project) => project.id === id)!;

// Which degree a course project comes from, in place of its course number. CSE courses are from the master's
// (CSE 340 included, taken during it); the SER capstone is from the bachelor's.
const courseLabel = ({ courseCode }: Project) =>
  !courseCode ? undefined : courseCode.startsWith('SER') ? 'Undergraduate capstone' : 'Graduate course';

function useProjectHashTarget() {
  const { hash, key } = useLocation();
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);
}

const workRoleId = jobId(experience[0]);

/**
 * The page's links. The arrows say where each goes: up-right leaves the site in a new tab,
 * up-left goes to another page of this site, down stays on this page.
 */
function ProjectActions({ project, fromWork }: { project: Project; fromWork: boolean }) {
  const accessHref = requestAccessHref(project);
  const liveDemo = project.demoId && getExperiment(project.demoId);
  return (
    <div className="projects-actions">
      {project.liveUrl && (
        <a className="paper-button paper-button--visit" href={project.liveUrl} target="_blank" rel="noopener noreferrer"
          aria-label={`Visit ${project.title} (opens in a new tab)`}>
          Visit {project.title} <FiArrowUpRight aria-hidden="true" />
        </a>
      )}
      {liveDemo && <Link className="paper-button" to="#demo">Try the demo <FiArrowDown aria-hidden="true" /></Link>}
      {project.publicRepo && project.githubUrl && (
        <a className="paper-button" href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository (opens in a new tab)">
          <FaGithub aria-hidden="true" /> GitHub <FiArrowUpRight aria-hidden="true" />
        </a>
      )}
      {project.earlierRepo && (
        <a className="paper-button" href={project.earlierRepo.url} target="_blank" rel="noopener noreferrer"
          aria-label={`${project.earlierRepo.label} (opens in a new tab)`}>
          <FaGithub aria-hidden="true" /> {project.earlierRepo.label} <FiArrowUpRight aria-hidden="true" />
        </a>
      )}
      {accessHref && <Link className="paper-button" to={accessHref}><FiLock aria-hidden="true" /> Request repo access</Link>}
      {workProjects.has(project.id) && (fromWork
        ? <Link className="paper-button" to="/projects"><FiArrowUpLeft aria-hidden="true" /> All projects</Link>
        : <Link className="paper-button" to={`/experience#${workRoleId}`}><FiArrowUpLeft aria-hidden="true" /> EdTech role</Link>)}
    </div>
  );
}

function ProjectTags({ project }: { project: Project }) {
  return <ul className="projects-tags" aria-label="Technologies and topics">{project.tags.map((tag) => <TagPill tag={tag} key={tag} />)}</ul>;
}

/** A panel's own way to the code, only where anyone can open the repo. */
function PublicRepoLink({ project, className, iconOnly }: { project: Project; className: string; iconOnly?: boolean }) {
  if (!project.publicRepo || !project.githubUrl) return null;
  return (
    <a className={`paper-button ${className}`} href={project.githubUrl} target="_blank" rel="noopener noreferrer"
      aria-label={`View on GitHub: ${project.title} (opens in a new tab)`} title={iconOnly ? 'View on GitHub' : undefined}>
      <FaGithub aria-hidden="true" /> {!iconOnly && 'View on GitHub'} <FiArrowUpRight aria-hidden="true" />
    </a>
  );
}

function GalleryCard({ project, description, tags, label }: {
  project: Project;
  description: string;
  tags: string[];
  label?: string;
}) {
  const cardLabel = label ?? courseLabel(project);
  const demo = project.demoId && getExperiment(project.demoId);
  const [active, setActive] = useState(false);

  // The preview is mounted on the card like a print.
  return (
    <article className={`paper-card projects-card projects-card--${project.id}${workProjects.has(project.id) ? ' paper-card--work' : ''}`}
      id={project.id} tabIndex={-1} aria-labelledby={`${project.id}-title`}
      onPointerEnter={() => setActive(true)} onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(false); }}>
      <div className="paper-card-face">
        <div className="paper-card-print">
          <ProjectGalleryPreview project={project} active={active} />
        </div>
        <div className="projects-card-copy">
          {cardLabel && <p className="projects-card-course">{cardLabel}</p>}
          <h3 id={`${project.id}-title`} className={project.logo ? 'projects-card-logo' : undefined}>
            {project.logo ? <img src={project.logo} alt={project.title} width={862} height={180} /> : project.title}
          </h3>
          <p>{description}</p>
          <ul className="projects-tags" aria-label="Technologies and topics">
            {tags.map((tag) => <TagPill tag={tag} key={tag} />)}
          </ul>
          <div className="projects-card-actions">
            <Link className="paper-button paper-button--primary paper-button--still projects-card-link" to={`/projects/${project.id}`} aria-label={`View project: ${project.title}`}>
              View project <FiArrowRight aria-hidden="true" />
            </Link>
            {demo && <Link className="paper-button projects-demo-link" to={demoHref(demo)} state={backState(projectHref(project.id), 'Projects')} aria-label={`Try demo: ${project.title}`}>Try demo</Link>}
            {project.liveUrl && <a className="paper-button projects-demo-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Visit site</a>}
            <PublicRepoLink project={project} className="projects-demo-link" />
          </div>
        </div>
      </div>
    </article>
  );
}

function MoreProjectCard({ project }: { project: Project }) {
  // The GitHub link sits over the card, beside its link: one link can't hold another.
  return (
    <li className={project.publicRepo ? 'projects-more-item--repo' : undefined}>
      <Link className="paper-index" id={project.id} to={`/projects/${project.id}`}>
        <MoreProjectVisual id={project.id} image={project.images?.[0] ?? project.image} />
        <small>{courseLabel(project) ?? project.tags[0]}</small>
        <strong>{project.title}</strong>
        <FiArrowRight aria-hidden="true" />
      </Link>
      <PublicRepoLink project={project} className="projects-more-github" iconOnly />
    </li>
  );
}

export function ProjectsPage() {
  usePageTitle('Projects');
  useProjectHashTarget();
  return (
    <div className="portfolio-content projects-page projects-index">
      <PageHeader eyebrow="Selected engineering work" title="Projects"
        summary="My work spans admissions analytics for high school counselors, developer tools, a piano-learning site for children, and graduate projects in machine learning." />
      {/* One grid, three to a row: DoReMeadow, the dashboards from work, then the tools and course projects.
          Each panel's own label says where it comes from, so the grid needs no visible heading. */}
      <section className="feature-chapter" aria-labelledby="feature-chapter-title">
        <h2 id="feature-chapter-title" className="projects-hidden-heading">Selected projects</h2>
        <div className="feature-grid">
          <DoReMeadowPanel project={byId('doremeadow')} />
          {workRows.map((entry) => <WorkFeature key={entry.id} project={byId(entry.id)} entry={entry} />)}
          {cards.map(({ id, ...card }) => <GalleryCard key={id} project={byId(id)} {...card} />)}
        </div>
      </section>

      <section className="projects-more" id="more-projects" tabIndex={-1} aria-labelledby="more-projects-title">
        <h2 id="more-projects-title">More projects</h2>
        <ul>
          {archive.map((project) => <MoreProjectCard key={project.id} project={project} />)}
        </ul>
      </section>
    </div>
  );
}

export function ProjectStudyPage() {
  const { projectId } = useParams();
  const { state } = useLocation();
  const from = (state as { from?: string; role?: string } | null) ?? {};
  const fromWork = from.from === 'work';
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!window.location.hash) heading.current?.focus({ preventScroll: true });
  }, [projectId]);
  useProjectHashTarget();
  const project = projects.find(({ id }) => id === projectId);
  usePageTitle(project?.title ?? 'Project not found');

  if (!project) {
    return (
      <section className="portfolio-content projects-page">
        <PageHeader size="detail" title="Project not found"
          back={<Link className="page-back" to="/projects"><FiArrowLeft aria-hidden="true" /> Back to Projects</Link>} />
      </section>
    );
  }

  const workEntry = workRows.find(({ id }) => id === project.id);
  const eyebrow = workEntry?.label
    ?? cards.find(({ id }) => id === project.id)?.label
    ?? courseLabel(project)
    ?? (project.id === 'doremeadow' ? 'Personal project' : undefined);
  const back = fromWork
    ? <Link className="page-back" to={`/experience#${from.role ?? workRoleId}`}><FiArrowLeft aria-hidden="true" /> Back to Work</Link>
    : <BackLink className="page-back" fallback={{ to: projectHref(project.id), label: 'Projects' }} />;
  // A logo stands in for the title where the project has one; the work projects have wordmarks.
  const title = project.logo
    ? <img className="projects-study-logo" src={project.logo} alt={project.title} width={862} height={180} />
    : workEntry ? <span className="work-wordmark">{project.title}</span>
    : project.title;
  const liveDemo = project.demoId && getExperiment(project.demoId);
  const content = caseStudies[project.id] ?? { lead: project.description, overview: project.highlights.join('. ') + '.' };

  return (
    <article className={`portfolio-content projects-page projects-study${liveDemo ? ' projects-study--demo' : ''}`} style={studyAccent(project.id)}>
      <PageHeader size="detail" titleRef={heading} back={back} eyebrow={eyebrow} title={title} />
      <ProjectCaseStudy project={project} content={content} tags={<ProjectTags project={project} />}
        demo={liveDemo ? <ProjectDemo id={liveDemo} /> : undefined}
        actions={<ProjectActions project={project} fromWork={fromWork} />} />
    </article>
  );
}
