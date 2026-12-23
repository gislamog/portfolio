import { useState, type ReactNode } from 'react';
import './DepartmentReportingStudy.css';

const sampleGroups = [
  { major: 'Mechanical engineering', institution: 'Engineering', applied: 5, admitted: 3, enrolled: 2 },
  { major: 'Public health', institution: 'Public Health', applied: 4, admitted: 3, enrolled: 2 },
  { major: 'Unmapped program', institution: 'Northfield University', applied: 3, admitted: 2, enrolled: 1 },
] as const;

function ReportingExample() {
  const [department, setDepartment] = useState('all');
  const selected = sampleGroups.filter(group => department === 'all' || group.institution === department);
  const outcomes = (['applied', 'admitted', 'enrolled'] as const).map(key => ({
    key,
    count: selected.reduce((total, group) => total + group[key], 0),
  }));

  return (
    <figure className="department-example">
      <div className="department-example-top">
        <span>Northfield University</span>
        <small>Sample data</small>
      </div>
      <div className="department-example-body">
        <div className="department-example-mapping">
          <h3>Imported major → reporting institution</h3>
          <ul>
            {sampleGroups.map(group => (
              <li key={group.major} data-selected={selected.includes(group)}>
                <span>{group.major}</span>
                <strong>{group.institution}</strong>
                {group.institution === 'Northfield University' && <small>University fallback</small>}
              </li>
            ))}
          </ul>
        </div>
        <div className="department-example-report">
          <label htmlFor="department-example-filter">Department filter</label>
          <select id="department-example-filter" value={department} onChange={event => setDepartment(event.target.value)}>
            <option value="all">All departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Public Health">Public Health</option>
          </select>
          <div className="department-outcomes" aria-live="polite">
            {outcomes.map(({ key, count }) => (
              <div className="department-outcome" key={key}>
                <span>{key}</span><strong>{count}</strong>
                <div className="department-outcome-track" aria-hidden="true"><div style={{ width: `${count / 12 * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption>Choose a department to see how the same application data produces different results.</figcaption>
    </figure>
  );
}

export function DepartmentReportingStudy({ tags, actions }: { tags: ReactNode; actions: ReactNode }) {
  return (
    <div className="panel department-study">
      <div className="department-overview">
        <div className="department-intro">
          <p className="department-lead">Admissions reporting for individual schools and programs within a university, built into an analytics platform for high school counselors.</p>
          <p>I owned the feature from the data model and upload process to the department filter, results table, charts, admission statistics, and CSV export. All of these views use the same institution API, so the selected department stays consistent across the platform.</p>
          <div className="department-validation"><strong>72</strong><span>Vitest unit tests<br />Layout verified in Chromium and Firefox</span></div>
          {tags}
        </div>
        <ReportingExample />
      </div>

      <section className="department-section" aria-labelledby="department-workflow-heading">
        <h2 id="department-workflow-heading">How it works</h2>
        <ol className="department-stages">
          <li><span className="department-stage-label">Import</span><h3>Keep the major</h3><p>College and major are saved together, allowing each application to match a specific department.</p></li>
          <li><span className="department-stage-label">Resolve</span><h3>Find the right institution</h3><p>Use official department mappings when available. A layered fallback keeps unmapped applications under their parent university.</p></li>
          <li><span className="department-stage-label">Report</span><h3>Filter every result</h3><p>One department selection updates charts, tables, statistics and CSV exports through the shared institution API.</p></li>
        </ol>
      </section>

      <section className="department-section" aria-labelledby="department-decisions-heading">
        <h2 id="department-decisions-heading">Decisions behind the data</h2>
        <dl className="department-decisions">
          <div><dt>Early decision rates</dt><dd>Leave the field empty when the department has no published rate. A university-wide rate could misrepresent how selective the program is.</dd></div>
          <div><dt>SAT and ACT ranges</dt><dd>Use the university's range when the department has none, preserving the correct test type.</dd></div>
          <div><dt>Universities without departments</dt><dd>Preserve existing reporting behavior for institutions that have no department-level data.</dd></div>
        </dl>
      </section>
      <div className="department-footer">{actions}</div>
    </div>
  );
}
