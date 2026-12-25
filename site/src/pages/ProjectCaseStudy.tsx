import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '../data/projects';
import type { CaseStudyContent } from '../data/caseStudies';
import { educationDocuments } from '../data/explore';
import { portfolioPapers, type ReportFormula } from '../data/mcsPortfolio';
import { backState } from '../components/BackLink';
import { Formula } from '../components/LearningMcsPortfolioArticle';
import { MoreProjectVisual } from './MoreProjectVisual';
import { animatedArt, ProjectGalleryPreview } from './ProjectGalleryPreview';
import { hasWalkthrough, WorkWalkthrough } from './WorkFeature';
import { DoReMeadowMotion } from './DoReMeadowMotion';
import { Pausable } from './Pausable';
import './ProjectCaseStudy.css';

function ProjectSnapshot({ project, snapshot, paused }: { project: Project; snapshot: NonNullable<CaseStudyContent['snapshot']>; paused: boolean }) {
  return (
    <figure className="case-snapshot" data-paused={paused || undefined}>
      <figcaption>{snapshot.label}</figcaption>
      <MoreProjectVisual id={project.id} image={project.image} />
      <dl className="case-snapshot-flow">
        <div><dt>Input</dt><dd>{snapshot.input}</dd></div>
        <div><dt>Result</dt><dd>{snapshot.output}</dd></div>
      </dl>
    </figure>
  );
}

/** The project's animation, the same one its panel plays on the Projects page, running with a pause button. */
function ProjectAnimation({ project, content }: { project: Project; content: CaseStudyContent }) {
  if (hasWalkthrough(project.id)) {
    return <Pausable className="case-animation">{(paused) => <WorkWalkthrough id={project.id} active paused={paused} />}</Pausable>;
  }
  const picture = (paused: boolean) =>
    project.id === 'doremeadow' ? <DoReMeadowMotion project={project} active paused={paused} />
    : animatedArt.has(project.id) ? <ProjectGalleryPreview project={project} loop paused={paused} />
    : content.snapshot ? <ProjectSnapshot project={project} snapshot={content.snapshot} paused={paused} />
    : null;
  if (!picture(false)) return null;
  return <Pausable className="case-animation case-study-preview">{picture}</Pausable>;
}

// The equation each report paper is built on, taken from the report itself.
const reportFormula = (paperId: string): ReportFormula | undefined =>
  portfolioPapers.find(({ id }) => id === paperId)?.sections.flatMap((section) => section.formulas ?? [])[0];

/**
 * A project page: one panel with what I did, its tags and links, beside the project's animation.
 * Projects with a demo skip the animation: their facts sit beside the text and the demo fills the row below.
 */
export function ProjectCaseStudy({ project, content, tags, actions, demo }: {
  project: Project;
  content: CaseStudyContent;
  tags: ReactNode;
  actions: ReactNode;
  demo?: ReactNode;
}) {
  const formula = content.formula ?? (content.report && reportFormula(content.report));
  const metric = content.metric && (
    <div className="department-validation"><strong>{content.metric.value}</strong><span>{content.metric.description}</span></div>
  );
  const facts = demo && (formula || metric) && (
    <aside className="case-facts" aria-label="Key facts">
      {formula && <div className="case-formula"><Formula formula={formula} /></div>}
      {metric}
    </aside>
  );
  const animation = !demo && <ProjectAnimation project={project} content={content} />;
  const reportLink = content.report && (
    <> Read the <Link to={`${educationDocuments['mcs-portfolio']}#${content.report}`}
      state={backState(`/projects/${project.id}`, project.title)}>MCS Portfolio Report</Link>.</>
  );

  return (
    <div className="department-study case-study">
      <div className={`department-overview${facts || animation ? '' : ' case-overview--single'}`}>
        <div className="department-intro">
          <p className="department-lead">{content.lead}</p>
          <p>{content.overview}{reportLink}</p>
          {content.note && <blockquote className="case-note"><p>{content.note}</p></blockquote>}
          {!demo && metric}
          {tags}
          {actions}
        </div>
        {facts || animation}
      </div>
      {demo}
    </div>
  );
}
