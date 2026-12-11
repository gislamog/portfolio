import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiBriefcase, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { experience, jobId } from '../data/experience';
import { demoHref, projectHref, projects, requestAccessHref, type Project } from '../data/projects';
import { projectStudies } from '../data/projectStudies';
import { ProjectGalleryPreview } from './ProjectGalleryPreview';
import { TagPill } from '../components/technologyIcons';
import { educationDocuments, getExperiment, experiments } from '../data/explore';
import { BackLink, backState } from '../components/BackLink';
import { usePageTitle } from '../hooks/usePageTitle';
import './ProjectsPage.css';

const featured = projects.find(({ id }) => id === 'academic-quintiles')!;
type CardEntry = { id: string; description: string; tags: string[]; label?: string };

// Index groups. Every card says what the project is, in the same voice.
const workList = [
  { id: 'departmental-data', description: 'Admissions reporting for a single school or program within a university, not only the university overall.' },
  { id: 'analytics-viz', description: 'A rebuild of a company’s analytics system from a legacy PHP app to Nuxt, as lead QA and a developer.' },
  { id: 'git-worktrees', description: 'A Bash CLI that runs several branches of a large app side by side, each with its own hostname and port.' },
];
// Personal and course projects share one gallery; each card's label says which it is.
const otherProjects: CardEntry[] = [
  { id: 'piano-pogo', label: 'Personal project', description: 'A piano-learning game for kids, with a lesson roadmap for reading notes, six mini games, and a daily challenge.', tags: ['JavaScript', 'Game'] },
  { id: 'mcs-collision', description: 'A PyTorch model that predicts robot collisions from five distance sensors and a steering action.', tags: ['PyTorch', 'Machine Learning'] },
  { id: 'mcs-kmeans', description: 'A comparison of K-Means seeding strategies on 300 points, with a browser demo that runs them side by side.', tags: ['Python', 'Clustering'] },
  { id: 'capstone', description: 'A React and Spring Boot platform for a healthcare consulting client, replacing Word-and-email assessments with scheduling and role-based access.', tags: ['React', 'Spring Boot'] },
  { id: 'mcs-crypto', description: 'Hashing, RSA encryption, and image steganography, rebuilt as small experiments.', tags: ['C#', 'RSA', 'Hashing'] },
];
const workProjects = new Set(['academic-quintiles', 'departmental-data', 'analytics-viz', 'git-worktrees']);
const diagramProjects = new Set(['git-worktrees', 'capstone']);
const shownIds = new Set([featured.id, ...workList.map(({ id }) => id), ...otherProjects.map(({ id }) => id)]);
const archive = projects.filter(({ id }) => !shownIds.has(id));
const byId = (id: string) => projects.find((project) => project.id === id)!;

const screenshotCaptions: Record<string, string[]> = {
  'academic-quintiles': ['Selectivity by Quintiles overview', 'Selectivity filters applied to the charts', 'Quintile application details'],
  'piano-pogo': ['Piano Pogo home screen', 'Lesson roadmap with current, completed, and locked lessons', 'Mini-games with best scores and a daily challenge', 'Song selection screen'],
  'mcs-collision': ['Robot simulator with distance sensors', 'Collision prediction in the simulator', 'Robot steering interface'],
  'mcs-kmeans': ['K-means clustering experiment visualization'],
};

function useProjectHashTarget() {
  const { hash, key } = useLocation();
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const archive = target.closest<HTMLDetailsElement>('details.projects-more');
    if (archive && target !== archive) archive.open = true;
    const frame = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);
}

const workRoleId = jobId(experience[0]);

function ProjectActions({ project, fromWork }: { project: Project; fromWork: boolean }) {
  const accessHref = requestAccessHref(project);
  const liveDemo = project.demoId && getExperiment(project.demoId);
  const fromProject = backState(`/projects/${project.id}`, project.title);
  return (
    <div className="projects-actions">
      {project.liveUrl && <a className="portfolio-pill" href={project.liveUrl}>Visit {project.title}</a>}
      {liveDemo && <Link className="portfolio-pill" to={demoHref(liveDemo)} state={fromProject}>Try {experiments[liveDemo].title}</Link>}
      {projectStudies[project.id]?.report && <Link className="portfolio-pill" to={educationDocuments['mcs-portfolio']} state={fromProject}>Read MCS report</Link>}
      {accessHref && <Link className="portfolio-pill" to={accessHref}>Request repository access</Link>}
      {workProjects.has(project.id) && (fromWork
        ? <Link className="portfolio-pill" to="/projects">Browse all projects <FiArrowRight aria-hidden="true" /></Link>
        : <Link className="portfolio-pill" to={`/experience#${workRoleId}`}><FiBriefcase aria-hidden="true" /> See the EdTech role on the Work page</Link>)}
    </div>
  );
}

const SLIDE_MS = 5000;

function ProjectMedia({ project }: { project: Project }) {
  const captions = screenshotCaptions[project.id];
  const screenshots = project.images ?? (project.image ? [project.image] : []);
  const [index, setIndex] = useState(project.id === 'piano-pogo' ? 1 : 0);
  const [paused, setPaused] = useState(false);
  const count = screenshots.length;
  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);

  useEffect(() => {
    if (paused || count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearInterval(timer);
  }, [paused, count, index]);

  if (captions && count) {
    return (
      <figure className="projects-media">
        <div className="projects-carousel" aria-roledescription="carousel" aria-label={`${project.title} screenshots`}
          onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <div className="projects-carousel-track">
            {screenshots.map((src, i) => (
              <img key={src} src={src} alt={captions[i]} aria-hidden={i !== index} data-active={i === index || undefined}
                loading={i === index ? 'eager' : 'lazy'} />
            ))}
          </div>
          {count > 1 && (
            <>
              <button className="projects-carousel-arrow projects-carousel-arrow--prev" type="button" aria-label="Previous screenshot" onClick={() => step(-1)}>
                <FiChevronLeft aria-hidden="true" />
              </button>
              <button className="projects-carousel-arrow projects-carousel-arrow--next" type="button" aria-label="Next screenshot" onClick={() => step(1)}>
                <FiChevronRight aria-hidden="true" />
              </button>
              <div className="projects-carousel-dots" role="group" aria-label="Choose screenshot">
                {captions.map((caption, i) => (
                  <button key={caption} type="button" aria-label={caption} aria-pressed={index === i} onClick={() => setIndex(i)} />
                ))}
              </div>
            </>
          )}
        </div>
        <figcaption aria-live="polite">{captions[index]}</figcaption>
      </figure>
    );
  }

  if (project.id === 'git-worktrees') {
    return (
      <figure className="projects-diagram">
        <figcaption>How local branches stay isolated</figcaption>
        <div className="portfolio-pill portfolio-pill--static">Bash CLI generates routes and mounts</div>
        <div className="projects-diagram-branches">
          <div><strong>Frontend worktree</strong><span>Local hostname → Caddy → branch port</span></div>
          <div><strong>PHP worktree</strong><span>Local hostname → nginx → branch application</span></div>
        </div>
        <p className="projects-diagram-note">Docker mounts the branch directories and generated proxy configuration. Symlinks keep the larger application tree shared.</p>
      </figure>
    );
  }

  if (project.id === 'capstone') {
    return (
      <figure className="projects-diagram">
        <figcaption>Assignment workflow</figcaption>
        <ol className="projects-workflow">
          <li className="portfolio-pill portfolio-pill--static">Administrator assigns reviews</li>
          <li className="portfolio-pill portfolio-pill--static">Scheduling checks absences and conflicts</li>
          <li className="portfolio-pill portfolio-pill--static">Employee sees assigned work</li>
        </ol>
      </figure>
    );
  }

  if (project.image) {
    return <figure className="projects-media"><img className="projects-study-image" src={project.image} alt={project.title} loading="lazy" /></figure>;
  }

  return null;
}

function ProjectTags({ project }: { project: Project }) {
  return <ul className="projects-tags" aria-label="Technologies and topics">{project.tags.map((tag) => <TagPill tag={tag} key={tag} />)}</ul>;
}

function GalleryCard({ project, description, tags, label }: {
  project: Project;
  description: string;
  tags: string[];
  label?: string;
}) {
  const cardLabel = label ?? project.courseCode;
  const demo = project.demoId && getExperiment(project.demoId);

  return (
    <article className={`portfolio-card projects-card projects-card--${project.id}`}
      id={project.id} tabIndex={-1} aria-labelledby={`${project.id}-title`}>
      <ProjectGalleryPreview project={project} />
      <div className="projects-card-copy">
        {cardLabel && <p className="projects-card-course">{cardLabel}</p>}
        <h3 id={`${project.id}-title`}>{project.title}</h3>
        <p>{description}</p>
        <ul className="projects-tags" aria-label="Technologies and topics">
          {tags.map((tag) => <TagPill tag={tag} key={tag} />)}
        </ul>
        <div className="projects-card-actions">
          <Link className="projects-card-link" to={`/projects/${project.id}`} aria-label={`View project: ${project.title}`}>
            View project <FiArrowRight aria-hidden="true" />
          </Link>
          {demo && <Link className="projects-demo-link" to={demoHref(demo)} state={backState(projectHref(project.id), 'Projects')} aria-label={`Try demo: ${project.title}`}>Try demo</Link>}
          {project.liveUrl && <a className="projects-demo-link" href={project.liveUrl}>Play game</a>}
        </div>
      </div>
    </article>
  );
}

export function ProjectsPage() {
  usePageTitle('Projects');
  useProjectHashTarget();
  return (
    <div className="portfolio-content projects-page projects-index">
      {/* Title on the background like every other page; the featured project is one panel. */}
      <header className="portfolio-section-intro projects-intro">
        <p className="portfolio-eyebrow">Selected engineering work</p>
        <h1>Projects</h1>
        <p className="portfolio-summary">Features in production at an EdTech company, a piano game for kids, and the course projects behind my master’s.</p>
      </header>
      <article className="portfolio-card projects-featured" id={featured.id} tabIndex={-1} aria-labelledby={`${featured.id}-title`}>
        <div className="projects-opening-feature">
          <p className="projects-feature-label">Featured project</p>
          <h2 id={`${featured.id}-title`}>{featured.title}</h2>
          <p>{featured.description}</p>
          <ProjectTags project={featured} />
        </div>
        <Link className="projects-featured-link" to={`/projects/${featured.id}`} aria-label={`View project: ${featured.title}`}>
          <ProjectGalleryPreview project={featured} />
          <span>View project <FiArrowRight aria-hidden="true" /></span>
        </Link>
      </article>

      <section className="projects-section" aria-labelledby="work-projects-title">
        <h2 id="work-projects-title">From work</h2>
        <ul className="projects-work-list">
          {workList.map(({ id, description }) => (
            <li key={id}>
              <Link id={id} to={`/projects/${id}`}>
                <strong>{byId(id).title}</strong>
                <span>{description}</span>
                <FiArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="projects-section" aria-labelledby="other-projects-title">
        <h2 id="other-projects-title">Personal and course projects</h2>
        <div className="projects-gallery projects-gallery--others">
          {otherProjects.map(({ id, ...card }) => <GalleryCard key={id} project={byId(id)} {...card} />)}
        </div>
      </section>

      <details className="projects-more" id="more-projects" tabIndex={-1}>
        <summary>More projects <FiChevronDown aria-hidden="true" /></summary>
        <ul>
          {archive.map((project) => (
            <li key={project.id}>
              <Link id={project.id} to={`/projects/${project.id}`}>{project.title} <FiArrowRight aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </details>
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
    heading.current?.focus({ preventScroll: true });
  }, [projectId]);
  const project = projects.find(({ id }) => id === projectId);
  const study = project ? projectStudies[project.id] : undefined;
  usePageTitle(project?.title ?? 'Project not found');

  if (!project) {
    return <section className="portfolio-content projects-page"><h1>Project not found</h1><Link className="portfolio-pill" to="/projects">Browse projects</Link></section>;
  }

  const hasMedia = !!(project.images?.length || project.image || diagramProjects.has(project.id));

  return (
    <article className={`portfolio-content projects-page projects-study projects-study-layout${hasMedia ? '' : ' projects-study-layout--text'}`}>
      <p className="projects-study-crumb">
        {fromWork
          ? <Link className="projects-back" to={`/experience#${from.role ?? workRoleId}`}><FiArrowLeft aria-hidden="true" /> Back to Work</Link>
          : <BackLink className="projects-back" fallback={{ to: projectHref(project.id), label: 'Projects' }} />}
        <span className="portfolio-eyebrow">{workProjects.has(project.id) ? 'Work project' : 'Project'}</span>
      </p>
      <header className="portfolio-section-intro projects-study-header">
        <h1 ref={heading} tabIndex={-1}>{project.title}</h1>
        <p className="portfolio-summary">{study?.summary ?? project.description}</p>
        <ProjectTags project={project} />
      </header>
      <div className="portfolio-card projects-study-body">
          {study ? (
            <>
              <section>
                <h2>My role</h2>
                <p>{study.role}</p>
              </section>
              {study.sections.map(({ title, text }) => (
                <section key={title}>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
            </>
          ) : (
            <section>
              <h2>Highlights</h2>
              <ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          )}
          <ProjectActions project={project} fromWork={fromWork} />
      </div>
      {hasMedia && (
        <div className="projects-study-aside">
          <ProjectMedia key={project.id} project={project} />
        </div>
      )}
    </article>
  );
}
