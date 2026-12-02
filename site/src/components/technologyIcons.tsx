import type { CSSProperties } from 'react';
import type { IconType } from 'react-icons';
import {
  SiCaddy, SiDocker, SiDotnet, SiExpo, SiGit, SiGnubash, SiJavascript, SiMysql, SiNestjs, SiNginx, SiNuxt, SiPhp,
  SiProcessingfoundation, SiPython, SiPytorch, SiReact, SiSpringboot, SiTypeorm, SiTypescript, SiVitest, SiVuedotjs,
} from 'react-icons/si';
import {
  TbBinaryTree, TbBrain, TbBrandReactNative, TbChartDots3, TbChartHistogram, TbCode, TbDeviceGamepad2,
  TbFileTypeXls, TbHash, TbKey, TbLayersIntersect, TbLock, TbMusic, TbNetwork, TbRobot, TbSchool, TbStack2,
} from 'react-icons/tb';
import godotLogo from '../assets/brands/godot.png';
import playwrightLogo from '../assets/brands/playwright.png';
import type { profile } from '../data/profile';

type Technology = (typeof profile.tech)[number];
type TagIcon = IconType | string;

export const technologyIcons = {
  JavaScript: SiJavascript,
  Python: SiPython,
  React: SiReact,
  Nuxt: SiNuxt,
  Vue: SiVuedotjs,
  Playwright: playwrightLogo,
  PyTorch: SiPytorch,
  Godot: godotLogo,
} satisfies Record<Technology, TagIcon>;

/** Brand logos for technology tags, plus a matching glyph for topic tags,
    so every pill on the site carries an icon like the Home page stack. */
const tagIcons: Record<string, TagIcon> = {
  ...technologyIcons,
  TypeScript: SiTypescript,
  PHP: SiPhp,
  MySQL: SiMysql,
  Docker: SiDocker,
  Git: SiGit,
  Bash: SiGnubash,
  nginx: SiNginx,
  Caddy: SiCaddy,
  'Spring Boot': SiSpringboot,
  'React Native': TbBrandReactNative,
  Expo: SiExpo,
  NestJS: SiNestjs,
  TypeORM: SiTypeorm,
  Vitest: SiVitest,
  // The C# brand mark is the text "C#", which doubled the label; use .NET instead.
  'C#': SiDotnet,
  Processing: SiProcessingfoundation,
  VBA: TbFileTypeXls,
  Excel: TbFileTypeXls,
  'data visualization': TbChartHistogram,
  visualization: TbChartHistogram,
  edtech: TbSchool,
  capstone: TbSchool,
  'machine learning': TbBrain,
  'neural networks': TbBrain,
  'unsupervised learning': TbChartDots3,
  clustering: TbChartDots3,
  classification: TbChartDots3,
  'music education': TbMusic,
  game: TbDeviceGamepad2,
  robotics: TbRobot,
  rsa: TbKey,
  hashing: TbHash,
  'network security': TbLock,
  algorithms: TbBinaryTree,
  compilers: TbCode,
  simulation: TbLayersIntersect,
  'full-stack': TbStack2,
  automation: TbNetwork,
};

/** Brand colors (softened for the dark theme), keyed like tagIcons. */
const tagColors: Record<string, string> = {
  JavaScript: '#eed477', Python: '#9bbbe7', React: '#a1d7e8', 'React Native': '#a1d7e8', Nuxt: '#91dcb7',
  Vue: '#90cbb0', PyTorch: '#efa58f', TypeScript: '#8fb5e8', PHP: '#aab3e3', MySQL: '#8fb9cf', Docker: '#8cc2f0',
  Git: '#f0a18c', Bash: '#b9e0a5', nginx: '#8fd19e', Caddy: '#8fd9c9', 'Spring Boot': '#9fd88f', NestJS: '#f08fa2',
  TypeORM: '#f2b38c', Vitest: '#d6e38f', 'C#': '#c4a3ee', Expo: '#e6e2f0',
};

function lookup(tag: string) {
  return tagIcons[tag] ?? tagIcons[tag.toLowerCase()];
}

export function TechnologyIcon({ technology, className }: { technology: string; className: string }) {
  const Icon = lookup(technology);
  if (!Icon) return null;
  return typeof Icon === 'string'
    ? <img src={Icon} className={className} alt="" />
    : <Icon className={className} aria-hidden="true" focusable="false" />;
}

/** A static tag pill with its icon, matching the Home page technology pills. */
export function TagPill({ tag }: { tag: string }) {
  const color = tagColors[tag];
  return (
    <li className="portfolio-pill portfolio-pill--static portfolio-tag" data-brand={tag}
      style={color ? ({ '--tech-icon-color': color } as CSSProperties) : undefined}>
      <TechnologyIcon technology={tag} className="portfolio-tech-icon" />
      <span>{tag}</span>
    </li>
  );
}
