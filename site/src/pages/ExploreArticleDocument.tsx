import type { ReactNode } from 'react';
import { PageHeader } from '../components/PageHeader';
import { LearningMcsPortfolioArticle, McsPortfolioAside } from '../components/LearningMcsPortfolioArticle';
import { BigDataCertAside, LearningBigDataCertArticle } from '../components/LearningBigDataCertArticle';
import { exploreArticles, type ExploreArticleId } from '../data/explore';

/**
 * A degree document under Education. The title sits on the background like every other page;
 * the text is a panel, with key facts and links in a side column so it keeps a readable width.
 */
export function ExploreArticleDocument({ id, back }: { id: ExploreArticleId; back?: ReactNode }) {
  const article = exploreArticles[id];
  return (
    <article className="explore-reading">
      <PageHeader size="detail" back={back} eyebrow="Education" title={article.title}
        titleId="explore-article-title" summary={article.description} />
      <div className="explore-reading-body panel reading-split">
        <div className="reading-main">
          {id === 'mcs-portfolio' ? <LearningMcsPortfolioArticle includeTitle={false} /> : <LearningBigDataCertArticle includeTitle={false} />}
        </div>
        <aside className="reading-aside" aria-label="Details">
          {id === 'mcs-portfolio' ? <McsPortfolioAside /> : <BigDataCertAside />}
        </aside>
      </div>
    </article>
  );
}
