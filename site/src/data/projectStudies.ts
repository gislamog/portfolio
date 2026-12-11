// Copy for each project page: one line on what it is, then short, specific points.
// Projects without an entry fall back to their description and highlights.
export interface ProjectStudy {
  summary: string;
  points: string[];
  report?: boolean;
}

export const projectStudies: Record<string, ProjectStudy> = {
  'academic-quintiles': {
    summary: 'An admissions analytics feature that shows schools how students with similar academic records did at colleges of different selectivity.',
    points: [
      'Technical lead, running the design meetings with leadership, product, and support.',
      'Stacked bars break each GPA quintile into five college-selectivity bands.',
      'Selectivity filters dim chart segments; every filter narrows the 13-column detail table.',
      'Custom DOM-based chart, built to show GPA and course-rigor ranges beside each bar.',
      '78 Playwright end-to-end tests cover the calculations, filters, and detail table.',
    ],
  },
  'departmental-data': {
    summary: 'Admissions reporting for individual schools and programs within a university, built into an analytics platform for high school counselors.',
    points: [
      'Owned the feature end to end: department filter, charts, results tables, admission statistics, and CSV export.',
      'The selected department carries through every view, including when counselors switch between saved college lists.',
      'A layered fallback matches unmapped applications to the right university, and defers to official mappings once they exist.',
      'Programs with too little data fall back to university-wide statistics, so related figures always share one population.',
      '72 Vitest unit tests, with the layout checked at four screen widths in Chromium and Firefox.',
    ],
  },
  'analytics-viz': {
    summary: 'A full rebuild of a company’s analytics and visualization system, moving it from a legacy PHP app to Nuxt.',
    points: [
      'Lead QA and developer, alongside the senior developer who led the rebuild.',
      'Planned and ran all testing, checking rebuilt charts and calculations against the old system, edge cases included.',
      'Built features, and fixed legacy bugs and data inconsistencies found along the way.',
    ],
  },
  'git-worktrees': {
    summary: 'A Bash CLI that lets several branches of an application run locally at once, each through its own hostname and port.',
    points: [
      'Each worktree gets its own hostname, upstream port, and checkout path, with no manual proxy edits.',
      'Caddy serves frontends that do not run PHP; nginx serves the PHP applications.',
      'Generated nginx config fragments are bind-mounted through Docker Compose, so routes reload without hardcoded paths.',
      'Symlinked worktrees share the large application tree and keep only branch-specific directories separate.',
      'Session cookies pass through the proxy unchanged on the shared parent domain.',
    ],
  },
  capstone: {
    summary: 'A React and Spring Boot capstone for Nash Consulting that moved healthcare regulatory assessments from Word and email into a shared application.',
    points: [
      'Capstone lead and primary frontend developer: project setup, routing, and navigation.',
      'Scheduling and Agenda views where administrators assign reviews and staff see their work.',
      'Absence tracking and double-booking prevention catch conflicting assignments as schedules are built.',
      'Auth0, later AWS Cognito, with token roles separating administrators from employees.',
      'Security testing on the API and authentication flows.',
    ],
  },
  'piano-pogo': {
    summary: 'A piano-learning game for children, with a lesson roadmap and short games that reinforce note reading.',
    points: [
      'Lesson roadmap grouped into sections, with lessons that unlock in order and a star rating for each one.',
      'Lessons pair a note on the staff with its key on an on-screen piano and a hand-position guide.',
      'Six mini games, such as Seal Chase and Spell Caster, with best-score tracking.',
      'Coins, a daily challenge, and a weekly practice streak bring players back.',
    ],
  },
  'mcs-collision': {
    summary: 'A PyTorch model that predicts robot collisions from five distance sensors and a steering action in a simulator.',
    report: true,
    points: [
      'Inputs: five distance sensors at ±66°, ±33°, and 0°, plus the steering action.',
      'About 11,000 simulated samples, with roughly five non-collisions for every collision.',
      'Supervised network with 64- and 32-unit hidden layers scoring collision risk.',
      'One false positive and five missed collisions in 1,000 test cases.',
    ],
  },
  'mcs-crypto': {
    summary: 'A collection of small experiments in hashing, textbook RSA, and image steganography.',
    points: [
      'Truncated hash digests make birthday collisions easy to observe.',
      'RSA follows a message through encryption and decryption, showing the role of the modular inverse.',
      'Steganography hides and recovers a short message in the least significant bits of image pixels.',
      'Small parameters keep each step visible in the browser; large primes are documented in the repo.',
    ],
  },
  'mcs-kmeans': {
    summary: 'A comparison of clustering initialization strategies on a 300-point dataset.',
    report: true,
    points: [
      'Random initialization against a variant that picks each new centroid by average distance from the existing ones.',
      'The Elbow Method across cluster counts pointed to five clusters for this dataset.',
      'The distance-based variant converged faster and produced tighter clusters.',
      'The browser demo adds canonical K-Means++ seeding to compare against the report’s variant.',
    ],
  },
};
