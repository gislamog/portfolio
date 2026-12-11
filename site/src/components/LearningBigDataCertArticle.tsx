import { bigDataCertificate as cert } from '../data/bigDataCertificate';
import './LearningBigDataCertArticle.css';

export function LearningBigDataCertArticle({ includeTitle = true }: { includeTitle?: boolean }) {
  return (
    <article className="art-body cert-article">
      {includeTitle && <h1>{cert.title}</h1>}
      <p className="art-lede">
        Awarded by the {cert.awardedBy} for nine credit hours of graduate coursework in data mining, machine
        learning, and visualization.
      </p>

      <p className="cert-actions">
        <a className="button button--primary" href={cert.imageUrl} target="_blank" rel="noreferrer">
          Original Certificate
        </a>
        <span className="cert-awarded">{cert.term}</span>
      </p>

      <aside className="card cert-courses" aria-labelledby="cert-courses-heading">
        <h2 id="cert-courses-heading" className="cert-courses-title">
          Courses completed
        </h2>
        <ul className="cert-course-list">
          {cert.courses.map((c) => (
            <li key={c.code} className={c.completed ? 'completed' : 'not-taken'}>
              <span className="portfolio-pill portfolio-pill--static cert-course-pill">
                <strong>{c.code}</strong> {c.title}
              </span>
            </li>
          ))}
        </ul>
        <p className="cert-courses-date">Completed {cert.term}.</p>
      </aside>

      <article className="card cert-body">
        <p className="cert-citation">{cert.citation}</p>
        <div className="cert-presentation">
          <p className="cert-presented-to">This certificate is being presented to</p>
          <p className="cert-recipient">{cert.recipient}</p>
          <p className="cert-for">{cert.presentation}</p>
          <p className="cert-award">{cert.award}</p>
          <p className="cert-awarded-by">awarded by the {cert.awardedBy}</p>
        </div>
      </article>
    </article>
  );
}
