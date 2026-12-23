export type FocusArea = {
  icon: 'analytics' | 'rebuild' | 'testing' | 'tooling';
  title: string;
  text: string;
  points?: string[];
  links?: { to: string; label: string }[];
};

export type Experience = {
  title: string;
  company: string;
  image: string;
  period: string;
  /** Actual start, kept separately from the year-only `period` shown on the
      page so formatDuration can round up from real elapsed time. */
  started?: string;
  ended?: string;
  location: string;
  summary: string;
  /** Current role: grouped areas of work, shown as cards. */
  focus?: FocusArea[];
  /** Past roles: short list of what I did. */
  highlights?: string[];
  stack?: string[];
};

export const experience: Experience[] = [
  {
    title: 'Software Engineer',
    // Company name withheld on purpose for privacy.
    company: 'EdTech Company',
    image: 'rocket-learning-growth-orbit.png',
    period: '2025 to Present',
    started: '2025-03',
    location: 'Remote',
    summary:
      'Full-stack development on an admissions analytics platform used by high school counselors: building features from requirements to release, writing the automated tests around them, and maintaining tools that speed up local development for the team.',
    focus: [
      {
        icon: 'analytics',
        title: 'Analytics features',
        text: 'Build data visualization features end to end, from the API and database queries to interactive charts, tables, and CSV export.',
        points: [
          'Led Academic Outcome Visualization, working with leadership, product, and support to design, implement and validate the visualization.',
          'Built department-level reporting so counselors can see how students did in a single school or program within a university, backed by 72 unit tests.',
        ],
        links: [
          { to: '/projects/academic-outcome-visualization', label: 'Academic Outcome Visualization' },
          { to: '/projects/departmental-data', label: 'Department-level reporting' },
        ],
      },
      {
        icon: 'rebuild',
        title: 'Analytics platform rebuild',
        text: 'Worked on a full rebuild of the company’s analytics and visualization system, moving it from the legacy PHP app to Nuxt.',
        points: [
          'Lead QA on the project: planned and ran all testing and checked the rebuilt calculations against the old system.',
          'Built features, and found and fixed legacy bugs and data inconsistencies.',
          'Learned how a large refactor is planned and carried out by working alongside a senior engineer through it.',
        ],
        links: [{ to: '/projects/analytics-viz', label: 'Analytics platform rebuild' }],
      },
      {
        icon: 'testing',
        title: 'End-to-end testing',
        text: 'Build and maintain Playwright suites for workflows that involve several people working on the same data.',
        points: [
          'Manage test organizations with several user roles each, and run multiple logged-in users in a single test.',
          'Keep tests independent: each one gets its own accounts and data, so parallel runs never break another test’s setup.',
          'Automate test data upkeep, such as renewing expiring accounts and rolling student records forward each school year so the data always matches the current class.',
          'Maintain the documentation and AI skills the team uses to plan test variations and generate new tests faster.',
        ],
      },
      {
        icon: 'tooling',
        title: 'Developer tooling',
        text: 'Built a Bash CLI that runs several branches of a large PHP app side by side, each in its own Git worktree with its own port, hostname, and Docker setup. Developers can test one branch while working on another without tearing down their environment.',
        links: [{ to: '/projects/git-worktrees', label: 'Git worktree CLI' }],
      },
    ],
    stack: ['Vue', 'Nuxt', 'TypeScript', 'PHP', 'MySQL', 'Playwright', 'Docker'],
  },
  {
    title: 'Software Development Intern',
    company: 'Simon Care Management, Corp.',
    image: 'simon-health.png',
    period: '2024',
    started: '2024-09',
    ended: '2024-12',
    location: 'Remote',
    summary:
      'Worked on a mobile app that helps caregivers look after people living with Alzheimer’s, fixing bugs and building features in both the React Native app and the NestJS API.',
    highlights: [
      'Extended overdue-task notifications so patients are alerted along with their caregivers, and updated the scheduled job to track when and how often each person was notified, including the database migration.',
      'Added an emergency contact field to patient profiles in the API.',
      'Made accessibility improvements across the app’s screens, including clear required and optional field labels, inline validation messages, and layouts that no longer cut off long names or alert text.',
      'Tested location tracking and alerts in the Android emulator using simulated GPS routes.',
      'Worked with datasets to help build a roadmap for the app’s machine learning features.',
      'Met regularly with the development and leadership teams to plan new features and enhancements.',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'NestJS', 'TypeORM'],
  },
  {
    title: 'Teaching Assistant',
    company: 'Arizona State University',
    image: 'asu.png',
    period: '2022',
    started: '2022-10',
    ended: '2022-12',
    location: 'Remote',
    summary: 'Teaching assistant for FSE 100, Introduction to Engineering, a first-year course in engineering design, teamwork, and problem solving.',
    highlights: [
      'Held office hours and review sessions, helping students one-on-one with course concepts and assignments.',
      'Recorded video explanations of course material that students could revisit on their own time.',
      'Worked with faculty to prepare and organize course content.',
    ],
  },
  {
    title: 'Independent Business Owner',
    company: 'Retro Video Game Retail & E-Commerce',
    image: 'game.png',
    period: '2018 to 2021',
    location: 'Los Angeles area',
    summary: 'Founded and operated retail stores and an Amazon business, managing commercial leases, employees, inventory, and hardware repairs.',
    highlights: [
      'Hired and scheduled employees and ran payroll.',
      'Managed inventory, customer service, and online orders from sale to delivery.',
    ],
  },
];

export const jobId = (job: { company: string; title: string }) =>
  'job-' + `${job.company}-${job.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Parses "YYYY-MM"; falls back to January of that year when only a bare
    year is given (the Retail & E-Commerce entry has no month precision). */
function parseMonth(raw: string, fallbackMonth: number): Date {
  const match = raw.match(/^(\d{4})(?:-(\d{2}))?$/);
  const year = Number(match![1]);
  const month = match![2] ? Number(match![2]) - 1 : fallbackMonth;
  return new Date(year, month, 1);
}

/** Renders a job's elapsed time as a whole-year duration like "2 yrs",
    rounding UP from the precise start/end (or from the bare years in
    `period` for jobs with no month-level data), so a tenure of 1 yr 9 mo
    reads as "2 yrs" rather than being truncated to "1 yr". Any stint over 0
    months rounds up to at least "1 yr". */
export function formatDuration(period: string, started?: string, ended?: string): string | null {
  const [startRaw, endRaw] = period.split(/\s+to\s+/i);
  if (!startRaw) return null;

  const start = parseMonth(started ?? startRaw, 0);
  const endSource = ended ?? (endRaw?.trim().toLowerCase() === 'present' || !endRaw ? undefined : endRaw);
  const end = endSource ? parseMonth(endSource, 11) : new Date();

  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (months < 1) return null;
  const years = Math.ceil(months / 12);
  return `${years} yr${years > 1 ? 's' : ''}`;
}
