import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import react from '@vitejs/plugin-react';
import { createServer, resolveConfig } from 'vite';

const config = await resolveConfig({}, 'build', 'production');
const base = config.base;
const output = resolve(config.root, config.build.outDir);
const template = await readFile(resolve(output, 'index.html'), 'utf8');
const server = await createServer({
  configFile: false,
  root: config.root,
  mode: 'production',
  base,
  plugins: [react()],
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

async function writeRoute(route, title, description, body = '') {
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)} | Gulsum Islamoglu</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const directory = resolve(output, route);
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), html);
}

try {
  const { educationDocuments, exploreArticles, experiments } = await server.ssrLoadModule('/src/data/explore.ts');
  const { projects } = await server.ssrLoadModule('/src/data/projects.ts');
  const { ExploreArticleDocument } = await server.ssrLoadModule('/src/pages/ExploreArticleDocument.tsx');
  const routeShells = [
    ['experience', 'Work', 'Full-stack development and test automation, most recently on an analytics platform for schools.'],
    ['education', 'Education', 'A master’s in computer science, finished while working full time as a software engineer, built on a degree in software engineering.'],
    ['projects', 'Projects', 'Production features, independent applications, and interactive experiments.'],
    ['explore', 'Explore', 'Interactive machine learning demos, a Sierpiński triangle you can build point by point, and other small experiments.'],
    ['contact', 'Contact', 'Send Gulsum Islamoglu a message, or connect on LinkedIn, GitHub, and Handshake.'],
    ['about', 'About Gulsum Islamoglu', 'Gulsum Islamoglu, software engineer.'],
    ['demos', 'Interactive experiments', 'Explore interactive experiments and investigations.'],
    ['learning', 'Explore', 'Explore experiments and investigations.'],
    ...projects.map(({ id, title, description }) => [`projects/${id}`, title, description]),
    ...Object.entries(experiments).map(([id, { title, description }]) => [`explore/experiments/${id}`, title, description]),
  ];

  for (const [route, title, description] of routeShells) await writeRoute(route, title, description);

  // Degree documents live under Education; the rest are Explore articles.
  for (const [id, article] of Object.entries(exploreArticles)) {
    const educationPath = educationDocuments[id];
    const route = educationPath ? educationPath.slice(1) : `explore/${id}`;
    const [backPath, backLabel] = educationPath ? ['education', 'Education'] : ['explore', 'Explore'];
    const body = renderToStaticMarkup(React.createElement(
      StaticRouter,
      { basename: base, location: `${base}${route}` },
      React.createElement('main', null,
        React.createElement(ExploreArticleDocument, {
          id,
          back: React.createElement('a', { href: `${base}${backPath}`, className: 'page-back' }, `Back to ${backLabel}`),
        }),
      ),
    ));
    await writeRoute(route, article.title, article.description, body);
  }
  await copyFile(resolve(output, 'index.html'), resolve(output, '404.html'));
  console.log(`Generated ${routeShells.length} route pages and prerendered ${Object.keys(exploreArticles).length} articles.`);
} finally {
  await server.close();
}
