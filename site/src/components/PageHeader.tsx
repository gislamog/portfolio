import type { ReactNode, Ref } from 'react';

type PageHeaderProps = {
  title: ReactNode;
  eyebrow?: ReactNode;
  summary?: ReactNode;
  /** A back link or link row shown above the eyebrow. */
  back?: ReactNode;
  /** page: main sections. detail: a project or article. compact: the demo workspace. */
  size?: 'page' | 'detail' | 'compact';
  titleId?: string;
  /** Pass to move focus to the title on load; the title becomes focusable. */
  titleRef?: Ref<HTMLHeadingElement>;
  className?: string;
  /** Extras under the summary, such as tags. */
  children?: ReactNode;
};

/** The title block every page except Home starts with. */
export function PageHeader({ title, eyebrow, summary, back, size = 'page', titleId, titleRef, className, children }: PageHeaderProps) {
  const classes = ['page-header', size !== 'page' && `page-header--${size}`, className].filter(Boolean).join(' ');
  return (
    <header className={classes}>
      {back && <div className="page-header-back">{back}</div>}
      {eyebrow && <p className="portfolio-eyebrow page-eyebrow">{eyebrow}</p>}
      <h1 id={titleId} ref={titleRef} tabIndex={titleRef ? -1 : undefined}>{title}</h1>
      {summary && <p className="page-summary">{summary}</p>}
      {children}
    </header>
  );
}
