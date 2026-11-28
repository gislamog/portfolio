import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiChevronDown, FiMaximize2, FiX } from 'react-icons/fi';
import { demoHref, projectHref, projects, requestAccessHref, type Project } from '../data/projects';
import { projectStudies } from '../data/projectStudies';
import { ProjectGalleryPreview } from './ProjectGalleryPreview';
import { getExperiment, experiments } from '../data/explore';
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
const archive = projects.filter(({ id }) => id !== featured.id && !gallery.some((entry) => entry.id === id));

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

function ProjectActions({ project }: { project: Project }) {
  const accessHref = requestAccessHref(project);
  const liveDemo = project.demoId && getExperiment(project.demoId);
  return (
    <div className="projects-actions">
      {project.liveUrl && <a className="portfolio-pill" href={project.liveUrl}>Visit {project.title}</a>}
      {liveDemo && <Link className="portfolio-pill" to={demoHref(liveDemo)}>Try {experiments[liveDemo].title}</Link>}
      {projectStudies[project.id]?.report && <Link className="portfolio-pill" to="/explore/mcs-portfolio">Read MCS report</Link>}
      {accessHref && <Link className="portfolio-pill" to={accessHref}>Request repository access</Link>}
      {project.id === 'analytics-viz' && <Link className="portfolio-pill" to="/experience">Related experience</Link>}
    </div>
  );
}

function ProjectMedia({ project }: { project: Project }) {
  const captions = screenshotCaptions[project.id];
  const screenshots = project.images ?? (project.image ? [project.image] : []);
  const [index, setIndex] = useState(project.id === 'piano-pogo' ? 1 : 0);
  const dialog = useRef<HTMLDialogElement>(null);

  if (captions && screenshots.length) {
    return (
      <figure className="projects-media">
        <button className="projects-image-button" type="button" aria-label={`Enlarge ${captions[index]}`} onClick={() => dialog.current?.showModal()}>
          <img loading="lazy" src={screenshots[index]} alt={captions[index]} />
          <FiMaximize2 aria-hidden="true" />
        </button>
        <figcaption aria-live="polite">{captions[index]}</figcaption>
        {screenshots.length > 1 && (
          <div className="projects-gallery-controls" aria-label="Choose screenshot" role="group">
            {captions.map((caption, i) => (
              <button key={caption} type="button" aria-label={caption} aria-pressed={index === i} onClick={() => setIndex(i)}>{i + 1}</button>
            ))}
          </div>
        )}
        <dialog ref={dialog} className="projects-image-dialog" aria-label={`${project.title} screenshots`}>
          <button type="button" aria-label="Close screenshot" onClick={() => dialog.current?.close()}><FiX aria-hidden="true" /></button>
          <img loading="lazy" src={screenshots[index]} alt={captions[index]} />
          <div className="projects-dialog-caption">
            {screenshots.length > 1 && (
              <button type="button" aria-label="Previous screenshot" onClick={() => setIndex((i) => (i + screenshots.length - 1) % screenshots.length)}>
                <FiArrowLeft aria-hidden="true" />
              </button>
            )}
            <span aria-live="polite">{captions[index]} ({index + 1} of {screenshots.length})</span>
            {screenshots.length > 1 && (
              <button type="button" aria-label="Next screenshot" onClick={() => setIndex((i) => (i + 1) % screenshots.length)}>
                <FiArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </dialog>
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
  return <ul className="projects-tags" aria-label="Technologies and topics">{project.tags.map((tag) => <li className="portfolio-pill portfolio-pill--static" key={tag}>{tag}</li>)}</ul>;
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
          {tags.map((tag) => <li className="portfolio-pill portfolio-pill--static" key={tag}>{tag}</li>)}
        </ul>
        <div className="projects-card-actions">
          <Link className="projects-card-link" to={`/projects/${project.id}`} aria-label={`View case study: ${project.title}`}>
            View case study <FiArrowRight aria-hidden="true" />
          </Link>
          {demo && <Link className="projects-demo-link" to={demoHref(demo)} aria-label={`Try demo: ${project.title}`}>Try demo</Link>}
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
            <p>A production dashboard that compares application, admission, and enrollment patterns across GPA quintiles.</p>
            <ProjectTags project={featured} />
          </div>
        </div>
        <article className="portfolio-card projects-featured" id={featured.id} tabIndex={-1} aria-labelledby={`${featured.id}-title`}>
          <Link className="projects-featured-link" to={`/projects/${featured.id}`} aria-label={`View case study: ${featured.title}`}>
            <ProjectGalleryPreview project={featured} />
            <span>View case study <FiArrowRight aria-hidden="true" /></span>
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
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [projectId]);
  const project = projects.find(({ id }) => id === projectId);
  const study = project ? projectStudies[project.id] : undefined;

  if (!project) {
    return <section className="portfolio-content projects-page"><h1>Case study unavailable</h1><Link className="portfolio-pill" to="/projects">Browse projects</Link></section>;
  }

  return (
    <article className="portfolio-content projects-page projects-study">
      <Link className="projects-back" to={projectHref(project.id)}><FiArrowLeft aria-hidden="true" /> Back to Projects</Link>
      <header className="portfolio-section-intro">
        <p className="portfolio-eyebrow">Engineering Case Study</p>
        <h1 ref={heading} tabIndex={-1}>{project.title}</h1>
        <p className="portfolio-summary">{study?.summary ?? project.description}</p>
      </header>
      <div className={`portfolio-card projects-study-overview${project.images?.length || project.image ? "" : " projects-study-overview--text"}`}>
        <div>
          {study ? (
            <>
              <h2>My contribution</h2>
              <p>{study.role}</p>
            </>
          ) : (
            <>
              <h2>Project highlights</h2>
              <ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          )}
          <ProjectTags project={project} />
          <ProjectActions project={project} />
        </div>
        <ProjectMedia key={project.id} project={project} />
      </div>
      {study && (
        <div className="projects-study-sections">
          {study.sections.map(({ title, text }) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      )}
    </article>
  );
}
