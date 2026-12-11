import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiBarChart2, FiArrowRight, FiFolder, FiRefreshCw, FiTool } from 'react-icons/fi';
import playwrightLogo from '../assets/brands/playwright.png';
import { TagPill } from '../components/technologyIcons';
import { experience, jobId, type FocusArea } from '../data/experience';
import { usePageTitle } from '../hooks/usePageTitle';
import './ExperiencePage.css';

const roleIds = experience.map(jobId);

function WorkImage({ image }: { image: string }) {
  return (
    <img
      className="work-role-image"
      src={`${import.meta.env.BASE_URL}images/work/${image}`}
      alt=""
      width={380}
      height={380}
      decoding="async"
    />
  );
}

const focusIcons = { analytics: FiBarChart2, rebuild: FiRefreshCw, tooling: FiTool };

function FocusIcon({ icon }: { icon: FocusArea['icon'] }) {
  if (icon === 'testing') return <img className="work-focus-logo" src={playwrightLogo} alt="" />;
  const Icon = focusIcons[icon];
  return <Icon aria-hidden="true" />;
}

function FocusAreas({ areas }: { areas: FocusArea[] }) {
  return (
    <section className="work-selected" aria-labelledby="work-focus-title">
      <h3 id="work-focus-title">What I work on</h3>
      <div className="work-case-studies">
        {areas.map(({ icon, title, text, points, links }) => (
          <section key={title}>
            <h4><FocusIcon icon={icon} /> {title}</h4>
            <p>{text}</p>
            {points && <ul className="work-focus-points">{points.map((point) => <li key={point}>{point}</li>)}</ul>}
            {links && (
              <div className="work-focus-links">
                <p className="work-focus-links-label"><FiFolder aria-hidden="true" /> More in Projects</p>
                {links.map(({ to, label }) => (
                  <Link className="portfolio-pill work-project-link" to={to} key={to} state={{ from: 'work', role: roleIds[0] }}>
                    {label} <FiArrowRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}

function formatPeriod(period: string) {
  return period.replace(' to ', ' – ');
}

export function ExperiencePage() {
  usePageTitle('Work');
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
            <p className="portfolio-eyebrow">Experience</p>
            <h1>Work</h1>
            <p className="portfolio-summary">Full-stack development and test automation, most recently on an analytics platform for schools.</p>
          </header>
          <nav aria-label="Experience timeline">
            <ol className="work-timeline" ref={timeline}>
              {experience.map((job, index) => (
                <li key={roleIds[index]} data-past={index < activeRole || undefined}>
                  <Link className="work-timeline-link" to={`#${roleIds[index]}`}
                    aria-current={activeRole === index ? 'location' : undefined}>
                    <WorkImage image={job.image} />
                    <span className="work-timeline-copy">
                      <strong>{job.title}</strong>
                      <span className="work-timeline-title">{job.company}</span>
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
            const technologies = job.stack;
            return (
              <article className="portfolio-card work-role-card" id={id} tabIndex={-1} key={id}
                aria-labelledby={`${id}-title`} data-active={activeRole === index || undefined}>
                <header className="work-role-heading">
                  <WorkImage image={job.image} />
                  <div>
                    <h2 id={`${id}-title`}>{job.title}</h2>
                    <p className="work-position">{job.company}</p>
                    <p className="work-meta">{formatPeriod(job.period)} <span>{job.location}</span></p>
                  </div>
                  {current && <span className="portfolio-pill portfolio-pill--static work-current-status">Current</span>}
                </header>
                <p className="work-overview">{job.summary}</p>
                {!!job.highlights?.length && (
                  <ul className="work-history-highlights">
                    {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                )}
                {!!technologies?.length && (
                  <ul className="work-stack" aria-label="Technologies">
                    {technologies.map((tech) => <TagPill tag={tech} key={tech} />)}
                  </ul>
                )}
                {job.focus && <FocusAreas areas={job.focus} />}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
