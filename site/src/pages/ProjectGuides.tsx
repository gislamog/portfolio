import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import './ProjectGuides.css';

// A short "how it works" under a project's summary: one illustration, three steps,
// and a few decisions. Examples are made up; no company, client, or internal figures.

const art = (path: string) => `${import.meta.env.BASE_URL}images/projects/${path}`;

export const guideProjects = new Set(['git-worktrees']);

type Step = { title: string; text: string };

function HowItWorks({ src, alt, steps }: { src: string; alt: string; steps: Step[] }) {
  return (
    <section className="panel guide-panel" aria-labelledby="guide-how">
      <h2 id="guide-how">How it works</h2>
      <img className="guide-art" src={src} alt={alt} loading="lazy" />
      <ol className="guide-steps">
        {steps.map(({ title, text }) => (
          <li key={title}><strong>{title}</strong><span>{text}</span></li>
        ))}
      </ol>
    </section>
  );
}

function Decisions({ items, children }: { items: string[]; children?: ReactNode }) {
  return (
    <section className="panel guide-panel" aria-labelledby="guide-decisions">
      <h2 id="guide-decisions">Decisions behind it</h2>
      <ul className="guide-decisions" style={{ '--cols': items.length % 3 === 0 ? 3 : 2 } as CSSProperties}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
      {children}
    </section>
  );
}

export function ProjectGuide({ id, accessHref }: { id: string; accessHref?: string }) {
  if (id === 'git-worktrees') {
    return (
      <div className="guide">
        <HowItWorks src={art('git-worktrees/routing.svg')}
          alt="A browser request goes to Caddy, which sends self-contained apps to their own dev server and fragment apps to nginx, which serves a mirror folder of worktree code and the shared checkout. A registry file generates both configs."
          steps={[
            { title: 'Each branch gets a folder', text: 'git worktree add checks out a second branch next to the first.' },
            { title: 'One command gives it a hostname', text: 'The script picks a free port, names the site after the branch, and reloads the proxy.' },
            { title: 'Caddy routes the request', text: 'Apps that run on their own get a dev server. PHP apps that need the shared codebase are served by nginx from a folder of symlinks.' },
          ]} />
        <Decisions items={[
          'One registry file lists every running branch. Both proxy configs are generated from it and never edited by hand.',
          'The nginx config is tested before anything reloads, so a bad config can’t take the other branches down.',
          'The login cookie is set on the parent domain, so one login works on every branch.',
          'The mirror folder is only symlinks, so the large shared codebase is never copied.',
        ]}>
          <div className="guide-skills">
            <p>Both setups are written up as skills an AI coding agent can follow:</p>
            <ul>
              <li><code>worktree-creation-self-contained</code></li>
              <li><code>worktree-creation-fragment</code></li>
            </ul>
            {accessHref && <Link className="button" to={accessHref}>Request access to the skills <FiArrowRight aria-hidden="true" /></Link>}
          </div>
        </Decisions>
      </div>
    );
  }

  return null;
}
