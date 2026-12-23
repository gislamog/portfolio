import { useState, type ReactNode } from 'react';
import type { Project } from '../data/projects';
import type { CaseStudyContent } from '../data/caseStudies';
import uiSkillArt from '../assets/projects/ui-refinement-skill.svg';
import { MoreProjectVisual } from './MoreProjectVisual';
import { AnalyticsDashboardPreview } from './AnalyticsDashboardPreview';
import './DepartmentReportingStudy.css';
import './ProjectCaseStudy.css';

const routingModes = {
  standalone: {
    label: 'Self-contained app', branch: 'new-dashboard', port: 3002,
    hostname: 'new-dashboard.localhost', server: 'Dev server', destination: 'Full worktree',
    explanation: 'Caddy forwards the branch hostname straight to its dedicated development server. The server runs from that branch’s complete checkout.',
  },
  fragment: {
    label: 'PHP fragment app', branch: 'fix-nav-bug', port: 8082,
    hostname: 'fix-nav-bug.localhost', server: 'nginx', destination: 'Symlink mirror',
    explanation: 'Caddy forwards to nginx. The generated server configuration points nginx to the branch’s mirror, which combines changed files with the shared application.',
  },
} as const;

function WorktreeRouting() {
  const [mode, setMode] = useState<keyof typeof routingModes>('standalone');
  const route = routingModes[mode];
  return (
    <figure className="worktree-routing">
      <div className="worktree-routing-header">
        <h3>Route a branch</h3>
      </div>
      <div className="worktree-modes" role="group" aria-label="Application type">
        {Object.entries(routingModes).map(([key, value]) => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key as keyof typeof routingModes)}>{value.label}</button>
        ))}
      </div>
      <div className="worktree-browser">
        <span aria-hidden="true" className="worktree-browser-dots"><i /><i /><i /></span>
        <code>https://{route.hostname}</code>
      </div>
      <div className="worktree-route" aria-live="polite">
        <div><span>Reverse proxy</span><strong>Caddy</strong></div>
        <span className="worktree-arrow" aria-hidden="true">→</span>
        <div><span>:{route.port}</span><strong>{route.server}</strong></div>
        <span className="worktree-arrow" aria-hidden="true">→</span>
        <div><span>{route.branch}</span><strong>{route.destination}</strong></div>
      </div>
      {mode === 'fragment' && <div className="worktree-mirror"><span>Changed files → branch checkout</span><span>Remaining files → shared checkout</span></div>}
      <div className="worktree-registry">
        <div><strong>registry.json</strong><small>Generates proxy configuration</small></div>
        <code>{route.branch}</code><code>:{route.port}</code>
      </div>
      <figcaption>{route.explanation}</figcaption>
    </figure>
  );
}

function ProjectSnapshot({ project, snapshot }: { project: Project; snapshot: NonNullable<CaseStudyContent['snapshot']> }) {
  return (
    <figure className="case-snapshot">
      <figcaption>{snapshot.label}</figcaption>
      <MoreProjectVisual id={project.id} image={project.image} />
      <div className="case-snapshot-flow">
        <div><span>Input</span><strong>{snapshot.input}</strong></div>
        <span className="case-snapshot-arrow" aria-hidden="true">→</span>
        <div><span>Result</span><strong>{snapshot.output}</strong></div>
      </div>
    </figure>
  );
}

export function ProjectCaseStudy({ project, content, media, tags, actions }: {
  project: Project;
  content: CaseStudyContent;
  media?: ReactNode;
  tags: ReactNode;
  actions: ReactNode;
}) {
  const preview = project.id === 'git-worktrees' ? <WorktreeRouting />
    : project.id === 'analytics-viz' ? <AnalyticsDashboardPreview />
    : project.id === 'ui-refinement-skill' ? <figure className="projects-media"><img className="projects-study-image" src={uiSkillArt} alt="A website with annotated design review notes and a prioritized roadmap checklist" /></figure>
    : content.snapshot ? <ProjectSnapshot project={project} snapshot={content.snapshot} /> : media;

  return (
    <div className="panel department-study case-study">
      <div className="department-overview">
        <div className="department-intro">
          <p className="department-lead">{content.lead}</p>
          <p>{content.overview}</p>
          {content.metric && <div className="department-validation"><strong>{content.metric.value}</strong><span>{content.metric.description}</span></div>}
          {tags}
          {actions}
        </div>
        {preview && <div className="case-study-preview">{preview}</div>}
      </div>

      <section className="department-section" aria-labelledby="case-workflow-heading">
        <h2 id="case-workflow-heading">How it works</h2>
        <ol className="department-stages case-stages">
          {content.stages.map(stage => <li key={stage.title}><h3>{stage.title}</h3><p>{stage.text}</p></li>)}
        </ol>
      </section>

      <section className="department-section" aria-labelledby="case-decisions-heading">
        <h2 id="case-decisions-heading">Decisions behind the project</h2>
        <dl className="department-decisions">
          {content.decisions.map(decision => <div key={decision.title}><dt>{decision.title}</dt><dd>{decision.text}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}
