import { useEffect } from 'react';
import { profile } from '../data/profile';

/** Sets the browser tab to "<title> | <name>" while the page is mounted. */
export function usePageTitle(title: string) {
  useEffect(() => {
    const oldTitle = document.title;
    document.title = `${title} | ${profile.name}`;
    return () => { document.title = oldTitle; };
  }, [title]);
}
