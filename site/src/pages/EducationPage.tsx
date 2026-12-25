import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { bigDataCertificate } from '../data/bigDataCertificate';
import { bachelorsDegree, mastersDegree, type Degree } from '../data/education';
import { educationDocuments, exploreArticles, type ExploreArticleId } from '../data/explore';
import { projects } from '../data/projects';
import { BackLink, backState } from '../components/BackLink';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { BachelorsArt, CertificateArt, MastersArt } from './EducationArt';
import { ExploreArticleDocument } from './ExploreArticleDocument';
import { MoreProjectVisual } from './MoreProjectVisual';
import './EducationPage.css';
import './ReadingPage.css';

const reportHref = educationDocuments['mcs-portfolio'];
const certificateHref = educationDocuments['big-data-cert'];

const focusAreas = [
  {
    title: 'Security & Cryptography',
    summary: 'Software security, network security, and applied cryptography, including RSA key generation in C# and buffer overflow and web exploitation labs.',
    courses: ['CSE 539', 'CSE 545', 'CSE 548', 'CSE 543', 'SER 335'],
    projects: ['mcs-crypto', 'mcs-sdn'],
  },
  {
    title: 'Machine Learning & AI',
    summary: 'Statistical machine learning, artificial intelligence, and data mining, including a PyTorch model that predicts robot collisions from sensor data.',
    courses: ['CSE 571', 'CSE 575', 'CSE 572', 'CSE 578', 'CSE 568'],
    projects: ['mcs-collision', 'mcs-kmeans'],
  },
  {
    title: 'Algorithms & Systems',
    summary: 'Algorithm design and analysis, multithreading and operating systems in C, and distributed systems with sockets and gRPC.',
    courses: ['CSE 551', 'CSE 340', 'SER 222', 'SER 334', 'SER 321', 'SER 322', 'CSE 240'],
    projects: ['mcs-matching'],
  },
  {
    title: 'Software Engineering',
    summary: 'Design patterns, testing and code quality, and Agile teamwork, ending in a two-semester capstone that built a web app for a client.',
    courses: ['SER 401/402', 'SER 315', 'SER 316', 'SER 216', 'SER 423', 'SER 463'],
    projects: ['capstone'],
  },
];

// Every course with its level, which is the degree it was taken for (so CSE 340 is graduate).
const allCourses = [
  ...mastersDegree.courses.map((course) => ({ ...course, level: 'Graduate' })),
  ...bachelorsDegree.courses.map((course) => ({ ...course, level: 'Undergraduate' })),
];
const courseByCode = (code: string) => allCourses.find((course) => course.code === code)!;
const projectById = (id: string) => projects.find((project) => project.id === id)!;
const fromEducation = backState('/education', 'Education');

function DegreeCard({ degree }: { degree: Degree }) {
  const graduate = degree.id === mastersDegree.id;
  const [school, college] = degree.school.split(' — ');
  const honors = degree.honors?.split(',')[0].split(' · ');
  const year = degree.conferred.slice(-4);
  return (
    <article id={degree.id} className={`paper-card education-card education-card--${degree.id}`} aria-labelledby={`${degree.id}-title`}>
      <div className="paper-card-face">
        {graduate ? <MastersArt /> : <BachelorsArt />}
        <div className="education-copy">
          <p className="education-level">
            <span>{graduate ? "Master's degree" : "Bachelor's degree"} · <time dateTime={year}>{year}</time></span>
          </p>
          <h2 id={`${degree.id}-title`}>{degree.degree}</h2>
          <p className="education-school">{school}{college && <span>{college}</span>}</p>
          {honors && <p className="education-honors">{honors.join(', ')}</p>}
          {degree.portfolio && (
            <div className="education-report">
              <p>My portfolio report covers two machine learning projects: K-Means clustering, and a PyTorch network that predicts robot collisions.</p>
              <Link className="paper-button paper-button--primary" to={reportHref}>
                {degree.portfolio.title} <FiArrowRight aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function EducationPage() {
  usePageTitle('Education');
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
      <PageHeader eyebrow="Academic background" title="Education"
        summary="A master’s in computer science, finished while shipping production code full time, with coursework in machine learning, security, and big data." />

      <div className="education-degrees">
        <DegreeCard degree={mastersDegree} />
        <DegreeCard degree={bachelorsDegree} />
        <article className="paper-card education-card education-card--certificate" id="big-data-cert" aria-labelledby="big-data-cert-title">
          <div className="paper-card-face">
            <CertificateArt />
            <div className="education-copy">
              <p className="education-level">Professional certification · {bigDataCertificate.term}</p>
              <h2 id="big-data-cert-title">Big Data <span>Arizona State University</span></h2>
            </div>
            <Link className="paper-button" to={certificateHref}
              aria-label="View certificate: Big Data Professional Certification">
              <span>View<span className="education-button-more"> certificate</span></span> <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>

      <section className="education-focus" aria-labelledby="education-focus-title">
        <h2 id="education-focus-title">Areas of focus</h2>
        <ul>
          {focusAreas.map(({ title, summary, courses, projects: ids }) => (
            <li className="paper-card" key={title}>
              <div className="paper-card-face">
                <h3>{title}</h3>
                <p className="education-focus-summary">{summary}</p>
                <ul className="education-focus-projects" aria-label={`${title} course projects`}>
                  {ids.map(projectById).map((project) => (
                    <li key={project.id}>
                      <Link className="paper-index" to={`/projects/${project.id}`} state={fromEducation}>
                        <MoreProjectVisual id={project.id} image={project.images?.[0] ?? project.image} />
                        <strong>{project.title}</strong>
                        <FiArrowRight aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="education-focus-courses">
                  <h4>Courses</h4>
                  <ul>
                    {courses.map(courseByCode).map((course) => (
                      <li key={course.code}>
                        <span className="education-course-code">{course.code}</span>
                        <span>{course.title}</span>
                        <span className="education-course-level">{course.level}</span>
                      </li>
                    ))}
                  </ul>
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
  usePageTitle(article.title);

  return (
    <div className="portfolio-content explore-page">
      <ExploreArticleDocument id={id} back={<BackLink className="page-back" fallback={{ to: '/education', label: 'Education' }} />} />
    </div>
  );
}
