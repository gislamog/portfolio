import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiActivity, FiBarChart2, FiCheckCircle, FiArrowRight, FiTool } from 'react-icons/fi';
import { SiPosthog } from 'react-icons/si';
import { experience } from '../data/experience';
import { projectHref } from '../data/projects';
import { jobId } from '../data/rails';
import './ExperiencePage.css';

const roleIds = experience.map(jobId);

const metrics = [
  { value: '1,700+', label: 'Playwright tests' },
  { value: '78', label: 'Selectivity by Quintiles tests' },
  { value: '14,875', label: 'Applications validated' },
  { value: '8', label: 'Analytics visualization refactors' },
];

function WorkImage({ image }: { image: string }) {
  return (
    <img
      className="work-role-image"
      src={`${import.meta.env.BASE_URL}images/work/${image}`}
      alt=""
      width={1254}
      height={1254}
      decoding="async"
    />
  );
}

function SelectedWork() {
  return (
    <section className="work-selected" id="edtech-engineering" tabIndex={-1} aria-labelledby="work-selected-title">
      <h3 id="work-selected-title">Selected engineering work</h3>
      <div className="work-case-studies">
        <section>
          <h4><FiBarChart2 aria-hidden="true" /> Feature development and technical ownership</h4>
          <p>
            Led <strong>Selectivity by Quintiles</strong> from requirements through release with leadership,
            Product, and Support. The feature groups applications, admissions, and enrollments by selectivity and GPA quintile.
          </p>
          <p>
            Built a <strong>custom chart</strong> pairing stacked bars with GPA and course-rigor ranges.
            Selectivity filters dim unmatched bars while the detail table applies all filters.
            Source-data validation uncovered <strong>two handoff errors</strong>.
          </p>
          <Link className="portfolio-pill work-project-link" to={projectHref('academic-quintiles')}>View the Selectivity by Quintiles project <FiArrowRight aria-hidden="true" /></Link>
        </section>
        <section>
          <h4><FiCheckCircle aria-hidden="true" /> Test automation and quality engineering</h4>
          <p>
            Made multi-user tests repeatable with separate sign-ins and isolated data.
            Internal APIs reset test organizations without direct database access.
            Plan Sharing tests caught <strong>12 defects</strong> before release.
          </p>
          <p>
            Tested Selectivity by Quintiles calculations, filters, expansion controls, and table behavior.
            Checked the browser results against application records.
          </p>
        </section>
        <section>
          <h4><FiActivity aria-hidden="true" /> Production debugging across the stack</h4>
          <p>
            Traced rendering errors, type mismatches, and data mutations through the UI, API, and database using
            <strong className="work-inline-brand"><SiPosthog aria-hidden="true" />PostHog</strong> replays, code review, and local reproduction.
            Fixed crashes caused by incomplete student data and verified deployments with live SQL queries.
          </p>
          <p>
            Shipped counselor-facing features and implemented redirects during the EdTech migration to Nuxt.
          </p>
        </section>
        <section>
          <h4><FiTool aria-hidden="true" /> Developer tooling for parallel branches</h4>
          <p>
            Built a <strong>Bash CLI</strong> that assigns each Git worktree a hostname and port.
            It generates proxy routes and Docker bind mounts so branches can run side by side.
          </p>
          <Link className="portfolio-pill work-project-link" to={projectHref('git-worktrees')}>View the Git worktree tooling project <FiArrowRight aria-hidden="true" /></Link>
        </section>
      </div>
    </section>
  );
}

const currentTechnologies = ['Nuxt', 'Vue', 'Playwright', 'PHP', 'Docker'];

function formatPeriod(period: string) {
  return period.replace(' to ', ' – ');
}

export function ExperiencePage() {
  const { hash, key } = useLocation();
  const page = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLOListElement>(null);
  const stops = useRef<number[]>([]);
  const [activeRole, setActiveRole] = useState(0);

  useLayoutEffect(() => {
    const viewport = page.current?.closest<HTMLElement>('.app-viewport');
    const rail = timeline.current;
    const sections = Array.from(page.current?.querySelectorAll<HTMLElement>('.work-role-card') ?? []);
    if (!viewport || !rail || !sections.length) return;

    let frame = 0;
    let nodes: number[] = [];
    let markerPosition = -1;
    let selected = -1;

    function updateActive() {
      const y = viewport!.scrollTop;
      const positions = stops.current;
      let current = 0;
      while (current + 1 < positions.length && y + 1 >= positions[current + 1]) current++;
      if (current !== selected) {
        selected = current;
        setActiveRole(current);
      }

      const next = current + 1;
      let position = nodes[current];
      if (next < positions.length) {
        const travel = Math.min(150, (positions[next] - positions[current]) * 0.6);
        const remaining = positions[next] - y;
        if (travel > 0 && remaining < travel) {
          position += (nodes[next] - position) * (1 - remaining / travel);
        }
      }
      if (position !== markerPosition) {
        rail!.style.setProperty('--marker-y', `${position}px`);
        markerPosition = position;
      }
    }

    function measure() {
      const viewportTop = viewport!.getBoundingClientRect().top;
      const offset = Math.min(110, viewport!.clientHeight * 0.15);
      const desired = sections.map((section) => section.getBoundingClientRect().top - viewportTop + viewport!.scrollTop - offset);
      const last = desired[desired.length - 1];
      const max = Math.max(0, viewport!.scrollHeight - viewport!.clientHeight);
      // Keep short roles individually reachable when their natural scroll targets extend past the page end.
      const span = last - desired[1];
      const firstEarlier = Math.max(0, Math.min(desired[1], max - Math.min(span, viewport!.clientHeight * 0.36)));
      const end = Math.min(last, max);
      const scale = span > 0 ? Math.max(0, (end - firstEarlier) / span) : 0;
      stops.current = [0, ...desired.slice(1).map((top) => firstEarlier + (top - desired[1]) * scale)];

      const railTop = rail!.getBoundingClientRect().top;
      nodes = Array.from(rail!.children, (node) => {
        const { top, height } = node.getBoundingClientRect();
        return top - railTop + height / 2;
      });
      rail!.style.setProperty('--thread-start', `${nodes[0]}px`);
      rail!.style.setProperty('--thread-end', `${rail!.offsetHeight - nodes[nodes.length - 1]}px`);
      updateActive();
    }

    function onScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateActive();
      });
    }

    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(rail);
    for (const section of sections) resize.observe(section);
    const footer = viewport.querySelector('footer');
    if (footer) resize.observe(footer);
    viewport.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      viewport.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const viewport = page.current?.closest<HTMLElement>('.app-viewport');
    const target = document.getElementById(id);
    if (!viewport || !target || !page.current?.contains(target)) return;

    const frame = requestAnimationFrame(() => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior = reduce ? 'instant' : 'smooth';
      const index = roleIds.indexOf(id);
      target.focus({ preventScroll: true });
      if (index < 0) target.scrollIntoView({ behavior, block: 'start' });
      else viewport.scrollTo({ top: stops.current[index], behavior });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return (
    <div className="portfolio-content work-page" ref={page}>
      <div className="work-layout">
        <aside className="work-sidebar" aria-label="Work experience">
          <header className="portfolio-section-intro work-intro">
            <p className="portfolio-eyebrow">Work Experience</p>
            <h1>Work</h1>
            <p className="portfolio-summary">Software development, QA, and production engineering across analytics and education.</p>
          </header>
          <nav aria-label="Experience timeline">
            <ol className="work-timeline" ref={timeline}>
              {experience.map((job, index) => (
                <li key={roleIds[index]} data-past={index < activeRole || undefined}>
                  <Link className="work-timeline-link" to={`#${roleIds[index]}`}
                    aria-current={activeRole === index ? 'location' : undefined}>
                    <WorkImage image={job.image} />
                    <span className="work-timeline-copy">
                      <strong>{job.company}</strong>
                      <span className="work-timeline-title">{job.title}</span>
                      <span className="work-timeline-period">{formatPeriod(job.period)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="work-details">
          {experience.map((job, index) => {
            const id = roleIds[index];
            const current = index === 0;
            const technologies = current ? currentTechnologies : job.stack?.filter((tech) => tech !== 'ASU');
            return (
              <article className="portfolio-card work-role-card" id={id} tabIndex={-1} key={id}
                aria-labelledby={`${id}-title`} data-active={activeRole === index || undefined}>
                <header className="work-role-heading">
                  <WorkImage image={job.image} />
                  <div>
                    <h2 id={`${id}-title`}>{job.company}</h2>
                    <p className="work-position">{job.title}</p>
                    <p className="work-meta">{current ? 'March 2025 – Present' : formatPeriod(job.period)} <span>{job.location}</span></p>
                  </div>
                  {current && <span className="work-current-status">Current</span>}
                </header>
                {current ? (
                  <>
                    <p className="work-overview">I build and validate EdTech features that support college counselors and reporting teams.</p>
                    <ul className="work-metrics" aria-label="Engineering outcomes">
                      {metrics.map(({ value, label }) => (
                        <li key={label}><strong>{value}</strong><span>{label}</span></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <ul className="work-history-highlights">
                    {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                )}
                {!!technologies?.length && (
                  <ul className="work-stack" aria-label="Technologies">
                    {technologies.map((tech) => <li className="portfolio-pill" key={tech}>{tech}</li>)}
                  </ul>
                )}
                {current && <SelectedWork />}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
