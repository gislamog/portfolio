/**
 * Visitor statistics: Cloudflare counts page views, PostHog records clicks and a few named events.
 * Both run only on the live site. No cookies, nothing typed into a form, no screen recordings.
 *
 * To leave your own visits out, open the live site once in each browser with ?no-stats=1
 * (?no-stats=0 counts them again).
 */
type Properties = Record<string, string>;
type CaptureEvent = { properties: Record<string, unknown> } | null;
interface PostHog {
  init(key: string, options: Record<string, unknown>): void;
  capture(event: string, properties?: Properties): void;
}
declare global {
  interface Window { posthog?: PostHog }
}

const LIVE_HOST = 'gulsum.app';
const OPT_OUT = 'no-stats';
// Public by design: the browser has to send it.
const POSTHOG_KEY = 'phc_xQ3Wxif8aEwdhMmPNnGmyxdosYyqQ5HPEUJUTGhq4qcd';
const POSTHOG_HOST = 'https://us.i.posthog.com';
const POSTHOG_SCRIPT = 'https://us-assets.i.posthog.com/static/array.js';

let started = false;
let ready = false;
const waiting: [string, Properties | undefined][] = [];

function isOptedOut() {
  try {
    const choice = new URLSearchParams(window.location.search).get(OPT_OUT);
    if (choice === '1') localStorage.setItem(OPT_OUT, '1');
    if (choice === '0') localStorage.removeItem(OPT_OUT);
    return localStorage.getItem(OPT_OUT) === '1';
  } catch {
    return false; // storage is blocked in this browser
  }
}

function addScript(src: string) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  return script;
}

/** Page addresses are sent without their query, which can hold a prefilled contact message. */
function dropQueries(event: CaptureEvent) {
  if (!event) return event;
  for (const [name, value] of Object.entries(event.properties)) {
    if (typeof value === 'string' && /^https?:/.test(value)) event.properties[name] = value.split('?')[0];
  }
  return event;
}

function startPostHog() {
  const script = addScript(POSTHOG_SCRIPT);
  script.onload = () => {
    window.posthog?.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      cookieless_mode: 'always',
      person_profiles: 'never',
      respect_dnt: true,
      capture_pageview: 'history_change',
      enable_heatmaps: true,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true, // unused, and its requests skip before_send
      before_send: dropQueries,
    });
    ready = true;
    for (const [event, properties] of waiting.splice(0)) window.posthog?.capture(event, properties);
  };
  document.head.appendChild(script);
}

function startCloudflare() {
  const token = import.meta.env.VITE_CF_ANALYTICS_TOKEN;
  if (!token) return;
  const script = addScript('https://static.cloudflareinsights.com/beacon.min.js');
  script.setAttribute('data-cf-beacon', JSON.stringify({ token, spa: true }));
  document.body.appendChild(script);
}

export function track(event: string, properties?: Properties) {
  if (!started) return;
  if (ready) window.posthog?.capture(event, properties);
  else waiting.push([event, properties]);
}

function trackLink(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link) return;
  if (link.protocol === 'mailto:') track('contact_link_clicked', { kind: 'email' });
  else if (link.protocol === 'tel:') track('contact_link_clicked', { kind: 'phone' });
  else if (link.pathname.endsWith('.pdf')) track('document_opened', { file: link.pathname.split('/').pop()! });
  else if (link.host !== window.location.host) track('outbound_link_clicked', { url: link.origin + link.pathname });
}

const usedDemos = new Set<string>();
function trackDemo(event: Event) {
  const demo = event.target instanceof Element
    ? event.target.closest('.project-demo-panel')?.closest<HTMLElement>('[data-demo]')?.dataset.demo
    : undefined;
  if (!demo || usedDemos.has(demo)) return;
  usedDemos.add(demo);
  track('demo_started', { demo });
}

export function startAnalytics() {
  if (started || !import.meta.env.PROD || window.location.hostname !== LIVE_HOST || isOptedOut()) return;
  started = true;
  startCloudflare();
  startPostHog();
  // Capture phase, so a handler that stops the event cannot hide it.
  document.addEventListener('click', trackLink, true);
  document.addEventListener('pointerdown', trackDemo, true);
  document.addEventListener('keydown', trackDemo, true);
}
