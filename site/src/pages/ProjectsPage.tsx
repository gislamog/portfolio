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
import './ProjectsPage.css';

const featured = projects.find(({ id }) => id === 'academic-quintiles')!;
const gallery = [
  { id: 'piano-pogo', description: 'A colorful piano-learning game that turns note reading into lessons and mini-games.', tags: ['JavaScript', 'Music education'] },
  { id: 'git-worktrees', description: 'Run parallel branches locally with isolated environments and automatic routing.', tags: ['Git', 'Docker', 'Bash'] },
  { id: 'mcs-collision', description: 'Predict robot collisions from five distance sensors and a steering action.', tags: ['PyTorch', 'Machine learning'] },
  { id: 'capstone', description: 'Replaced healthcare assessment documents and email with shared scheduling and role-based access.', tags: ['React', 'Spring Boot'] },
  { id: 'mcs-kmeans', description: 'Explore how centroid initialization changes the clusters a model finds.', tags: ['Python', 'Clustering'] },
  { id: 'mcs-crypto', description: 'Small experiments with hashing, RSA encryption, and hiding messages in images.', tags: ['C#', 'RSA', 'Hashing'] },
];
const workProjects = new Set(['academic-quintiles', 'departmental-data', 'analytics-viz', 'git-worktrees']);
const diagramProjects = new Set(['git-worktrees', 'capstone']);
const shown = (id: string) => id === featured.id || gallery.some((entry) => entry.id === id);
const moreWork = projects.filter(({ id }) => workProjects.has(id) && !shown(id));
const archive = projects.filter(({ id }) => !workProjects.has(id) && !shown(id));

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

function GalleryCard({ project, description, tags }: {
  project: Project;
  description: string;
  tags: string[];
}) {
  const demo = project.demoId && getExperiment(project.demoId);

  return (
    <article className={`portfolio-card projects-card projects-card--${project.id}`}
      id={project.id} tabIndex={-1} aria-labelledby={`${project.id}-title`}>
      <ProjectGalleryPreview project={project} />
      <div className="projects-card-copy">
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
  useProjectHashTarget();
  return (
    <div className="portfolio-content projects-page projects-index">
      <div className="projects-opening">
        <div className="portfolio-card projects-opening-copy">
          <header className="portfolio-section-intro">
            <p className="portfolio-eyebrow">Selected engineering work</p>
            <h1>Projects</h1>
            <p className="portfolio-summary">Production features, independent applications, and interactive experiments.</p>
          </header>
          <div className="projects-opening-feature">
            <p className="projects-feature-label">Featured project</p>
            <h2 id={`${featured.id}-title`}>{featured.title}</h2>
            <p>{featured.description}</p>
            <ProjectTags project={featured} />
          </div>
        </div>
        <article className="portfolio-card projects-featured" id={featured.id} tabIndex={-1} aria-labelledby={`${featured.id}-title`}>
          <Link className="projects-featured-link" to={`/projects/${featured.id}`} aria-label={`View project: ${featured.title}`}>
            <ProjectGalleryPreview project={featured} />
            <span>View project <FiArrowRight aria-hidden="true" /></span>
          </Link>
        </article>
      </div>

      <section className="projects-section" aria-labelledby="project-gallery-title">
        <h2 id="project-gallery-title">Project gallery</h2>
        <div className="projects-gallery">
          {gallery.map(({ id, description, tags }) => (
            <GalleryCard key={id} project={projects.find((project) => project.id === id)!} description={description} tags={tags} />
          ))}
        </div>
      </section>

      <section className="projects-section" aria-labelledby="more-work-title">
        <h2 id="more-work-title">More work projects</h2>
        <ul className="projects-work-list">
          {moreWork.map((project) => (
            <li key={project.id}>
              <Link id={project.id} to={`/projects/${project.id}`}>
                <strong>{project.title}</strong>
                <span>{project.description}</span>
                <FiArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <details className="projects-more" id="more-projects" tabIndex={-1}>
        <summary>More experiments <FiChevronDown aria-hidden="true" /></summary>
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
