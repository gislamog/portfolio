import { useState, type ReactNode } from 'react';
import outcomeSvg from '../assets/projects/academic-outcome-visualization.svg?raw';
import { darkenSvg } from './darkArt';
import './DepartmentReportingStudy.css';
import './AcademicOutcomeStudy.css';

const outcomeArt = darkenSvg(outcomeSvg);

const stages = [
  { id: 'all', label: 'Overview', description: 'Three outcome distributions, a filter panel and a detail table using generic groups and fictional values.' },
  { id: 'highlight', label: 'Highlight a series', description: 'A selected series is emphasized across the charts.' },
  { id: 'details', label: 'Expand details', description: 'The detail table expands into the chart area.' },
] as const;

function AcademicOutcomeExample() {
  const [stage, setStage] = useState<(typeof stages)[number]['id']>('all');
  const selected = stages.find(item => item.id === stage)!;
  return (
    <figure className="academic-outcome-example" data-outcome-stage={stage}>
      <div className="academic-outcome-example-art" role="img" aria-label={selected.description} dangerouslySetInnerHTML={{ __html: outcomeArt }} />
      <div className="academic-outcome-controls" role="group" aria-label="Dashboard preview controls">
        {stages.map(item => <button key={item.id} type="button" aria-pressed={stage === item.id} onClick={() => setStage(item.id)}>{item.label}</button>)}
      </div>
    </figure>
  );
}

export function AcademicOutcomeStudy({ tags, actions }: { tags: ReactNode; actions: ReactNode }) {
  return (
    <div className="department-study academic-outcome-study">
      <div className="department-overview">
        <div className="department-intro">
          <p className="department-lead">An interactive analytics visualization for comparing outcome distributions across academic groups.</p>
          <p>I led the feature from a design handoff through implementation and validation, organizing design meetings with leadership, Product and Support. My work focused on turning complex data into a readable and consistent visualization.</p>
          <div className="department-validation"><strong>78</strong><span>Playwright end-to-end tests<br />Data accuracy and interaction behavior</span></div>
          {tags}
          {actions}
        </div>
        <div className="case-study-preview"><AcademicOutcomeExample /></div>
      </div>
      <section className="department-section academic-outcome-section" aria-labelledby="academic-outcome-workflow-heading">
        <h2 id="academic-outcome-workflow-heading">My approach</h2>
        <ol className="department-stages">
          <li><span className="department-stage-label">Design</span><h3>Define the experience</h3><p>Worked with stakeholders to clarify the visualization requirements and the questions it should help users answer.</p></li>
          <li><span className="department-stage-label">Build</span><h3>Implement custom charts</h3><p>Developed a custom visualization component to meet the layout and interaction requirements.</p></li>
          <li><span className="department-stage-label">Validate</span><h3>Check accuracy</h3><p>Verified the calculations and interactions against source data and automated end-to-end coverage.</p></li>
        </ol>
      </section>
      <section className="department-section" aria-labelledby="academic-outcome-decisions-heading">
        <h2 id="academic-outcome-decisions-heading">Decisions behind the visualization</h2>
        <dl className="department-decisions">
          <div><dt>Comparison and readability</dt><dd>Organized complex distributions so users can recognize patterns and compare groups at a glance.</dd></div>
          <div><dt>Custom chart component</dt><dd>Built a DOM-based visualization to support the layout and interaction requirements of the design.</dd></div>
          <div><dt>Data integrity</dt><dd>Validated the calculations, interactions and edge cases with automated coverage.</dd></div>
        </dl>
      </section>
    </div>
  );
}
