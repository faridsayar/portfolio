#!/usr/bin/env node
// NOTE: Regenerates sitemap.xml from public routes (category pages, blogg, prosjekter, core hubs).
// Each URL includes lastmod (source file mtime), changefreq, and priority for crawler hints.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublishedCatalogProject, seoSlugForCatalog } from './lib/project-seo-slugs.mjs';
import { SITE, STATIC_HUB_ROUTES } from './lib/public-routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Maps a public route to its on-disk HTML source for lastmod. */
function routeToSourceFile(route) {
  if (route === '/') return path.join(root, 'index.html');
  if (route === '/game-assets') return path.join(root, 'game-assets', 'index.html');
  if (route.startsWith('/game-assets/')) {
    const slug = route.slice('/game-assets/'.length);
    return path.join(root, 'game-assets', slug, 'index.html');
  }
  if (route === '/en/game-assets') return path.join(root, 'en', 'game-assets', 'index.html');
  if (route.startsWith('/en/game-assets/')) {
    const slug = route.slice('/en/game-assets/'.length);
    return path.join(root, 'en', 'game-assets', slug, 'index.html');
  }
  if (route === '/katalog') return path.join(root, 'katalog', 'index.html');
  if (route.startsWith('/katalog/')) {
    const slug = route.slice('/katalog/'.length);
    return path.join(root, 'katalog', slug, 'index.html');
  }
  if (route === '/blogg') return path.join(root, 'blogg', 'index.html');
  if (route.startsWith('/blogg/')) {
    const slug = route.slice('/blogg/'.length);
    return path.join(root, 'blogg', slug, 'index.html');
  }
  if (route === '/prosjekter') return path.join(root, 'prosjekter', 'index.html');
  if (route.startsWith('/prosjekter/')) {
    const slug = route.slice('/prosjekter/'.length);
    return path.join(root, 'prosjekter', slug, 'index.html');
  }
  if (route.startsWith('/category/')) {
    const [category, region] = route.slice('/category/'.length).split('/');
    return path.join(root, 'category', category, `${region}.html`);
  }
  if (route === '/en' || route === '/en/') return path.join(root, 'en', 'index.html');
  if (route.startsWith('/en/')) {
    const slug = route.slice('/en/'.length);
    return path.join(root, 'en', `${slug}.html`);
  }
  return path.join(root, `${route.slice(1)}.html`);
}

/** ISO date (YYYY-MM-DD) from file mtime for sitemap lastmod. */
function lastmodForRoute(route) {
  const file = routeToSourceFile(route);
  if (!file || !fs.existsSync(file)) return null;
  return new Date(fs.statSync(file).mtimeMs).toISOString().slice(0, 10);
}

/** Crawler hints by route type (changefreq/priority are optional but help recrawl scheduling). */
function sitemapHints(route) {
  if (route === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (['/tjenester-prosess', '/prosjekter', '/blogg', '/oss'].includes(route)) {
    return { changefreq: 'weekly', priority: '0.9' };
  }
  if (['/en/', '/en/about', '/en/services', '/en/projects', '/en/contact'].includes(route)) {
    return { changefreq: 'weekly', priority: '0.8' };
  }
  if (route === '/formaa-skaperverksted' || route === '/ux' || route === '/game-assets') {
    return { changefreq: 'weekly', priority: '0.8' };
  }
  if (route.startsWith('/game-assets/')) return { changefreq: 'monthly', priority: '0.7' };
  if (route === '/katalog') return { changefreq: 'monthly', priority: '0.8' };
  if (route.startsWith('/katalog/')) return { changefreq: 'monthly', priority: '0.7' };
  if (route.startsWith('/blogg/')) return { changefreq: 'monthly', priority: '0.7' };
  if (route.startsWith('/prosjekter/')) return { changefreq: 'monthly', priority: '0.7' };
  if (route.startsWith('/category/')) {
    const region = route.split('/').pop();
    if (region === 'norge') return { changefreq: 'monthly', priority: '0.6' };
    return { changefreq: 'yearly', priority: '0.5' };
  }
  if (route.startsWith('/en/')) return { changefreq: 'monthly', priority: '0.6' };
  return { changefreq: 'monthly', priority: '0.5' };
}

function formatUrlEntry(route) {
  const { changefreq, priority } = sitemapHints(route);
  const lastmod = lastmodForRoute(route);
  const lines = [`    <loc>${SITE}${route}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  lines.push(`    <changefreq>${changefreq}</changefreq>`, `    <priority>${priority}</priority>`);
  return `  <url>\n${lines.join('\n')}\n  </url>`;
}

function collectCategoryRoutes() {
  const dir = path.join(root, 'category');
  const routes = [];
  for (const category of fs.readdirSync(dir)) {
    const catDir = path.join(dir, category);
    if (!fs.statSync(catDir).isDirectory()) continue;
    for (const region of fs.readdirSync(catDir)) {
      if (region.endsWith('.html')) {
        routes.push(`/category/${category}/${region.replace(/\.html$/, '')}`);
      }
    }
  }
  return routes.sort();
}

function collectKatalogRoutes() {
  // NOTE: Catalogue hub + one public page per material type (not last-ned / print assets).
  const routes = ['/katalog'];
  const katalogDir = path.join(root, 'katalog');
  const skip = new Set(['last-ned', 'material-images']);
  for (const name of fs.readdirSync(katalogDir)) {
    if (skip.has(name)) continue;
    const entryPath = path.join(katalogDir, name);
    if (!fs.statSync(entryPath).isDirectory()) continue;
    if (fs.existsSync(path.join(entryPath, 'index.html'))) {
      routes.push(`/katalog/${name}`);
    }
  }
  return routes.sort();
}

function collectBloggRoutes() {
  const routes = ['/blogg'];
  const bloggDir = path.join(root, 'blogg');
  for (const name of fs.readdirSync(bloggDir)) {
    const entryPath = path.join(bloggDir, name);
    if (!fs.statSync(entryPath).isDirectory()) continue;
    if (fs.existsSync(path.join(entryPath, 'index.html'))) {
      routes.push(`/blogg/${name}`);
    }
  }
  return routes.sort();
}

function collectProsjektRoutes() {
  const manifestRaw = fs.readFileSync(path.join(root, 'assets/data/projects-manifest.js'), 'utf8');
  const manifest = JSON.parse(manifestRaw.replace(/^[\s\S]*?=\s*/, '').replace(/;\s*$/, ''));
  const routes = ['/prosjekter'];
  for (const p of manifest.projects) {
    if (!isPublishedCatalogProject(p)) continue;
    routes.push(`/prosjekter/${seoSlugForCatalog(p.slug)}`);
  }
  return routes;
}

const all = [
  ...new Set([
    ...STATIC_HUB_ROUTES,
    ...collectKatalogRoutes(),
    ...collectProsjektRoutes(),
    ...collectBloggRoutes(),
    ...collectCategoryRoutes(),
  ]),
].sort((a, b) => a.localeCompare(b));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- NOTE: XML sitemap for Google/Bing/AI crawlers: one entry per public route only.
     Project URLs: /prosjekter/{slug}. Blogg: /blogg/{slug} (blogg/{slug}/index.html).
     /application-form = kontaktform. /arrangement = event hub (skisse- og idéworkshop).
     /tjenester-prosess = tjenester og prosess.
     /katalog = materialkatalog hub; /katalog/{type} = material type pages.
     /gallery retired (301 → home). lastmod from source HTML mtime. Regenerate: pnpm generate:sitemap -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map((route) => formatUrlEntry(route)).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(root, 'sitemap.xml'), `${xml}\n`);
console.log(`Wrote sitemap.xml with ${all.length} URLs.`);
