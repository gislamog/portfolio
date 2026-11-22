import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiAward, FiBookOpen, FiCode, FiCpu, FiFileText, FiGitBranch, FiShield } from 'react-icons/fi';
import { LuGraduationCap } from 'react-icons/lu';
import { bigDataCertificate } from '../data/bigDataCertificate';
import { bachelorsDegree, mastersDegree, type Degree } from '../data/education';
import './EducationPage.css';

const reportHref = '/explore/mcs-portfolio';

const focusAreas = [
  {
    title: 'Security & Cryptography',
    icon: FiShield,
    summary: 'Understanding vulnerabilities, cryptographic principles, and secure system design.',
  },
  {
    title: 'Machine Learning & AI',
    icon: FiCpu,
    summary: 'Using data to build predictive models and explore intelligent systems.',
  },
  {
    title: 'Algorithms & Systems',
    icon: FiGitBranch,
    summary: 'Designing efficient solutions and understanding how complex systems work.',
  },
  {
    title: 'Software Engineering',
    icon: FiCode,
    summary: 'Building reliable applications with an emphasis on architecture, maintainability, and usability.',
  },
];

function DegreeCard({ degree }: { degree: Degree }) {
  const graduate = degree.id === mastersDegree.id;
  const Icon = graduate ? LuGraduationCap : FiBookOpen;
  const [school, college] = degree.school.split(' — ');
  return (
    <article id={degree.id} className={`portfolio-card education-degree education-degree--${degree.id}`}
      aria-labelledby={`${degree.id}-title`}>
      <div className="education-degree-mark">
        <Icon aria-hidden="true" />
        <time dateTime={degree.conferred.slice(-4)}>{degree.conferred.slice(-4)}</time>
      </div>
      <div className="education-degree-copy">
        <p className="education-level">{graduate ? "Master's degree" : "Bachelor's degree"}</p>
        <h2 id={`${degree.id}-title`}>{degree.degree}</h2>
        <p className="education-school">{school}</p>
        {degree.honors && <p className="education-honors">{degree.honors.split(',')[0]}</p>}
      </div>
      {graduate && (
        <div className="education-degree-footer">
          {college && <span>{college}</span>}
          {degree.portfolio && <Link to={reportHref}><FiFileText aria-hidden="true" />{degree.portfolio.title}</Link>}
        </div>
      )}
    </article>
  );
}

export function EducationPage() {
  const { hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (hash === '#mcs-portfolio') {
      navigate(reportHref, { replace: true });
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [hash, navigate]);

  return (
    <div className="portfolio-content education-page">
      <header className="portfolio-section-intro">
        <p className="portfolio-eyebrow">Academic background</p>
        <h1>Education</h1>
        <p className="portfolio-summary">A foundation in software engineering, expanded through graduate study in computer science.</p>
      </header>

      <div className="education-degrees">
        <DegreeCard degree={mastersDegree} />
        <DegreeCard degree={bachelorsDegree} />
        <Link className="portfolio-card education-certificate" id="big-data-cert" to="/explore/big-data-cert"
          aria-label="View the Big Data graduate certificate from Arizona State University">
          <FiAward className="education-certificate-mark" aria-hidden="true" />
          <div>
            <p className="education-level">Graduate certificate · {bigDataCertificate.term}</p>
            <h2>Big Data</h2>
            <p className="education-school">Arizona State University</p>
          </div>
          <FiArrowRight className="education-certificate-arrow" aria-hidden="true" />
        </Link>
      </div>

      <section className="education-focus" aria-labelledby="education-focus-title">
        <h2 id="education-focus-title">Areas of focus</h2>
        <ul>
          {focusAreas.map(({ icon: Icon, title, summary }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="education-next" aria-labelledby="education-next-title">
        <div>
          <h2 id="education-next-title">From theory to practice</h2>
          <p>Explore how I’ve applied these ideas through software projects, experiments, and production development.</p>
        </div>
        <Link className="education-projects-link" to="/projects">View Projects <FiArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
