import { Component, lazy, Suspense, type ReactNode } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { experiments, getExperiment, retiredArticles, type ExperimentId } from '../data/explore';
import { demoHref } from '../data/projects';
import './ReadingPage.css';

// Each demo loads only when its project page opens.
const demoComponents = {
  kmeans: lazy(() => import('../demos/KMeansDemo').then(({ KMeansDemo }) => ({ default: KMeansDemo }))),
  'robot-ml': lazy(() => import('../demos/RobotMLDemo').then(({ RobotMLDemo }) => ({ default: RobotMLDemo }))),
  sierpinski: lazy(() => import('../demos/SierpinskiDemo').then(({ SierpinskiDemo }) => ({ default: SierpinskiDemo }))),
};

class DemoErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <p role="alert">The demo could not start. <button type="button" onClick={() => window.location.reload()}>Reload the page</button></p>;
    return this.props.children;
  }
}

// A linked demo can gain height after the router first scrolls to its loading message.
function alignLoadedDemo(panel: HTMLDivElement | null) {
  const section = panel?.closest<HTMLElement>('#demo');
  if (section && document.activeElement === section && window.location.hash === '#demo') {
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}

/** The project's interactive demo, as a section of its page. */
export function ProjectDemo({ id }: { id: ExperimentId }) {
  const Demo = demoComponents[id];
  return (
    <section className="department-section project-demo" id="demo" data-demo={id} tabIndex={-1} aria-labelledby="project-demo-heading">
      <header className="project-demo-header">
        <h2 id="project-demo-heading">Try the demo</h2>
        <p className="project-demo-summary">{experiments[id].description}</p>
      </header>
      <DemoErrorBoundary key={id}>
        <Suspense fallback={<p role="status">Loading the demo…</p>}>
          <div className="explore-demo project-demo-panel" ref={alignLoadedDemo}>
            <Demo />
          </div>
        </Suspense>
      </DemoErrorBoundary>
    </section>
  );
}

/** Project pages no longer have sub-pages (the write-ups became the MCS report), so any old sub-page opens the project. */
export function ProjectSubpageRedirect() {
  const { projectId } = useParams();
  return <Navigate to={`/projects/${projectId ?? ''}`} replace />;
}

/**
 * Explore was folded into Projects. Old links still land somewhere sensible:
 * a demo or a retired write-up on its project page, anything else on Projects.
 */
export function ExploreRedirect() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '').split('/').slice(2);
  const experiment = path.length === 2 && path[0] === 'experiments' ? getExperiment(path[1]) : undefined;
  const article = path.length === 1 ? retiredArticles[path[0]] : undefined;
  return <Navigate to={experiment ? demoHref(experiment) : article ?? '/projects'} replace />;
}

/** The older /demos#id and /learning#id links. */
export function LegacyRedirect({ section }: { section: 'learning' | 'demos' }) {
  const { hash } = useLocation();
  const id = hash.slice(1);
  const experiment = section === 'demos' ? getExperiment(id) : undefined;
  const article = section === 'learning' ? retiredArticles[id] : undefined;
  return <Navigate to={experiment ? demoHref(experiment) : article ?? '/projects'} replace />;
}
