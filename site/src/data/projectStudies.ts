export interface ProjectStudy {
  summary: string;
  role: string;
  sections: { title: string; text: string }[];
  report?: boolean;
}

export const projectStudies: Record<string, ProjectStudy> = {
  'academic-quintiles': {
    summary: 'An admissions analytics feature that shows schools how students with similar academic records did at colleges of different selectivity.',
    role: 'I worked with leadership, product, and support to define what counselors needed to learn from the data, then led development of the feature.',
    sections: [
      { title: 'Compare similar students', text: 'I grouped students with similar academic records so users could see how they fared at colleges with different levels of selectivity.' },
      { title: 'Keep the bigger picture in view', text: 'Users can focus on a group of colleges while still seeing the overall pattern, then look at the individual records behind the results.' },
      { title: 'Check the results', text: 'I checked the design against the source data and validated the finished view against the original application records.' },
    ],
  },
  'departmental-data': {
    summary: 'Admissions reporting for individual schools and programs within a university, built into an analytics platform for high school counselors.',
    role: 'I owned the feature from the filter through every view that uses it: charts, results tables, admission statistics, and CSV export.',
    sections: [
      { title: 'Answer a more specific question', text: 'Counselors could see how their students did at a university overall. At universities that admit by school or program, they also needed to know how students did when applying to one program, such as engineering. I added a department filter and carried the selection through the chart, results table, statistics, and export, including how it behaves when a counselor switches between saved groups of colleges.' },
      { title: 'Handle data that does not map cleanly', text: 'Some imported applications name a college and major that have not been mapped to a department yet. I analyzed the existing data and designed a layered fallback that matches each one to the right university, so it still counts toward that university’s totals and appears under “No department.” It resolved all 719 unmapped names in a real import, and a final catch-all handles new data that does not match any known pattern. The fallback lives only in the interface, so as soon as an official mapping is added to the database, the view picks it up automatically.' },
      { title: 'Keep the numbers comparable', text: 'When a program does not have enough data, the view falls back to university-wide statistics. Related figures always come from the same population, so counselors are never comparing a program rate against a university rate by accident.' },
      { title: 'Test before it ships', text: 'I added 72 Vitest unit tests, verified the database change in a test environment, and checked the layout at four screen widths in Chromium and Firefox. I also demoed the feature to the team that supports schools.' },
    ],
  },
  'analytics-viz': {
    summary: 'A full rebuild of a company’s analytics and visualization system, moving it from a legacy PHP app to Nuxt.',
    role: 'I was the lead QA engineer and a developer on the project, working alongside the senior developer who led the rebuild.',
    sections: [
      { title: 'Own quality for the whole rebuild', text: 'I planned and ran all of the testing for the project and checked that the rebuilt charts and calculations matched the old system, including the edge cases real accounts run into.' },
      { title: 'Build and fix along the way', text: 'Alongside testing, I built features, and found and fixed legacy bugs and data inconsistencies.' },
      { title: 'Learn from a large refactor', text: 'Working next to a senior engineer through a rebuild of this size gave me a close look at how a large migration is planned and carried out.' },
    ],
  },
  'git-worktrees': {
    summary: 'A Bash CLI that lets several branches of an application run locally at once, each through its own hostname and port.',
    role: 'I built the CLI and automated local routing, container mounts, and worktree setup.',
    sections: [
      { title: 'Make parallel checkouts runnable', text: 'Checking out multiple branches is only part of running them in parallel. Each branch also needs a hostname, upstream port, and checkout path. I put those details under the same CLI so branch setup did not depend on manually editing proxy configuration.' },
      { title: 'Route each branch to its own environment', text: 'Caddy handles frontends that do not execute PHP, while nginx serves PHP applications. The CLI generates nginx configuration fragments that Docker Compose bind-mounts into the container. nginx can then reload its routes without hardcoded paths for each branch.' },
      { title: 'Share what does not need a separate checkout', text: 'Symlink-based worktrees share the large application tree while keeping branch-specific directories separate. The setup supports separate local environments without copying the entire tree for every branch.' },
    ],
  },
  capstone: {
    summary: 'A React and Spring Boot capstone for Nash Consulting that moved healthcare regulatory assessments from Word and email into a shared application.',
    role: 'Primary frontend developer and capstone lead on project setup, navigation, scheduling, and access flows.',
    sections: [
      { title: 'Turn assignments into a shared workflow', text: 'I set up the React frontend and Spring Boot application, including routing and navigation. The scheduling and Agenda interfaces gave administrators a place to assign reviews and staff a place to see their work.' },
      { title: 'Make scheduling constraints explicit', text: 'I implemented absence tracking and double-booking prevention alongside employee scheduling, so conflicting assignments could be identified as schedules were being built.' },
      { title: 'Scope access by role', text: 'I implemented authentication with Auth0, later moved to AWS Cognito, and used token roles to distinguish administrators who could review the full engagement from employees who saw assigned work. I also tested the API and authentication flows.' },
    ],
  },
  'piano-pogo': {
    summary: 'A piano-learning game for children, with a lesson roadmap and short games that reinforce note reading.',
    role: 'Built the learning experience around progression, on-screen piano practice, and feedback.',
    sections: [
      { title: 'Make the next lesson clear', text: 'The lesson roadmap groups material into sections and shows completed, current, and locked lessons. Star ratings and section progress make it easy to see what has been practiced and where to resume.' },
      { title: 'Give the same skills several ways to stick', text: 'Lessons connect notes on the staff to keys on an on-screen piano. Games give children short, distinct tasks, such as playing a note, recognizing a melodic step or skip, and spelling words with note letters.' },
      { title: 'Give practice visible feedback', text: 'The captured game screens show best scores and a daily challenge, while the lesson screen shows a practice streak. These are examples from the available build screenshots.' },
    ],
  },
  'mcs-collision': {
    summary: 'A PyTorch model that predicts robot collisions from five distance sensors and a steering action in a simulator.',
    role: 'Collected simulated training data, built the model, and evaluated its prediction errors.',
    report: true,
    sections: [
      { title: 'Collect inputs and labels in simulation', text: 'Each sample paired five distance readings and a steering action with a collision label. The resulting dataset contained about 11,000 samples, with roughly five non-collisions for every collision.' },
      { title: 'Train and evaluate the classifier', text: 'I trained a supervised PyTorch network with 64- and 32-unit hidden layers to score collision risk. The report records one false positive and five missed collisions in 1,000 test cases from the simulated environment.' },
    ],
  },
  'mcs-crypto': {
    summary: 'A collection of small experiments in hashing, textbook RSA, and image steganography.',
    role: 'Built educational examples that expose intermediate results so each transformation can be inspected.',
    sections: [
      { title: 'Compare hashing and encryption', text: 'The hashing exercise uses truncated digests to make collisions observable. The RSA exercise follows a message through encryption and decryption and exposes the role of the modular inverse.' },
      { title: 'Inspect changes to an image', text: 'The steganography exercise embeds and recovers a short message using the least significant bits of image pixels. The examples are designed for learning and use deliberately small parameters.' },
    ],
  },
  'mcs-kmeans': {
    summary: 'A comparison of clustering initialization strategies on a 300-point dataset.',
    role: 'Implemented and compared initialization approaches and analyzed their convergence and clustering loss.',
    report: true,
    sections: [
      { title: 'Compare how clusters are seeded', text: 'I compared random initialization with a variant that chose new centroids using average distance from existing centroids. I used the Elbow Method to compare loss across cluster counts and identified an elbow around five clusters for this dataset.' },
      { title: 'Observe convergence and local minima', text: 'On the course dataset, the max-average-distance variant converged faster and produced tighter clusters than random initialization. The browser demo also offers canonical K-Means++ seeding, so visitors can compare it with the variant used in the report.' },
    ],
  },
};
