#!/usr/bin/env node
// NOTE: Writes published game-asset cards into category pages from assets/data/game-assets.json.
// An asset is listed on a category page when one of its tags maps to that category.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(
  fs.readFileSync(path.join(root, 'assets/data/game-assets.json'), 'utf8')
);

const PAGES = [
  { file: 'game-assets/metahuman-clothing/index.html', category: 'outfit', lang: 'nb' },
  { file: 'en/game-assets/metahuman-clothing/index.html', category: 'outfit', lang: 'en' },
  {
    file: 'game-assets/unreal-engine-5-8-character-assets/index.html',
    category: 'character',
    lang: 'nb',
  },
  {
    file: 'en/game-assets/unreal-engine-5-8-character-assets/index.html',
    category: 'character',
    lang: 'en',
  },
  { file: 'game-assets/medieval-armor-metahuman/index.html', category: 'middleage', lang: 'nb' },
  { file: 'en/game-assets/medieval-armor-metahuman/index.html', category: 'middleage', lang: 'en' },
  { file: 'game-assets/sci-fi-clothing-unreal-engine/index.html', category: 'scifi', lang: 'nb' },
  {
    file: 'en/game-assets/sci-fi-clothing-unreal-engine/index.html',
    category: 'scifi',
    lang: 'en',
  },
  { file: 'game-assets/packs/index.html', category: 'packs', lang: 'nb' },
  { file: 'en/game-assets/packs/index.html', category: 'packs', lang: 'en' },
  { file: 'game-assets/level-building/index.html', category: 'level', lang: 'nb' },
  { file: 'en/game-assets/level-building/index.html', category: 'level', lang: 'en' },
];

const START = '<!-- game-asset-cards:start -->';
const END = '<!-- game-asset-cards:end -->';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function assetView(asset, category) {
  return { ...asset, ...(asset.byCategory?.[category] || {}) };
}

function assetsForCategory(category) {
  const tags = catalog.categories[category] || [];
  return catalog.assets.filter((asset) => asset.tags.some((tag) => tags.includes(tag)));
}

function renderCard(asset, category, lang) {
  const view = assetView(asset, category);
  const copy = view[lang];
  const links = (view.links || [])
    .map(
      (link) => `                  <a
                    class="internal-text-link"
                    href="${escapeHtml(link.href)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    >${escapeHtml(link[lang])}</a
                  >`
    )
    .join('\n');

  return `            <article class="game-assets-card" data-game-asset-id="${escapeHtml(asset.id)}" data-game-asset-tags="${escapeHtml(asset.tags.join(', '))}">
              <img
                class="game-assets-card__img"
                src="${escapeHtml(view.image)}"
                alt="${escapeHtml(copy.alt)}"
                width="${view.width}"
                height="${view.height}"
              />
              <div class="game-assets-card__body">
                <h3 class="game-assets-card__title">${escapeHtml(asset.title)}</h3>
                <p class="game-assets-card__meta">${escapeHtml(copy.meta)}</p>
                <div class="game-assets-card__links">
${links}
                </div>
              </div>
            </article>`;
}

function renderCards(category, lang) {
  return assetsForCategory(category)
    .map((asset) => renderCard(asset, category, lang))
    .join('\n');
}

let updated = 0;
for (const page of PAGES) {
  const filePath = path.join(root, page.file);
  const html = fs.readFileSync(filePath, 'utf8');
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Missing game-asset card markers in ${page.file}`);
  }
  const next = `${html.slice(0, start + START.length)}\n${renderCards(page.category, page.lang)}\n            ${html.slice(end)}`;
  if (next !== html) {
    fs.writeFileSync(filePath, next);
    updated += 1;
  }
}

console.log(`Updated game-asset cards on ${updated} page(s).`);
