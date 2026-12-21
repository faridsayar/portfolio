// NOTE: Shared public hub routes used by sitemap and AI/crawler discovery files.

import { EN_HUB_ROUTES } from './lang-routes.mjs';

export const SITE = 'https://formaa.no';

/** Core indexable pages (extensionless public URLs). */
export const STATIC_HUB_ROUTES = [
  '/',
  '/tjenester-prosess',
  '/oss',
  '/prisestimat',
  '/application-form',
  '/arrangement',
  '/formaa-skaperverksted',
  '/karriere',
  '/katalog',
  '/ux',
  '/game-assets',
  '/game-assets/metahuman-clothing',
  '/game-assets/unreal-engine-5-8-character-assets',
  '/game-assets/medieval-armor-metahuman',
  '/game-assets/sci-fi-clothing-unreal-engine',
  '/game-assets/packs',
  '/game-assets/level-building',
  '/en/game-assets/metahuman-clothing',
  '/en/game-assets/unreal-engine-5-8-character-assets',
  '/en/game-assets/medieval-armor-metahuman',
  '/en/game-assets/sci-fi-clothing-unreal-engine',
  ...EN_HUB_ROUTES,
  '/en/product-rendering',
  '/en/cad-modeling',
  '/en/product-animation',
];

/** Curated hubs for ai.txt (short AI crawler companion). */
export const AI_IMPORTANT_ROUTES = [
  '/',
  '/tjenester-prosess',
  '/prosjekter',
  '/blogg',
  '/oss',
  '/prisestimat',
  '/arrangement',
  '/formaa-skaperverksted',
  '/application-form',
  '/katalog',
  '/ux',
];

/** Primary category hubs for LLM/AI discovery (Norge-level). */
export const LLMS_CATEGORY_HUBS = [
  '/category/visualisering/norge',
  '/category/3d-modelering/norge',
  '/category/prototyping/norge',
  '/category/produktdesign/norge',
  '/category/industridesign/norge',
  '/category/konseptutvikling/norge',
  '/category/cad-modelering/norge',
  '/category/teknisk-tegning/norge',
  '/category/design/norge',
];

/** Key Blogg articles aligned with produktutvikling / 3D-visualisering positioning. */
export const LLMS_BLOGG_HUBS = [
  '/blogg',
  '/blogg/hvordan-lage-prototype',
  '/blogg/stegvis-prototype-guide',
  '/blogg/fra-oppfinnelse-til-produksjon',
  '/blogg/produktutvikling-hardware-startup',
  '/blogg/hva-er-industridesign',
  '/blogg/hvordan-design-sparer-penger',
  '/blogg/ux-er-ikke-produktdesign',
];

/** Retired public routes (301 targets documented for crawlers). */
export const RETIRED_ROUTES = ['/gallery', '/designstudio-oslo'];
