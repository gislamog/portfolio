import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { LearningMcsPortfolioArticle, McsPortfolioAside } from '../components/LearningMcsPortfolioArticle';
import { BigDataCertAside, LearningBigDataCertArticle } from '../components/LearningBigDataCertArticle';
import { educationDocuments, exploreArticles, type ExploreArticleId } from '../data/explore';
import { backState } from '../components/BackLink';
import { demoHref } from '../data/projects';

function KMeansArticle() {
  return (
    <>
      <p>K-Means groups nearby points around centers called centroids. Pick a number of clusters, assign each point to its nearest center, then move each center to the average of its assigned points. Repeat until the centers barely move.</p>
      <h2>Why the starting centers matter</h2>
      <p>With random seeding, two initial centers can land in the same dense region while another region gets none. Each pass reduces the clustering loss, the sum of squared distances to the assigned centers, but the algorithm can settle into a solution that a different start would have avoided.</p>
      <p>Canonical K-Means++ picks the first center at random and weights subsequent picks by squared distance from the nearest existing center. My course comparison used a different rule. It placed the next center at the point with the greatest average distance from existing centers. The demo offers both alongside random seeding.</p>
      <h2>Try changing one thing at a time</h2>
      <p>Start with K = 5, run the methods, and compare the final clusters, iteration count, and loss. Repeat with the same K before changing it. That lets you see how much results vary from run to run before asking how increasing K changes the fit.</p>
      <h2>What I found on these 300 points</h2>
      <p>The course variant converged faster and produced tighter clusters in my comparison. The elbow in the loss curve was around four to five clusters. That result describes this dataset and comparison. It does not establish a best seeding method or cluster count for other data.</p>
    </>
  );
}

function RobotArticle() {
  return (
    <>
      <p>A robot can be close to a wall and still be safe if it turns away. I wanted to see whether a model could learn the difference from a few distance readings and a steering action.</p>
      <h2>What the robot sees</h2>
      <p>Each row pairs five simulated distance readings and the selected steering action with a collision label. I collected about 11,000 samples, with roughly five non-collision examples for every collision. That imbalance matters because a prediction of “safe” can look accurate while missing many of the events we care about.</p>
      <h2>What the model learned</h2>
      <p>I trained a PyTorch network with two hidden layers of 64 and 32 units. Its output scores collision risk for the sensor readings and steering action. On 1,000 held-out cases, the report records one false alarm and five missed collisions. I look at those errors separately because a missed collision and an unnecessary turn have different costs.</p>
      <h2>Try making a small dataset</h2>
      <p>Collect samples in the browser arena, then choose Goal seeking to train a smaller browser model. Take the controls to see how proposed moves change the risk score. Compare a run with very few collision examples to one with more. The browser run uses its own data, and results in this arena tell us about the simulator rather than a physical robot.</p>
    </>
  );
}

/** Course write-ups carry their course; the report and certification live under Education. */
const articleEyebrow = (article: (typeof exploreArticles)[ExploreArticleId]) =>
  'courseTitle' in article ? `${article.course} · ${article.courseTitle}` : 'Education';

/** framed: show the body as a panel. Off inside the article dialog, which is already a surface. */
export function ExploreArticleDocument({ id, back, framed = true }: { id: ExploreArticleId; back?: ReactNode; framed?: boolean }) {
  const article = exploreArticles[id];
  const fromArticle = backState(`/explore/${id}`, article.title);
  const related = 'demo' in article && (
    <nav aria-label="Related to this article" className="explore-actions">
      <Link className="button button--primary" to={demoHref(article.demo)}>Try the demo</Link>
      <Link className="button" to={`/projects/${article.project}`} state={fromArticle}>View the project</Link>
    </nav>
  );
  const source = 'demo' in article && (
    <p className="explore-article-source">Full methods and results in the <Link to={educationDocuments['mcs-portfolio']} state={fromArticle}>MCS Portfolio Report</Link>.</p>
  );
  // Key facts and actions go in a side column, so the text keeps a readable width
  // while the panel spans the page like every other panel. The article dialog is
  // too narrow for two columns, so there the links stay above and below the text.
  const aside = id === 'big-data-cert' ? <BigDataCertAside />
    : id === 'mcs-portfolio' ? <McsPortfolioAside />
    : framed && related ? <>{related}{source}</>
    : null;
  const content = (
    <>
      {!aside && related}
      {id === 'kmeans-initialization' && <KMeansArticle />}
      {id === 'robot-collision-prediction' && <RobotArticle />}
      {id === 'mcs-portfolio' && <LearningMcsPortfolioArticle includeTitle={false} />}
      {id === 'big-data-cert' && <LearningBigDataCertArticle includeTitle={false} />}
      {!aside && source}
    </>
  );
  const bodyClass = ['explore-reading-body', framed && 'panel', aside && 'reading-split'].filter(Boolean).join(' ');
  return (
    <article className="explore-reading">
      <PageHeader size="detail" back={back} eyebrow={articleEyebrow(article)} title={article.title}
        titleId="explore-article-title" summary={article.description} />
      <div className={bodyClass}>
        {aside ? (
          <>
            <div className="reading-main">{content}</div>
            <aside className="reading-aside" aria-label="Details">{aside}</aside>
          </>
        ) : content}
      </div>
    </article>
  );
}
