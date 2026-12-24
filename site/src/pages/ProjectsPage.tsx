import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiBriefcase, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { experience, jobId } from '../data/experience';
import { demoHref, projectHref, projects, requestAccessHref, type Project } from '../data/projects';
import { projectStudies } from '../data/projectStudies';
import { caseStudies } from '../data/caseStudies';
import { ProjectGalleryPreview } from './ProjectGalleryPreview';
import { DoReMeadowPanel } from './DoReMeadowPanel';
import { WorkFeature, type WorkEntry } from './WorkFeature';
import { MoreProjectVisual } from './MoreProjectVisual';
import { DepartmentReportingStudy } from './DepartmentReportingStudy';
import { AcademicOutcomeStudy } from './AcademicOutcomeStudy';
import { ProjectCaseStudy } from './ProjectCaseStudy';
import { TagPill } from '../components/technologyIcons';
import { educationDocuments, getExperiment, experiments } from '../data/explore';
import { BackLink, backState } from '../components/BackLink';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { previewAlt } from './ProjectGalleryPreview';
import './ProjectsPage.css';
import './ProjectStudy.css';

type CardEntry = { id: string; description: string; tags: string[]; label?: string };

// After the DoReMeadow panel: the three dashboards from work, each in a row of its own,
// then the smaller tools and course projects. Every entry says what the project is, in the same voice.
const workRows: WorkEntry[] = [
  { id: 'academic-outcome-visualization', label: 'From work · Featured', accent: '#3b78b4',
    description: 'An interactive data visualization for comparing outcome distributions across academic groups.',
    fact: '78 Playwright end-to-end tests cover data accuracy and interaction behavior.',
    tags: ['Nuxt', 'Vue', 'Data Visualization'] },
  { id: 'analytics-viz', label: 'From work', accent: '#7a5fb5',
    description: 'A rebuild of a company’s analytics system from a legacy PHP app to Nuxt, as a developer and the QA lead.',
    fact: 'Planned and ran all testing, and checked the rebuilt calculations against the old system.',
    tags: ['Nuxt', 'PHP', 'Data Visualization'] },
  { id: 'departmental-data', label: 'From work', accent: '#2f9e88',
    description: 'Admissions reporting for a single school or program within a university, not only the university overall.',
    fact: '72 Vitest unit tests, with the layout checked in Chromium and Firefox.',
    tags: ['Nuxt', 'MySQL', 'Vitest'] },
];
const cards: CardEntry[] = [
  { id: 'git-worktrees', label: 'From work', description: 'A Bash CLI that runs several branches of a large app side by side, each with its own hostname and port.', tags: ['Git', 'nginx', 'Docker'] },
  { id: 'mcs-collision', description: 'A PyTorch model that predicts robot collisions from five distance sensors and a steering action.', tags: ['PyTorch', 'Machine Learning'] },
  { id: 'mcs-kmeans', description: 'A comparison of K-Means seeding strategies on 300 points, with a browser demo that runs them side by side.', tags: ['Python', 'Clustering'] },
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
const diagramProjects = new Set(['capstone']);
const shownIds = new Set(['doremeadow', ...workRows.map(({ id }) => id), ...cards.map(({ id }) => id)]);
const archive = projects.filter(({ id }) => !shownIds.has(id));
const byId = (id: string) => projects.find((project) => project.id === id)!;

const screenshotCaptions: Record<string, string[]> = {
  doremeadow: ['DoReMeadow home page with its paper meadow', 'Learn page with lessons that unlock in order', 'Games, each practicing one skill', 'Songs grouped from three notes to both hands'],
  'mcs-collision': ['Robot simulator with distance sensors', 'Collision prediction in the simulator', 'Robot steering interface'],
  'mcs-kmeans': ['K-means clustering experiment visualization'],
};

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

function ProjectActions({ project, fromWork }: { project: Project; fromWork: boolean }) {
  const accessHref = requestAccessHref(project);
  const liveDemo = project.demoId && getExperiment(project.demoId);
  const fromProject = backState(`/projects/${project.id}`, project.title);
  return (
    <div className="projects-actions">
      {project.liveUrl && <a className="paper-button" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Visit {project.title}</a>}
      {liveDemo && <Link className="paper-button" to={demoHref(liveDemo)} state={fromProject}>Try {experiments[liveDemo].title}</Link>}
      {projectStudies[project.id]?.report && <Link className="paper-button" to={educationDocuments['mcs-portfolio']} state={fromProject}>Read MCS report</Link>}
      {accessHref && <Link className="paper-button" to={accessHref}>Request repository access</Link>}
      {project.publicRepo && project.githubUrl && <a className="paper-button" href={project.githubUrl} target="_blank" rel="noopener noreferrer">View on GitHub</a>}
      {workProjects.has(project.id) && (fromWork
        ? <Link className="paper-button" to="/projects">Browse all projects <FiArrowRight aria-hidden="true" /></Link>
        : <Link className="paper-button" to={`/experience#${workRoleId}`}><FiBriefcase aria-hidden="true" /> See the EdTech role on the Work page</Link>)}
    </div>
  );
}

const SLIDE_MS = 5000;

function ProjectMedia({ project }: { project: Project }) {
  const captions = screenshotCaptions[project.id];
  const screenshots = project.images ?? (project.image ? [project.image] : []);
  const [index, setIndex] = useState(0);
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
    return (
      <figure className="projects-media">
        <img className="projects-study-image" src={project.image} alt={previewAlt[project.id] ?? project.title} loading="lazy" />
      </figure>
    );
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
          </div>
        </div>
      </div>
    </article>
  );
}

function MoreProjectCard({ project }: { project: Project }) {
  return (
    <Link className="paper-index" id={project.id} to={`/projects/${project.id}`}>
      <MoreProjectVisual id={project.id} image={project.images?.[0] ?? project.image} />
      <small>{project.courseCode ?? project.tags[0]}</small>
      <strong>{project.title}</strong>
      <FiArrowRight aria-hidden="true" />
    </Link>
  );
}

export function ProjectsPage() {
  usePageTitle('Projects');
  useProjectHashTarget();
  return (
    <div className="portfolio-content projects-page projects-index">
      <PageHeader eyebrow="Selected engineering work" title="Projects"
        summary="Features in production at an EdTech company, a piano-learning site for kids, and the course projects behind my master’s." />
      <DoReMeadowPanel project={byId('doremeadow')} />
      <section className="work-chapter" aria-labelledby="work-chapter-title">
        <h2 id="work-chapter-title">From work <small>EdTech company</small></h2>
        {workRows.map((entry, i) => <WorkFeature key={entry.id} project={byId(entry.id)} entry={entry} flip={i % 2 === 1} />)}
      </section>

      <section className="tools-chapter" aria-labelledby="tools-chapter-title">
        <h2 id="tools-chapter-title">Tools and course projects</h2>
        <div className="projects-gallery">
          {cards.map(({ id, ...card }) => <GalleryCard key={id} project={byId(id)} {...card} />)}
        </div>
      </section>

      <section className="projects-more" id="more-projects" tabIndex={-1} aria-labelledby="more-projects-title">
        <h2 id="more-projects-title">More projects</h2>
        <ul>
          {archive.map((project) => <li key={project.id}><MoreProjectCard project={project} /></li>)}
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
    heading.current?.focus({ preventScroll: true });
  }, [projectId]);
  const project = projects.find(({ id }) => id === projectId);
  const study = project ? projectStudies[project.id] : undefined;
  usePageTitle(project?.title ?? 'Project not found');

  if (!project) {
    return (
      <section className="portfolio-content projects-page">
        <PageHeader size="detail" title="Project not found"
          back={<Link className="page-back" to="/projects"><FiArrowLeft aria-hidden="true" /> Back to Projects</Link>} />
      </section>
    );
  }

  const hasMedia = !!(project.images?.length || project.image || diagramProjects.has(project.id));
  const eyebrow = workProjects.has(project.id) ? 'Work project' : 'Project';
  const back = fromWork
    ? <Link className="page-back" to={`/experience#${from.role ?? workRoleId}`}><FiArrowLeft aria-hidden="true" /> Back to Work</Link>
    : <BackLink className="page-back" fallback={{ to: projectHref(project.id), label: 'Projects' }} />;

  const tags = <ProjectTags project={project} />;

  if (project.id === 'academic-outcome-visualization') {
    return (
      <article className="portfolio-content projects-page projects-study" style={studyAccent(project.id)}>
        <PageHeader size="detail" titleRef={heading} back={back} eyebrow={eyebrow} title={project.title} />
        <AcademicOutcomeStudy tags={tags} actions={<ProjectActions project={project} fromWork={fromWork} />} />
      </article>
    );
  }

  if (project.id === 'departmental-data') {
    return (
      <article className="portfolio-content projects-page projects-study" style={studyAccent(project.id)}>
        <PageHeader size="detail" titleRef={heading} back={back} eyebrow={eyebrow} title={project.title} />
        <DepartmentReportingStudy tags={tags} actions={<ProjectActions project={project} fromWork={fromWork} />} />
      </article>
    );
  }

  const content = caseStudies[project.id];
  if (content) {
    return (
      <article className="portfolio-content projects-page projects-study" style={studyAccent(project.id)}>
        <PageHeader size="detail" titleRef={heading} back={back} eyebrow={eyebrow} title={project.title} />
        <ProjectCaseStudy project={project} content={content} tags={tags}
          media={hasMedia ? <ProjectMedia key={project.id} project={project} /> : undefined}
          actions={<ProjectActions project={project} fromWork={fromWork} />} />
      </article>
    );
  }

  // Only the title sits above; what it is, the points, tags, and media share one panel.
  // Projects without screenshots or a diagram put their tags and links in a side column,
  // as the Education and Explore reading pages do.
  return (
    <article className="portfolio-content projects-page projects-study" style={studyAccent(project.id)}>
      <PageHeader size="detail" titleRef={heading} back={back} eyebrow={eyebrow} title={project.title} />
      <div className={`panel projects-showcase${hasMedia ? '' : ' projects-showcase--text'}`}>
        <div className="projects-showcase-copy">
          <p className="projects-showcase-lead">{study?.summary ?? project.description}</p>
          <ul className="projects-showcase-points">
            {(study?.points ?? project.highlights).map((point) => <li key={point}>{point}</li>)}
          </ul>
          {hasMedia && <ProjectActions project={project} fromWork={fromWork} />}
        </div>
        {hasMedia ? (
          <div className="projects-showcase-media">
            <ProjectMedia key={project.id} project={project} />
            {tags}
          </div>
        ) : (
          <div className="projects-showcase-side">
            <ProjectActions project={project} fromWork={fromWork} />
            {tags}
          </div>
        )}
      </div>
    </article>
  );
}
