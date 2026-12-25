import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { startAnalytics, track } from '../utils/analytics';

export function Analytics() {
  const { pathname } = useLocation();
  const project = matchPath('/projects/:projectId', pathname)?.params.projectId;

  useEffect(startAnalytics, []);
  useEffect(() => {
    if (project) track('project_opened', { project });
  }, [project]);

  return null;
}
