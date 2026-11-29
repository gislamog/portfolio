import { Link, useLocation } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

/** Where a "Back to …" link should lead. Pass it as router state on links that
    cross into another section, so the back link returns to the page the
    visitor came from instead of the destination's own section. */
export type BackTarget = { to: string; label: string };

export const backState = (to: string, label: string) => ({ back: { to, label } });

export function useBackTarget(fallback: BackTarget): BackTarget {
  const { state } = useLocation();
  const back = (state as { back?: Partial<BackTarget> } | null)?.back;
  return back && typeof back.to === 'string' && typeof back.label === 'string' ? { to: back.to, label: back.label } : fallback;
}

export function BackLink({ fallback, className }: { fallback: BackTarget; className?: string }) {
  const { to, label } = useBackTarget(fallback);
  return <Link className={className} to={to}><FiArrowLeft aria-hidden="true" /> Back to {label}</Link>;
}
