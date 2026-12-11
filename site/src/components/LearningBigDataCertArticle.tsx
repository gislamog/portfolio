import { bigDataCertificate as cert } from '../data/bigDataCertificate';
import './LearningBigDataCertArticle.css';

/** The certificate's wording, transcribed so it reads as text. */
export function LearningBigDataCertArticle({ includeTitle = true }: { includeTitle?: boolean }) {
  return (
    <div className="art-body cert-article">
      {includeTitle && <h1>{cert.title}</h1>}
      <p className="art-lede">
        Awarded by the {cert.awardedBy} for nine credit hours of graduate coursework.
      </p>
      <p className="cert-citation">{cert.citation}</p>
      <div className="cert-presentation">
        <p className="cert-presented-to">This certificate is being presented to</p>
        <p className="cert-recipient">{cert.recipient}</p>
        <p className="cert-for">{cert.presentation}</p>
        <p className="cert-award">{cert.award}</p>
        <p className="cert-awarded-by">awarded by the {cert.awardedBy}</p>
      </div>
    </div>
  );
}

/** Side column: the original document, when it was awarded, and the courses behind it. */
export function BigDataCertAside() {
  return (
    <>
      <a className="button button--primary" href={cert.imageUrl} target="_blank" rel="noreferrer">
        Original Certificate
      </a>
      <dl className="reading-facts">
        <div><dt>Awarded</dt><dd>{cert.term}</dd></div>
        <div><dt>Credit hours</dt><dd>9</dd></div>
      </dl>
      <section aria-labelledby="cert-courses-heading">
        <h2 id="cert-courses-heading" className="reading-aside-label">Courses completed</h2>
        <ul className="cert-course-list">
          {cert.courses.map((c) => (
            <li key={c.code}><span>{c.code}</span> {c.title}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
