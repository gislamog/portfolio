import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCpu, FiGrid, FiPlay, FiTriangle, FiX } from 'react-icons/fi';
import { educationDocumentHref, experiments, exploreArticles, getExperiment, getExploreArticle, type ExperimentId, type ExploreArticleId } from '../data/explore';
import { BackLink } from '../components/BackLink';
import { PageHeader } from '../components/PageHeader';
import { demoHref } from '../data/projects';
import { ExploreArticleDocument } from './ExploreArticleDocument';
import { ClusterPreview } from './ProjectGalleryPreview';
import './ExplorePage.css';

const demoComponents = {
  kmeans: lazy(() => import('../demos/KMeansDemo').then(({ KMeansDemo }) => ({ default: KMeansDemo }))),
  'robot-ml': lazy(() => import('../demos/RobotMLDemo').then(({ RobotMLDemo }) => ({ default: RobotMLDemo }))),
  sierpinski: lazy(() => import('../demos/SierpinskiDemo').then(({ SierpinskiDemo }) => ({ default: SierpinskiDemo }))),
};

const modalSession = Math.random().toString(36);
export function isExploreModal(state: unknown) {
  return typeof state === 'object' && state !== null && 'exploreModal' in state && state.exploreModal === modalSession;
}

function useExploreMetadata(title: string, description: string) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldTitle = document.title;
    const oldDescription = meta?.content;
    document.title = `${title} | Gulsum Islamoglu`;
    if (meta) meta.content = description;
    return () => {
      document.title = oldTitle;
      if (meta && oldDescription !== undefined) meta.content = oldDescription;
    };
  }, [title, description]);
}

function ArticleLink({ id, children }: { id: ExploreArticleId; children: ReactNode }) {
  return <Link className="button" to={`/explore/${id}`} state={{ exploreModal: modalSession }}>{children}</Link>;
}

function ExploreGallery() {
  const clustering = exploreArticles['kmeans-initialization'];
  const robot = exploreArticles['robot-collision-prediction'];
  return (
    <div className="portfolio-content explore-page explore-index">
      <PageHeader eyebrow="Interactive experiments" title="Explore"
        summary="Machine learning you can run in the browser, a fractal built from one rule, and whatever gets built next." />
      <article className="panel panel--featured explore-feature" aria-labelledby="explore-clustering-title">
        <div className="explore-feature-copy">
          <p className="explore-kind"><FiGrid aria-hidden="true" /> {clustering.course} · {clustering.courseTitle}</p>
          <h2 id="explore-clustering-title">{clustering.title}</h2>
          <p>{clustering.question}</p>
          <div className="explore-actions">
            <Link className="button button--primary" to={demoHref(clustering.demo)}>
              <FiPlay aria-hidden="true" /> Run the comparison
            </Link>
            <ArticleLink id="kmeans-initialization">Read the write-up</ArticleLink>
          </div>
        </div>
        <div className="explore-cluster-visual"><ClusterPreview /></div>
      </article>
      <section className="explore-collection" aria-label="More to explore">
        <article className="panel explore-entry explore-robot">
          <div>
            <p className="explore-kind"><FiCpu aria-hidden="true" /> {robot.course} · {robot.courseTitle}</p>
            <h2>{robot.title}</h2>
            <p>{robot.question}</p>
            <div className="explore-actions">
              <Link className="button button--primary" to={demoHref(robot.demo)}>
                <FiPlay aria-hidden="true" /> Drive the robot
              </Link>
              <ArticleLink id="robot-collision-prediction">Read the write-up</ArticleLink>
            </div>
          </div>
          <img src={robot.image} alt={robot.alt} decoding="async" />
        </article>
        <article className="panel explore-entry explore-fractal">
          <p className="explore-kind"><FiTriangle aria-hidden="true" /> Side experiment</p>
          <h2>{experiments.sierpinski.title}</h2>
          <p>{experiments.sierpinski.description}</p>
          <div className="explore-actions">
            <Link className="button button--primary" to={demoHref('sierpinski')}>
              <FiPlay aria-hidden="true" /> Build the triangle
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}

function ExploreArticleModal({ id }: { id: ExploreArticleId }) {
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    const trigger = document.activeElement;
    panel.showModal();
    return () => {
      panel.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="explore-dialog"
      aria-labelledby="explore-article-title"
      onCancel={(event) => { event.preventDefault(); navigate(-1); }}
      onClick={(event) => { if (event.target === event.currentTarget) navigate(-1); }}
    >
      <div className="explore-dialog-scroll">
        <div className="explore-dialog-toolbar">
          <button type="button" className="button" aria-label="Close article" onClick={() => navigate(-1)}><FiX aria-hidden="true" /> Close</button>
        </div>
        <ExploreArticleDocument id={id} framed={false} />
      </div>
    </dialog>
  );
}

class DemoErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <p role="alert">The experiment could not start. <button type="button" onClick={() => window.location.reload()}>Reload experiment</button></p>;
    return this.props.children;
  }
}

function ExperimentWorkspace({ id }: { id: ExperimentId }) {
  const experiment = experiments[id];
  const Demo = demoComponents[id];
  return (
    <div className="portfolio-content explore-page explore-workspace">
      <PageHeader size="compact" title={experiment.title} summary={experiment.description} back={
        <div className="explore-workspace-links">
          <BackLink className="page-back" fallback={{ to: '/explore', label: 'Explore' }} />
          {'article' in experiment && <Link to={`/explore/${experiment.article}`}>Read the write-up</Link>}
        </div>
      } />
      <div className="panel explore-demo">
        <DemoErrorBoundary key={id}>
          <Suspense fallback={<p role="status">Loading experiment…</p>}><Demo /></Suspense>
        </DemoErrorBoundary>
      </div>
    </div>
  );
}

const exploreDescription = 'Interactive machine learning demos, a Sierpiński triangle you can build point by point, and other small experiments.';

export function ExplorePage() {
  const { pathname, state } = useLocation();
  const path = pathname.replace(/\/$/, '').split('/').slice(2);
  const articleId = path.length === 1 ? getExploreArticle(path[0]) : undefined;
  const experimentId = path.length === 2 && path[0] === 'experiments' ? getExperiment(path[1]) : undefined;
  const metadata = articleId ? exploreArticles[articleId] : experimentId ? experiments[experimentId] : null;
  const modalOpen = Boolean(articleId && isExploreModal(state));
  useExploreMetadata(metadata?.title ?? 'Explore', metadata?.description ?? exploreDescription);

  const educationHref = articleId && educationDocumentHref(articleId);
  if (educationHref) return <Navigate to={educationHref} replace />;
  if (experimentId) return <ExperimentWorkspace id={experimentId} />;
  if (articleId && !modalOpen) {
    return (
      <div className="portfolio-content explore-page">
        <ExploreArticleDocument id={articleId}
          back={<Link className="page-back" to="/explore"><FiArrowLeft aria-hidden="true" /> Back to Explore</Link>} />
      </div>
    );
  }
  if (path.length && !articleId) {
    return (
      <div className="portfolio-content explore-page">
        <PageHeader size="detail" title="Entry unavailable"
          back={<Link className="page-back" to="/explore"><FiArrowLeft aria-hidden="true" /> Back to Explore</Link>} />
      </div>
    );
  }

  return <><ExploreGallery />{articleId && <ExploreArticleModal id={articleId} />}</>;
}

export function ExploreLegacyRedirect({ section }: { section: 'learning' | 'demos' }) {
  const { hash } = useLocation();
  const id = hash.slice(1);
  const destination = section === 'demos' && getExperiment(id)
    ? demoHref(id)
    : section === 'learning' && getExploreArticle(id) ? `/explore/${id}` : '/explore';
  return <Navigate to={destination} replace />;
}
