import { useState } from 'react';
import analyticsSvg from '../assets/projects/analytics-viz.svg?raw';
import { darkenSvg } from './darkArt';
import './AnalyticsDashboardPreview.css';

const analyticsArt = darkenSvg(analyticsSvg);

const views = [
  { id: 'relationships', label: 'Relationships', description: 'Scatter plot with two companion distributions.' },
  { id: 'trends', label: 'Trends', description: 'Grouped bars and a line showing changes over time.' },
  { id: 'breakdown', label: 'Breakdown', description: 'Stacked distributions and a proportion chart.' },
] as const;

export function AnalyticsDashboardPreview() {
  const [view, setView] = useState<(typeof views)[number]['id']>('relationships');
  const [highlight, setHighlight] = useState(false);
  const selected = views.find(item => item.id === view)!;

  return (
    <figure className="analytics-dashboard" data-av-view={view} data-av-highlight={highlight}>
      <div className="analytics-dashboard-art" role="img" aria-label={selected.description} dangerouslySetInnerHTML={{ __html: analyticsArt }} />
      <div className="analytics-dashboard-controls" role="group" aria-label="Analytics preview controls">
        {views.map(item => <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>)}
        <button type="button" aria-pressed={highlight} onClick={() => setHighlight(value => !value)}>Highlight series</button>
      </div>
    </figure>
  );
}
