import type { ReportFormula } from './mcsPortfolio';

/**
 * The text of each project page: what I did, in one panel. Everything worth reading goes here,
 * because nothing sits below the panel except a demo.
 */
export interface CaseStudyContent {
  lead: string;
  overview: string;
  /** A note in the owner's own words, shown as a quote. Written by the owner, never filled in for them. */
  note?: string;
  metric?: { value: string; description: string };
  /** The paper in the MCS Portfolio Report this project became, linked from the text. */
  report?: 'kmeans-paper' | 'neural-network-paper';
  /** The rule the project is built on, for a demo project with no report paper to take it from. */
  formula?: ReportFormula;
  /** For projects with no animation of their own: the small picture from More projects, with what goes in and comes out. */
  snapshot?: { label: string; input: string; output: string };
}

export const caseStudies: Record<string, CaseStudyContent> = {
  'academic-outcome-visualization': {
    lead: 'Counselors can compare admissions outcomes across academic groups and refine the results by entering a value in an optional filter field.',
    overview: 'As feature lead, I ran design reviews with leadership, Product, and Support, built the custom DOM-based chart, and verified its figures against the source records.',
    metric: { value: '78', description: 'Playwright end-to-end tests for data accuracy and chart behavior' },
  },
  'analytics-viz': {
    lead: 'During our team’s PHP-to-Nuxt rebuild, I developed analytics features, fixed legacy bugs, and corrected discrepancies in the reported results.',
    overview: 'As QA lead, I planned the tests and worked with Product Engineering to verify the rebuilt charts and calculations against the original platform.',
  },
  'departmental-data': {
    lead: 'Counselors can review admissions results for a single school or program within a university.',
    overview: 'A shared API carries the selected department through charts, tables, and CSV exports. In one import, the fallback I designed matched every application missing an official mapping to the correct university.',
    metric: { value: '72', description: 'Vitest unit tests, plus layout checks in Chromium and Firefox' },
  },
  'git-worktrees': {
    lead: 'The Bash CLI I wrote runs multiple branches of the same application locally, each with its own hostname and port.',
    overview: 'The tool generates Caddy, nginx, and Docker configuration from one registry. Symlinks let branches of a large PHP application share unchanged directories.',
  },
  doremeadow: {
    lead: 'As DoReMeadow’s sole designer and developer, I created a free piano site for children ages 4–10.',
    overview: 'Children play lessons and games on screen or with a MIDI piano. Parents manage a profile for each child. Node scripts generate the paper-cutout scenery around a character I built in Godot.',
  },
  'ui-refinement-skill': {
    lead: 'My open-source skill helps site owners plan design changes with an AI coding agent.',
    overview: 'The review starts with what visitors need to accomplish. The agent examines layout, keyboard navigation, and reduced-motion behavior, then explains which fixes deserve priority.',
  },
  capstone: {
    lead: 'Our capstone team moved clinic assessments from Word and email into a React and Spring Boot application.',
    overview: 'Reviewers attach photos and notes to each violation and compile findings by department into a report. As frontend lead, I built role-based access with AWS Cognito and tools for assigning reviews, tracking absences, and preventing double-booking.',
  },
  'mcs-collision': {
    lead: 'The PyTorch model I trained estimates collision risk from a simulated robot’s five distance sensors and steering command.',
    overview: 'The network has two hidden layers of 64 and 32 units. Across 1,000 held-out cases, it missed five collisions and raised one false alarm.',
    metric: { value: '~11k', description: 'Simulated samples, about five non-collisions per collision' },
    report: 'neural-network-paper',
  },
  'mcs-kmeans': {
    lead: 'On the same dataset, I compared random K-Means starting centers with the course’s distance-based method.',
    overview: 'Choosing the point farthest on average from existing centers produced tighter clusters in fewer iterations on this dataset. The demo traces both methods and plots their final loss.',
    metric: { value: '300', description: 'Data points, with five clusters selected by the elbow method' },
    report: 'kmeans-paper',
  },
  sierpinski: {
    lead: 'In my browser version of the chaos game, one repeated step draws the Sierpiński triangle.',
    overview: 'Each new point falls halfway between the previous point and a randomly chosen corner. After a few hundred steps, the triangular pattern emerges.',
    formula: {
      parts: [{ text: 'P', italic: true }, { text: 'ₙ₊₁ = ' }, { frac: { num: 'Pₙ + V', den: '2' } }],
      speech: 'P sub n plus 1 equals P sub n plus V, over 2',
      legend: [
        { symbol: 'Pₙ', meaning: 'the current point' },
        { symbol: 'V', meaning: 'a randomly chosen corner of the triangle' },
      ],
    },
    metric: { value: '20,000', description: 'Points the fast mode can plot' },
  },
  'robot-safety-filter': {
    lead: 'A neural network and LiDAR geometry check a simulated robot’s driving commands together and veto the ones likely to cause a crash.',
    overview: 'The two methods make different mistakes. Over 500 drives on unseen maps, geometry alone crashed in 7.2%, the network alone in 8.0%, and the two together in 0.6%.',
    snapshot: { label: 'Checking a command', input: 'LiDAR scan, current speed, and 55 possible commands', output: 'Risky commands vetoed, best safe one driven' },
  },
  'mcs-crypto': {
    lead: 'Three exercises from my cryptography coursework explore hashing, RSA encryption, and image steganography.',
    overview: 'One exercise follows a message through encryption and decryption. Another stores and retrieves text in an image.',
    snapshot: { label: 'Textbook RSA example', input: 'Plaintext message and public key', output: 'Ciphertext, then plaintext recovered with the private key' },
  },
  'density-classification': {
    lead: 'My Naïve Bayes classifier recognizes handwritten digits using each image’s mean brightness and the spread of its pixel values.',
    overview: 'After fitting the model to labeled digits, I measured its accuracy on held-out images.',
    snapshot: { label: 'Feature classification', input: 'Handwritten digit image', output: 'Class probabilities and predicted digit' },
  },
  'property-management': {
    lead: 'My Excel application automates rental tracking and recurring reports.',
    overview: 'VBA updates the records, and each user’s role determines which property data they see.',
    snapshot: { label: 'Property and reporting workflow', input: 'Authorized user and rental records', output: 'Updated property records and automated reports' },
  },
  'mcs-mnist': {
    lead: 'Draw a digit and my browser sketchpad predicts its label.',
    overview: 'The original MNIST lab used convolutional networks. The sketchpad matches an 8×8 copy of your drawing to digit templates using cosine similarity.',
    snapshot: { label: 'Pattern recognition', input: '28 × 28 drawing', output: '8 × 8 template similarity and predicted digit' },
  },
  'mcs-matching': {
    lead: 'My Gale–Shapley visualizer matches residents to hospitals one proposal at a time.',
    overview: 'Each acceptance, rejection, and reassignment shows how both sides’ preferences shape the final stable matching.',
    snapshot: { label: 'Matching example', input: 'Resident and hospital preference lists', output: 'Stable assignments after proposals and replacements' },
  },
  'mcs-lexer': {
    lead: 'Inspired by a compilers course, I wrote a Python lexer for a small programming language.',
    overview: 'It recognizes keywords, identifiers, numbers, and operators, with line numbers for unrecognized input.',
    snapshot: { label: 'Tokenization example', input: 'if x > 42', output: 'KEYWORD · ID · OP · NUM' },
  },
  'mcs-sdn': {
    lead: 'In a graduate network security course, I studied packet filtering and anomaly detection.',
    overview: 'These exercises compare stateful and stateless filters and trace how a software-defined network controller applies forwarding rules.',
    snapshot: { label: 'Packet filtering', input: 'Packet headers and flow policy', output: 'Allow or deny forwarding decision' },
  },
  'ants-sphere': {
    lead: 'To study the role of chance in an ant’s path, I simulated random walks on a sphere in Processing.',
    overview: 'The sphere rotates with the mouse, making it easy to follow the ants. Their paths offer a baseline for comparison with real ant movement.',
    snapshot: { label: 'Random-walk simulation', input: 'Ant positions and random movement', output: 'Evolving paths on a rotating sphere' },
  },
};
