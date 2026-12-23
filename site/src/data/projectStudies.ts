// Copy for each project page: one line on what it is, then short, specific points.
// Projects without an entry fall back to their description and highlights.
export interface ProjectStudy {
  summary: string;
  points: string[];
  report?: boolean;
}

export const projectStudies: Record<string, ProjectStudy> = {
  'academic-outcome-visualization': {
    summary: 'An interactive data visualization for comparing outcome distributions across academic groups.',
    points: [
      'Technical lead, running the design meetings with leadership, product, and support.',
      'Developed an interactive visualization to compare distributions across academic groups.',
      'Custom DOM-based chart designed for the visualization’s layout and interactions.',
      '78 Playwright end-to-end tests cover data accuracy and interaction behavior.',
    ],
  },
  'departmental-data': {
    summary: 'Admissions reporting for individual schools and programs within a university, built into an analytics platform for high school counselors.',
    points: [
      'Owned it end to end, from the data model and upload process to the filter, charts, statistics, and CSV export.',
      'Changed the main API the analytics page uses for institution data. Every view reads from it, so the change touched all of them.',
      'A fallback matches unmapped applications to the right university until an official mapping exists.',
      '72 Vitest unit tests, with the layout checked in Chromium and Firefox.',
    ],
  },
  'analytics-viz': {
    summary: 'A full rebuild of a company’s analytics and visualization system, moving it from a legacy PHP app to Nuxt.',
    points: [
      'Developer and QA lead, alongside the senior developer who led the rebuild.',
      'Planned and ran all testing, checking rebuilt charts and calculations against the old system, edge cases included.',
      'Built features, and fixed legacy bugs and data inconsistencies found along the way.',
    ],
  },
  'git-worktrees': {
    summary: 'A Bash CLI that lets several branches of an application run locally at once, each through its own hostname and port.',
    points: [
      'One command runs a branch at its own hostname and port, with no manual proxy edits.',
      'Works for apps that run on their own and for PHP apps that need a shared codebase.',
      'Caddy and nginx routes are generated from one registry file, never edited by hand.',
    ],
  },
  'ui-refinement-skill': {
    summary: 'An agent skill that makes an AI coding agent a website design partner, finding the improvements a site owner may not know to ask for.',
    points: [
      'Inspects the real site first, then proposes a small roadmap that starts at the project’s current stage.',
      'Explains each idea as what was observed, what to change, and why it helps, and asks before big changes.',
      'Treats animation as a hierarchy: one signature effect, ambient motion, invited interactions, and small discoveries.',
      'Reference guides for UI audits, microinteractions, and WebGL effects with live demos.',
      'Ends each phase with accessibility checks (WAVE, Lighthouse, axe-core) and keyboard, mobile, and reduced-motion testing.',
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
  doremeadow: {
    summary: 'A piano-learning site for children ages 4 to 10, set in a paper-cutout meadow, where lessons, songs, and games all teach real note reading.',
    points: [
      'Lessons grouped into sections, from three notes to both hands, that unlock in order.',
      'Each note comes back five ways: meet it, find it, tell it apart, place it on the staff, and copy it by ear.',
      'Songs children may already know, from three notes to both hands; each one waits for the right key.',
      'Five games, such as Balloon Pop and Seal Chase, each built around one skill.',
      'Paper scenes are drawn by Node build scripts; the character is animated in Godot and exported to the site as SVG parts.',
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
