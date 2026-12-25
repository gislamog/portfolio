/** The degree documents shown as reading pages under Education. */
export const exploreArticles = {
  'mcs-portfolio': {
    title: 'MCS Portfolio Report',
    description: 'Two research papers on clustering and collision prediction, with the experimental methods and full results.',
  },
  'big-data-cert': {
    title: 'ASU Big Data Professional Certification',
    description: 'A certification for graduate coursework in data mining, statistical machine learning, and data visualization.',
  },
};

export type ExploreArticleId = keyof typeof exploreArticles;

export const educationDocuments = {
  'mcs-portfolio': '/education/mcs-portfolio',
  'big-data-cert': '/education/big-data',
} as const satisfies Record<ExploreArticleId, string>;

/**
 * Old links to pages that no longer exist: Explore's documents, and the course write-ups,
 * which the MCS Portfolio Report covers in full, so they now go to their project.
 */
export const retiredArticles: Record<string, string> = {
  ...educationDocuments,
  'kmeans-initialization': '/projects/mcs-kmeans',
  'robot-collision-prediction': '/projects/mcs-collision',
};

export const experiments = {
  kmeans: {
    title: 'K-Means vs. K-Means++',
    description: 'Choose a cluster count to compare random and distance-based starting centers.',
  },
  'robot-ml': {
    title: 'Robot Collision Predictor',
    description: 'Collect sensor readings, train a model in your browser, then drive the robot.',
  },
  sierpinski: {
    title: 'Sierpiński’s Triangle',
    description: 'Walkthrough shows each step. Turn it off to draw the triangle faster.',
  },
};

export type ExperimentId = keyof typeof experiments;

export function getExperiment(id: string): ExperimentId | undefined {
  return Object.prototype.hasOwnProperty.call(experiments, id) ? id as ExperimentId : undefined;
}
