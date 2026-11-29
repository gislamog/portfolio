import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiAward, FiBookOpen, FiCode, FiCpu, FiFileText, FiFolder, FiGitBranch, FiShield } from 'react-icons/fi';
import { LuGraduationCap } from 'react-icons/lu';
import { bigDataCertificate } from '../data/bigDataCertificate';
import { bachelorsDegree, mastersDegree, type Degree } from '../data/education';
import { educationDocuments, exploreArticles, type ExploreArticleId } from '../data/explore';
import { projects } from '../data/projects';
import { BackLink, backState } from '../components/BackLink';
import { ExploreArticleDocument } from './ExploreArticleDocument';
import './EducationPage.css';
import './ExplorePage.css';

const reportHref = educationDocuments['mcs-portfolio'];
const certificateHref = educationDocuments['big-data-cert'];

const focusAreas = [
  {
    title: 'Security & Cryptography',
    icon: FiShield,
    summary: 'Software security, network security, and applied cryptography, including RSA key generation in C# and buffer overflow and web exploitation labs.',
    projects: ['mcs-crypto', 'mcs-sdn'],
  },
  {
    title: 'Machine Learning & AI',
    icon: FiCpu,
    summary: 'Statistical machine learning, artificial intelligence, and data mining, including a PyTorch model that predicts robot collisions from sensor data.',
    projects: ['mcs-collision', 'mcs-kmeans'],
  },
  {
    title: 'Algorithms & Systems',
    icon: FiGitBranch,
    summary: 'Algorithm design and analysis, multithreading and operating systems in C, and distributed systems with sockets and gRPC.',
    projects: ['mcs-matching'],
  },
  {
    title: 'Software Engineering',
    icon: FiCode,
    summary: 'Design patterns, testing and code quality, and Agile teamwork, ending in a two-semester capstone that built a web app for a client.',
    projects: ['capstone'],
  },
];

const projectTitle = (id: string) => projects.find((project) => project.id === id)?.title ?? id;
const fromEducation = backState('/education', 'Education');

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
        <p className="portfolio-summary">A master’s in computer science, finished while shipping production code full time, with coursework in machine learning, security, and big data.</p>
      </header>

      <div className="education-degrees">
        <DegreeCard degree={mastersDegree} />
        <DegreeCard degree={bachelorsDegree} />
        <Link className="portfolio-card education-certificate" id="big-data-cert" to={certificateHref}
          aria-label="View the Big Data graduate certificate from Arizona State University">
          <FiAward className="education-certificate-mark" aria-hidden="true" />
          <div>
            <p className="education-level">Graduate certificate · {bigDataCertificate.term}</p>
            <h2>Big Data</h2>
            <p className="education-school">Data mining, machine learning, and data visualization</p>
          </div>
          <FiArrowRight className="education-certificate-arrow" aria-hidden="true" />
        </Link>
      </div>

      <section className="education-focus" aria-labelledby="education-focus-title">
        <h2 id="education-focus-title">Areas of focus</h2>
        <ul>
          {focusAreas.map(({ icon: Icon, title, summary, projects: ids }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{summary}</p>
                <div className="education-focus-links">
                  <p className="education-focus-links-label"><FiFolder aria-hidden="true" /> Course projects</p>
                  {ids.map((id) => (
                    <Link className="portfolio-pill education-project-link" key={id} to={`/projects/${id}`} state={fromEducation}>
                      {projectTitle(id)} <FiArrowRight aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** The MCS report and Big Data certificate, shown as Education pages. */
export function EducationDocumentPage({ id }: { id: ExploreArticleId }) {
  const article = exploreArticles[id];
  useEffect(() => {
    const oldTitle = document.title;
    document.title = `${article.title} | Gulsum Islamoglu`;
    return () => { document.title = oldTitle; };
  }, [article.title]);

  return (
    <div className="portfolio-content explore-page">
      <BackLink className="explore-back" fallback={{ to: '/education', label: 'Education' }} />
      <ExploreArticleDocument id={id} />
    </div>
  );
}
