// Work projects use drawn illustrations, never screenshots of the company's product.
import outcomeArt from '../assets/projects/academic-outcome-visualization.svg';
import analyticsArt from '../assets/projects/analytics-viz.svg';
import departmentArt from '../assets/projects/departmental-data.svg';
import worktreeArt from '../assets/projects/git-worktrees.svg';

const img = (path: string) => `${import.meta.env.BASE_URL}images/${path}`;

export function projectHref(id: string) {
  return `/projects#${id}`;
}

/** A demo runs on its project's page, in the section with id "demo". */
export function demoHref(demoId: string) {
  const project = projects.find((p) => p.demoId === demoId);
  return project ? `/projects/${project.id}#demo` : '/projects';
}

/**
 * First demo built for a course, or undefined if none.
 * Some courses (CSE 575) back more than one demo; the first is the primary.
 */
export function demoIdForCourse(code: string) {
  return projects.find((p) => p.courseCode === code && p.demoId)?.demoId;
}

export function projectGithubHref(project: Project): string | undefined {
  return project.githubUrl;
}

/**
 * Private repos 404 for anyone without access, so the GitHub button routes
 * to the contact form instead, with the request message pre-filled.
 */
export function requestAccessHref(project: Project): string | undefined {
  if (!project.githubUrl || project.publicRepo) return undefined;
  const repoName = project.githubUrl.replace(/\/$/, '').split('/').pop();
  const message = `Hi, I'd like to request access to the "${project.title}" GitHub repo (${repoName}).`;
  return `/contact?message=${encodeURIComponent(message)}`;
}

export const REPO_COLLISION_PREDICTOR = 'https://github.com/gislamog/cse571-collision-prediction';
export const REPO_SKILLS = 'https://github.com/gislamog/skills';

export interface Project {
  id: string;
  title: string;
  tags: string[];
  tone: string;
  description: string;
  highlights: string[];
  image?: string;
  /** Screenshots shown as an auto-advancing slideshow; takes precedence over `image`. */
  images?: string[];
  liveUrl?: string;
  demoId?: string;
  courseCode?: string;
  githubUrl?: string;
  /** Anyone can open the repo, so link to it instead of the request-access form. */
  publicRepo?: boolean;
  /** Public code of an earlier version, when the current version's repo is private. */
  earlierRepo?: { label: string; url: string };
  /** A short muted loop the card plays on hover. */
  hoverVideo?: string;
  /** Shown in place of the title on the card. */
  logo?: string;
}

export const projects: Project[] = [
  {
    id: 'academic-outcome-visualization',
    title: 'Academic Outcome Visualization',
    tags: ['Nuxt', 'Vue', 'TypeScript', 'Data Visualization'],
    tone: 'teal',
    image: outcomeArt,
    description:
      'An interactive data visualization for comparing outcome distributions across academic groups.',
    highlights: [
      'Led the project from defining the problem to building and validating the feature',
      'Made it easier to compare results across colleges without losing sight of the overall picture',
      'Checked the results against the original records',
    ],
  },
  {
    id: 'departmental-data',
    title: 'Admissions Reporting by Department',
    tags: ['Nuxt', 'Vue', 'TypeScript', 'MySQL', 'Vitest'],
    tone: 'teal',
    image: departmentArt,
    description:
      'Admissions reporting for individual schools and programs within a university, so counselors can see results for a specific program instead of only the university overall.',
    highlights: [
      'Owned the feature across filters, charts, results tables, admission statistics, and CSV export',
      'Designed a layered fallback that matched every unmapped application in a real import to the right university, and defers to official mappings as soon as they exist',
      'Added 72 unit tests and checked the layout across screen sizes in Chromium and Firefox',
    ],
  },
  {
    id: 'analytics-viz',
    title: 'Analytics Platform Rebuild',
    tags: ['Nuxt', 'Vue', 'PHP', 'Data Visualization'],
    tone: 'teal',
    image: analyticsArt,
    description:
      'A rebuild of a company’s analytics system from a legacy PHP app to Nuxt, as a developer and the QA lead.',
    highlights: [
      'Planned and ran all testing for the rebuild, and checked the new calculations against the old system',
      'Built features, and found and fixed legacy bugs and data inconsistencies',
      'Worked alongside a senior engineer through a large refactor',
    ],
  },
  {
    id: 'doremeadow',
    title: 'DoReMeadow',
    tags: ['JavaScript', 'Cloudflare Workers', 'Game'],
    tone: 'coral',
    images: [
      img('projects/doremeadow/home.jpg'),
      img('projects/doremeadow/learn.jpg'),
      img('projects/doremeadow/games.jpg'),
      img('projects/doremeadow/songs.jpg'),
    ],
    liveUrl: 'https://doremeadow.com/',
    earlierRepo: { label: 'Version 1 on GitHub', url: 'https://github.com/gislamog/DoReMeadow-V1-frontend-public' },
    hoverVideo: img('projects/doremeadow/home.webm'),
    logo: img('projects/doremeadow/logo.webp'),
    description:
      'A free piano-learning site for children ages 4 to 10, set in a meadow made of paper cutouts. Children follow short lessons from their first note to both hands, play songs they may already know, and practice through games.',
    highlights: [
      'Lessons grouped into sections, from C, E, and G to both hands, that unlock in order',
      'Lessons that meet a note, find it, tell two apart, and place it on the staff',
      'Songs grouped from three notes to both hands, each waiting for the right key',
      'Practice games, such as Balloon Pop and Seal Chase, each built around one skill',
    ],
  },
  {
    id: 'ui-refinement-skill',
    title: 'UI Refinement Skill',
    tags: ['AI Agents', 'UX', 'Accessibility'],
    tone: 'violet',
    description:
      'An agent skill for AI coding agents: it inspects a website, points out improvements the owner may not know to ask for, and plans them with the owner as a short roadmap.',
    highlights: [
      'Starts at the project’s actual stage: page purpose, content, visual language, components, then verification',
      'Reference guides for UI audits, microinteractions, and WebGL ideas with live demos',
      'Accessibility checks with WAVE, Lighthouse, or axe-core, plus keyboard, mobile, and reduced-motion testing',
    ],
    githubUrl: 'https://github.com/gislamog/ui-refinement-skill',
    publicRepo: true,
  },
  {
    id: 'git-worktrees',
    title: 'Git Worktree CLI',
    tags: ['Git', 'nginx', 'Caddy', 'Docker'],
    tone: 'navy',
    image: worktreeArt,
    description:
      'Automated parallel git worktrees behind Caddy and nginx so several branches run locally at once, each with its own checkout, upstream port, and hostname. A bash operator CLI generates reverse-proxy config and Docker bind mounts instead of hardcoding ports and paths per branch. Session cookies pass through the proxy unchanged on the shared parent domain.',
    highlights: [
      'Split the proxy stack: Caddy for frontends that do not execute PHP and can keep running; nginx for PHP apps that reload to pick up new server blocks',
      'Dynamic nginx include of generated *.conf fragments, bind-mounted into the container via Docker Compose so worktree routes are imported rather than hardcoded',
      'Symlink-mirror worktrees: a large PHP application tree stays shared; only the directories that change per branch are unique',
    ],
    githubUrl: REPO_SKILLS,
  },
  {
    id: 'capstone',
    title: 'Healthcare Regulatory Assessment Platform',
    tags: ['React', 'Full-Stack', 'Capstone'],
    tone: 'navy',
    courseCode: 'SER 401/402',
    description:
      'Primary frontend developer on a two-semester Nash Consulting capstone. React and Spring Boot platform that replaced Word-and-email workflows for healthcare regulatory assessments.',
    highlights: [
      'Led the project setup and frontend development as the senior-year capstone lead',
      'Set up the React and Spring Boot project, including routing and primary navigation',
      'Implemented Auth0 (later AWS Cognito) with roles on the token so administrators could review the full engagement and employees were limited to their assigned work',
      'Built employee scheduling with absence tracking, double-booking prevention, and an admin Agenda for assigning review tasks',
      'Performed security testing on the API and auth flows alongside frontend development',
    ],
  },
  {
    id: 'mcs-collision',
    title: 'Robot Collision Predictor',
    tags: ['PyTorch', 'Machine Learning'],
    tone: 'violet',
    images: [
      img('projects/collision-predictor/sensors.png'),
      img('projects/collision-predictor/prediction.png'),
      img('projects/collision-predictor/steer.png'),
    ],
    description:
      'Supervised model predicting robot collisions from multi-angle sensors and steering. Selected as MCS Portfolio Project #2.',
    highlights: [
      '5 distance sensors at ±66°, ±33°, and 0° plus steering action as inputs',
      '~11,000 samples with class imbalance; 64→32 hidden layers with ReLU and sigmoid output',
    ],
    demoId: 'robot-ml',
    courseCode: 'CSE 571',
    githubUrl: 'https://github.com/gislamog/collision-predictor',
  },
  {
    id: 'mcs-kmeans',
    title: 'Choosing Starting Centers for K-Means',
    tags: ['Python', 'Unsupervised Learning'],
    tone: 'gold',
    image: img('projects/kmeans-clustering.png'),
    description:
      'Comparative analysis of K-Means vs. K-Means++ initialization using the Elbow Method. MCS Portfolio Project #1.',
    highlights: [
      'Clustered a 300-point dataset with both K-Means and K-Means++, using the Elbow method to pick the optimal cluster count',
      'Evaluated convergence behavior and local minima risks',
      'Compared random initialization against a max-average-distance K-Means++ variant, which converged faster and produced tighter clusters',
      'Browser demo compares random and course-variant seeding on the same points',
    ],
    demoId: 'kmeans',
    courseCode: 'CSE 575',
    githubUrl: 'https://github.com/gislamog/kmeans-strategy',
  },
  {
    id: 'robot-safety-filter',
    title: 'Robot Safety Filter',
    tags: ['Python', 'PyTorch', 'Robotics'],
    tone: 'violet',
    description:
      'A filter that vetoes risky driving commands for a simulated robot, using a neural network and LiDAR geometry together.',
    highlights: [
      'On 500 drives over unseen maps, geometry alone crashed in 7.2% and the combined filter in 0.6%',
      'Custom simulator with random maps, limited acceleration, and a noisy 36-beam LiDAR',
      'Training, validation, and test data split by map, with calibrated risk estimates',
    ],
    githubUrl: 'https://github.com/gislamog/robot-safety-filter',
    publicRepo: true,
  },
  {
    id: 'mcs-crypto',
    title: 'Applied Cryptography Playground',
    tags: ['C#', 'RSA'],
    tone: 'violet',
    description:
      'Educational rebuild of hashing, RSA with Extended Euclid, and LSB steganography from Applied Cryptography. Small parameters in the browser, large primes documented in the repo.',
    highlights: [
      'Birthday collisions on truncated hashes',
      'RSA encrypt/decrypt with modular inverse',
      'Hide and recover a message in image LSBs',
    ],
    demoId: 'crypto',
    courseCode: 'CSE 539',
    githubUrl: 'https://github.com/gislamog/applied-cryptography',
  },
  {
    id: 'density-classification',
    title: 'Handwritten Digit Classification with Naïve Bayes',
    tags: ['Python', 'Machine Learning', 'Classification'],
    tone: 'gold',
    description:
      'Extracted features from handwritten digit images and trained a Naïve Bayes classifier to distinguish between them, evaluating accuracy against held-out test images.',
    highlights: [
      'Built a feature-extraction pipeline over handwritten digit images',
      'Trained and evaluated a Naïve Bayes classifier for digit classification',
      'Measured classification accuracy against a held-out test set',
    ],
  },
  {
    id: 'property-management',
    title: 'Property Tracking and Reporting in Excel',
    tags: ['VBA', 'Excel', 'Automation'],
    tone: 'navy',
    description:
      'A VBA-driven Excel application for property management, with role-based access to protect sensitive data and automated tracking and reporting.',
    highlights: [
      'Built role-based access controls in Excel/VBA to keep property data secure by user role',
      'Automated property tracking and reporting to replace manual spreadsheet upkeep',
    ],
  },
  {
    id: 'mcs-mnist',
    title: 'Digit Classification Sketchpad',
    tags: ['Neural Networks'],
    tone: 'gold',
    description:
      'Draw a digit and classify it with 8×8 templates, a browser-friendly companion to the CSE 575 MNIST neural-network lab.',
    highlights: [
      'Downsample a 28×28 drawing and score cosine similarity',
      'Course lab trained CNNs on MNIST; this demo stays fully client-side',
    ],
    demoId: 'mnist',
    courseCode: 'CSE 575',
  },
  {
    id: 'mcs-matching',
    title: 'Stable Matching Visualizer',
    tags: ['Algorithms'],
    tone: 'coral',
    description:
      'Step through Gale–Shapley for residents and hospitals from Foundations of Algorithms.',
    highlights: [
      'Proposer-optimal matching',
      'Visible propose / accept / reject / replace steps',
    ],
    demoId: 'stable-matching',
    courseCode: 'CSE 551',
    githubUrl: 'https://github.com/gislamog/stable-matching',
  },
  {
    id: 'mcs-lexer',
    title: 'Mini Language Lexer',
    tags: ['Python', 'Compilers'],
    tone: 'teal',
    description:
      'Original Python tokenizer for a tiny language: keywords, identifiers, integers, reals, and operators. Inspired by CSE 340 without publishing course starter files.',
    highlights: [
      'Live tokenization as you type',
      'Line numbers and error tokens',
    ],
    demoId: 'lexer',
    courseCode: 'CSE 340',
    githubUrl: 'https://github.com/gislamog/mini-lexer',
  },
  {
    id: 'mcs-sdn',
    title: 'SDN Stateless Firewall Exercises',
    tags: ['Network Security'],
    tone: 'navy',
    description:
      'High-level exercises on packet filters, SDN flow rules, and anomaly detection from Advanced Computer Network Security. Architecture only, no attack scripts.',
    highlights: [
      'Stateless vs stateful filtering',
      'Where SDN controllers install allow/deny flows',
    ],
    courseCode: 'CSE 548',
    githubUrl: 'https://github.com/gislamog/sdn-firewall-notes',
  },
  {
    id: 'ants-sphere',
    title: 'Ants on a Sphere',
    tags: ['Processing', 'Simulation', 'Visualization'],
    tone: 'coral',
    description: 'Textured sphere in space, mouse-driven rotation, and random-walking ants, built to make chance visible so real paths can be compared against it.',
    highlights: [
      'Random walks on a spherical surface against a space backdrop',
      'Inspired by asking whether ant paths (and other natural paths) are random',
    ],
    demoId: 'ants-sphere',
  },
  {
    id: 'sierpinski',
    title: 'Sierpiński’s Triangle',
    tags: ['TypeScript', 'Canvas', 'Fractals'],
    tone: 'teal',
    description:
      'A browser demo of the chaos game: start from one point, repeatedly move halfway toward a randomly chosen corner, and a Sierpiński triangle appears.',
    highlights: [
      'A walkthrough mode that shows each step: the chosen corner, the line to it, and the new midpoint',
      'A fast mode that plots up to 20,000 points',
    ],
    demoId: 'sierpinski',
  },
];
