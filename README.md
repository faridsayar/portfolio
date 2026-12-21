# Industridesign Portfolio (Norwegian Website)

This repository contains a static, Norwegian-focused portfolio website for industrial and product design services.

## Tech Stack

- HTML pages (landing, category/location pages, projects, insights, pricing, services/process at `tjenester-prosess.html`, dedicated inquiry at `application-form.html`)
- CSS split into shared base + page bundles
- Vanilla JavaScript (`script.js`, `shared-nav.js`, component + article helpers)
- Static assets in `assets/`

No runtime build step is required.

## CSS Structure

The project now uses a safe split strategy:

- `styles/base.css` - shared global styles (tokens, typography, nav/footer, reusable blocks)
- `styles/home-critical.css` - homepage first-paint (hero LCP); full home/base bundles load async
- `styles/home.css` - homepage-specific style bundle
- `styles/article.css` - insights/article-specific style bundle
- `styles/pricing.css` - pricing page bundle
- `styles/category.css` - category/location page bundle
- `styles/en-landing.css` - English intent landing page bundle

Legacy monolith `styles.css` at repo root was removed; all pages load bundles from `styles/` only.

Keep selectors/class names stable when moving rules between bundles.

## Component System

Reusable partials live in `components/` and are loaded by `components-loader.js`.

Current shared components:

- `side-nav.html`
- `application-form.html` (design consultation inquiry + timeline; public URL `/application-form`)
- `article-layout.html`
- `project-cta.html`
- `privacy-trust-section.html` (personvern og konfidensialitet block)
- `partner-logos-section.html` (Samarbeidspartnere logo strip)
- `cooperation-partners.html` (partner cards on Om oss)
- `hero-process-flow.html` (process strip under homepage hero)
- `hva-du-far-section.html` (homepage “Hva du får” block)
- `quotes-carousel-section.html` (testimonial carousel)
- `category-feature-banner.html`, `category-projects-link.html`, `category-yanmee-partner-banner.html` (category page inserts)
- `like-share-strip.html` (project/article hero actions)
- `en-landing-layout.html` (English service landings)
- `site-footer.html`

`components-loader.js` supports multi-pass loading so components can contain nested `data-component` slots.

## Key UX Features

- Hero media clip shuffle from `assets/images/shuffle-images/` (`script.js`)
- Interactive inquiry timeline with 5 weighted phases
- Web3Forms-based inquiry submission (no local mail client popup)
- Project grid hydrated from `assets/data/projects-manifest.js` / `.json`
- Article cards + shared article layout utilities
- WebP-first image references for improved payload and paint performance

## Search Indexing

Search engines and AI crawlers use root discovery files:

- `sitemap.xml` — one entry per public route (regenerate with `pnpm generate:sitemap`; excludes unpublished catalog projects such as `bike`)
- `robots.txt` — crawl policy + explicit rules for AI bots (GPTBot, ClaudeBot, Google-Extended, PerplexityBot, etc.)
- `llms.txt` — LLM discovery: site scope, important URLs, policies
- `ai.txt` — short AI crawler companion (topics, key hubs, links to `llms.txt` and sitemap)

Regenerate crawler files with `pnpm generate:crawler-files` (reads hub lists from `scripts/lib/public-routes.mjs`).

### Publish workflow

Before commit or deploy, run the full sequence:

```bash
corepack pnpm publish:prepare
```

This runs, in order: `generate:projects-manifest` → `generate:project-pages` → `generate:game-asset-cards` → `generate:lang-routes` → `inject:hreflang` → `generate:sitemap` → `generate:crawler-files` → `sync:meta-descriptions` → `generate:schema-markup` → `generate:blogg-indexes` → `generate:legacy-redirect-stubs` → `generate:inline-components` → `format`.

Or step by step:

1. Regenerate `assets/data/projects-manifest.js` / `.json` with `pnpm generate:projects-manifest`, then write `prosjekter/` hub and project pages with `pnpm generate:project-pages`.
2. Write published game-asset cards from `assets/data/game-assets.json` with `pnpm generate:game-asset-cards`.
3. Regenerate `assets/data/lang-routes.js` with `pnpm generate:lang-routes`, then inject hreflang tags with `pnpm inject:hreflang`.
4. Regenerate `sitemap.xml` with `pnpm generate:sitemap` (auto-discovers `blogg-*.html` stubs, category pages, and static hubs from `scripts/lib/public-routes.mjs`).
5. Regenerate `robots.txt`, `llms.txt`, and `ai.txt` with `pnpm generate:crawler-files`.
6. Run `pnpm sync:meta-descriptions` so `meta description` / OG / Twitter text match each page’s visible copy (`section-lead`, hero, article JSON). Homepage uses curated SERP copy (see **SEO Conventions**).
7. Run `pnpm generate:schema-markup` after title/description or FAQ changes.
8. Run `pnpm generate:blogg-indexes` and `pnpm generate:legacy-redirect-stubs` so folder routes and legacy stubs match sitemap paths.
9. Run `pnpm generate:inline-components` so crawlers get side-nav and footer links without JavaScript.
10. Verify old URLs were removed (avoid stale `404` entries; `/gallery` must not be listed).
11. Verify all new canonical routes are included once in `sitemap.xml`.
12. Deploy to production.
13. Re-submit `https://formaa.no/sitemap.xml` in Google Search Console.

### SEO / Indexing Maintenance Checklist

Use this checklist after structural updates (new pages, renamed slugs, new categories):

1. `sitemap.xml`
   - Add new public URLs.
   - Remove deprecated URLs.
   - Keep URL style consistent (extensionless public routes).
2. `robots.txt`, `llms.txt`, `ai.txt`
   - Regenerate with `pnpm generate:crawler-files` after hub/route changes.
   - Keep retired routes blocked in `robots.txt` (for example `/gallery`, `/article-template`).
3. Page metadata
   - Keep one canonical URL per page.
   - Ensure `<title>`, `meta description`, OG/Twitter title+description match page intent.
   - **Do not rewrite visible page copy for SEO** — adapt meta to match existing text on the page.
   - Keep the site favicon aligned across all page heads. Google Search needs a **full-bleed square PNG** (≥48×48, ideally 48/96/192) — Google crops it into a circle. Do **not** ship a pre-drawn circular favicon (that creates a circle-in-circle with padding). Current assets: `/assets/square-favicon-48.png` + `/assets/square-favicon-fallback.png` (192) for Search, `/assets/square-favicon.svg` for browser tabs.
4. Structured data
   - Keep JSON-LD valid and aligned with canonical URL.
   - After SEO or route changes, run `corepack pnpm generate:schema-markup` (writes `@graph` JSON-LD on indexable HTML; updates `assets/data/project-schema-by-slug.js`).
5. Internal linking
   - Add relevant contextual links with existing shared classes (see **Internal linking** below).
   - Avoid over-linking repeated terms in the same paragraph.
6. Final validation
   - Run `corepack pnpm publish:prepare` (or at minimum `corepack pnpm format`).
   - Spot-check key pages in browser and re-submit sitemap if needed.

## Partner logos (`Samarbeidspartnere`)

- **Component:** `components/partner-logos-section.html` — slot: `<div data-component="partner-logos-section"></div>`
- **Data:** `assets/data/company-partners.json` → run `corepack pnpm generate:company-partners-manifest`
- **Assets:** `assets/company-logos/` — run `corepack pnpm process:company-logos` after adding a source file (grayscale + equal height `.webp`)
- **Scripts on page:** `company-partners-manifest.js` + `shared-partner-logos.js` (see `oss.html`)

## Internal linking

Use existing patterns only; do not invent new link colors or button styles.

- **Inline copy links:** `a.internal-text-link` (global style in `styles/base.css`: black, semibold). Use for words or phrases inside paragraphs on pages such as `index.html`, `prisestimat.html`, `oss.html`, and for HTML inside blogg article JSON `blocks[].text`.
- **Inquiry page links:** use `/application-form` for CTA/contact links that should open the dedicated form page directly (instead of homepage hash links).
- **Category chips:** `div.service-tags` + `a.service-tag`, same markup as category pages; public URLs are extensionless (for example `/category/{tjeneste}/oslo`). Prefer root-absolute `href` values like `/category/design/norge` so links resolve correctly from any path; on-disk files remain `category/.../*.html` (see `.htaccess`).
- **Insights articles:** `shared-article.js` renders `blocks` as `<p>` / `<h2>`; embed full `<a class="internal-text-link" href="...">` strings in JSON where needed.
- **Sitemap:** Adding or changing internal links does not change public URLs; update `sitemap.xml` only when routes (paths) change.

### Link rebalancing (current strategy)

Category pages no longer cross-link to every other service via a “Velg kategori” chip grid. Instead:

- **Category pages:** cross-service grid replaced with a short user-value row (`Prosess` → `/tjenester-prosess`, `Blogg` → `/blogg`, `Om oss` → `/oss`). Inline body links in `section-lead` point to Blogg articles or hub pages where relevant, not to other category URLs.
- **Homepage:** service tag row links to `/tjenester-prosess`, `/blogg`, `/prosjekter`, `/oss` (not category hubs). FAQ and “For hvem” blocks link to Blogg and `/tjenester-prosess` instead of category pages where appropriate.
- **Footer nav + footer SEO copy:** category links in `components/site-footer.html` are unchanged (intentional SEO anchor text).
- **Breadcrumbs + region switchers on category pages:** unchanged.
- **Homepage hashtag links:** unchanged.

## EN intent landings

English service pages live under `en/` (for example `/en/product-rendering`). They are **not** translations of Norwegian category pages: separate copy, keywords, structure, and CTAs for international search intent.

- **Layout (shared):** `components/en-landing-layout.html` — hero, form shell, footer; loaded via `components-loader.js`
- **Copy per page:** `assets/data/en-landing-pages.js` — title, lead, deliverables, turnaround, price, hero image, SEO blocks, crosslinks, JSON-LD
- **Thin HTML routes:** `en/{slug}.html` — only `<head>` SEO metadata + `data-en-landing-page="{slug}"` + layout slot
- **Hydration:** `en/en-landing-render.js` (after `components:ready`)
- Styles: `styles/en-landing.css` + `styles/base.css` only (no `script.js`, no hero video)
- Do **not** add EN links to `side-nav` or `site-footer`; use contextual cross-links in `crosslinksHtml` / NO category pages
- Do **not** use `hreflang` between NO category URLs and EN landings
- Add new `/en/*` routes to `sitemap.xml` when published

To add or edit a service: extend `EN_LANDING_PAGES` in `en-landing-pages.js`, add a thin `en/{slug}.html` with matching meta, and sitemap entry.

## SEO Conventions

- Keep Norwegian copy and metadata as primary.
- Maintain one primary `h1` per page.
- Keep canonical and OG URL aligned with final page URL.
- Preserve robots directive (`index,follow,max-image-preview:large`) on indexable pages; `article-template.html` is `noindex` and omitted from `sitemap.xml` (layout shell only).
- Keep contact links form-based to avoid exposing a raw email in page markup.
- Keep the active brand social profiles aligned across visible social buttons and structured data `sameAs` links. Profiles: LinkedIn (`https://www.linkedin.com/company/formaaa/` — rename slug to `formaa` on LinkedIn when possible; `alternateName: formaaa` in JSON-LD until then), Instagram (`formaa.no`), Telegram (`designformaa`), Behance (`formaa`), X (`FormaaDesignAS`), Reddit (`https://www.reddit.com/user/Formaa-Design/`). Canonical org fields live in `scripts/lib/schema-markup.mjs` (`legalName`, `taxID`, `ORG_SAME_AS`).

### Google Search Console and Google Business Profile

**Search Console** (after deploy):

1. Verify `formaa.no` (DNS domain property or URL prefix).
2. Uncomment and fill `google-site-verification` in `index.html` `<head>` when you have the token.
3. Submit `https://formaa.no/sitemap.xml`.
4. URL Inspection → request indexing for `/`, `/oss`, `/category/industridesign/oslo`, `/arrangement`.
5. Review Pages → Indexing for coverage errors.

**Google Business Profile** (manual at [business.google.com](https://business.google.com)):

- Name: **Formaa AS** · Website: `https://formaa.no` · Phone: +47 46 38 18 87 · Forretningsadresse: Ole Messelts vei 5, 0676 Oslo · Org.nr. 937 772 505
- Match NAP with `/oss` address block and JSON-LD `PostalAddress`.
- Ensure Proff.no / Brønnøysund lists `https://formaa.no` as website.

### Meta copy rules

- **Adapt meta to page text, not the other way around.** Change `<title>`, `meta description`, OG/Twitter, keywords, and JSON-LD descriptions — do not rewrite visible `section-lead`, hero, or footer copy for SEO.
- **Primary keywords site-wide:** `produktutvikling` and `3D-visualisering`. Secondary: industridesign, produktdesign, prototype, 3D-modellering, 3D-design, visualisering, designstudio **or** designbyrå.
- **Never use `designstudio` and `designbyrå` in the same sentence** in meta or schema — pick one per sentence/page context. `sync-meta-descriptions.mjs` enforces this when building descriptions from page copy.
- **Homepage SERP targets** (curated in `scripts/sync-meta-descriptions.mjs`, not auto-synced from hero):
  - Title: `Formaa: Produktutvikling og 3D-visualisering for startups i Norge`
  - Description: `Designbyrå som vil få ideen din til å ta form. Er du en gründer eller driver en startup? Vi hjelper deg med produktutvikling, 3D/CAD, visualisering og prototype.`
- Other hub and category pages: titles/descriptions generated from existing page copy via `pnpm sync:meta-descriptions`.

### Generator scripts

| Script                                       | Purpose                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| `scripts/generate-projects-manifest.mjs`     | Writes `assets/data/projects-manifest.js` from `project-folders.json`     |
| `scripts/generate-project-pages.mjs`         | Writes `prosjekter/` hub and `prosjekter/{slug}/index.html`               |
| `scripts/generate-game-asset-cards.mjs`      | Writes published game-asset cards from `assets/data/game-assets.json`     |
| `scripts/generate-lang-routes.mjs`           | Writes `assets/data/lang-routes.js` from `scripts/lib/lang-routes.mjs`    |
| `scripts/inject-hreflang.mjs`                | Injects NO ↔ EN hreflang tags on paired hub pages                         |
| `scripts/generate-sitemap.mjs`               | Writes `sitemap.xml` from routes + category/blogg/prosjekt discovery      |
| `scripts/generate-crawler-files.mjs`         | Writes `robots.txt`, `llms.txt`, `ai.txt`                                 |
| `scripts/sync-meta-descriptions.mjs`         | Syncs description + titles from page copy (curated override for homepage) |
| `scripts/generate-schema-markup.mjs`         | Writes JSON-LD `@graph` on indexable HTML pages                           |
| `scripts/generate-blogg-indexes.mjs`         | Writes `blogg/{slug}/index.html` from root stubs                          |
| `scripts/generate-legacy-redirect-stubs.mjs` | Writes root `prosjekt-*.html` / `blogg-*.html` redirect stubs             |
| `scripts/generate-inline-components.mjs`     | Inlines side-nav and footer markup for crawlers                           |
| `scripts/lib/public-routes.mjs`              | Shared static hub routes for sitemap + crawler files                      |
| `scripts/lib/lang-routes.mjs`                | NO ↔ EN path pairs for hreflang, sitemap hubs, and language switch        |
| `scripts/lib/project-seo-slugs.mjs`          | Catalog ↔ SEO slug map; unpublished project filter for sitemap/schema     |

### Project catalog

- Source config: `project-folders.json` (folder names, thumbnails, image order, optional `"published": false`)
- Generated manifest: `assets/data/projects-manifest.js` / `.json` via `pnpm generate:projects-manifest`
- Public grids, sitemap, and JSON-LD skip entries with `published: false` (see `scripts/lib/project-seo-slugs.mjs`)
- SEO URL slugs for published projects map via `CATALOG_TO_SEO_SLUG` in `project-seo-slugs.mjs`; add matching `prosjekt-*.html` stub + run `generate:project-pages`

Structured data currently used (regenerate with `pnpm generate:schema-markup`):

- All indexable pages: single JSON-LD `@graph` with `WebSite`, entity-linked `Organization` (`https://formaa.no/#organization` with `legalName: Formaa AS`, `taxID`, Brønnøysund `identifier`), and page-type nodes
- `index.html`: `WebSite`, `LocalBusiness`, `ProfessionalService`, `Organization`, `WebPage`, `FAQPage`
- `tjenester-prosess.html`: `WebPage`, `BreadcrumbList`, `Service`
- Category pages: `BreadcrumbList`, `WebPage`, `Service`
- `blogg*.html` / `blogg/*/index.html`: `BlogPosting` (+ `HowTo` when the article has multiple `h2` steps)
- `prisestimat.html`: `WebPage`, `BreadcrumbList`, package `Service` offers
- `advanced-project.html`: hub `CollectionPage`; per-project `CreativeWork` injected via `assets/js/project-schema-inject.js` + `project-schema-by-slug.js`
- `en/*.html`: merged `@graph` via `en/en-landing-render.js` (`inLanguage: en`)
- Skipped: redirects (`prosjekt-*.html` stubs), `404.html`, `gallery.html`, `article-template.html`, `components/*`

### Target SEO phrases (page ownership)

Use one primary page per phrase cluster; link contextually from other pages. Do not repeat the same exact phrase on every page.

| Phrase cluster                                                            | Primary URL                                                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| produktutvikling, 3D-visualisering, produktutviklingsbyrå, startup        | `/` (homepage), `/tjenester-prosess`                                                        |
| hjelp med produktidé, utvikle produktidé, designe egen, lage eget produkt | `/blogg/fra-oppfinnelse-til-produksjon`, `/category/konseptutvikling/norge`                 |
| hvordan lage prototype, prototypeutvikling                                | `/category/prototyping/norge`, `/blogg/hvordan-lage-prototype`                              |
| få produsert oppfinnelse                                                  | `/`, `/blogg/fra-oppfinnelse-til-produksjon`                                                |
| hardware startup norge                                                    | `/`, `/blogg/produktutvikling-hardware-startup`                                             |
| CAD designer, CAD-modelering                                              | `/category/cad-modelering/norge`, `/tjenester-prosess`                                      |
| tekniske tegninger                                                        | `/category/teknisk-tegning/norge`                                                           |
| 3D modellering, 3D-design, visualisering                                  | `/category/3d-modelering/norge`, `/category/visualisering/norge`                            |
| industridesign, produktdesign, designbyrå / designstudio                  | `/category/industridesign/norge`, `/category/produktdesign/norge`, `/category/design/norge` |
| prototype / produktutvikling pricing intent                               | `/prisestimat`                                                                              |

Homepage also has an FAQ block (`aria-label="Vanlige spørsmål om produktutvikling"`) targeting question-style queries with links to category and Blogg pages.

### Blogg articles

Source files are root stubs `blogg-{slug}.html` with canonical `/blogg/{slug}`. Run `pnpm generate:blogg-indexes` to write `blogg/{slug}/index.html` for static hosts. Add new stubs to `blogg.html` grid and `article-image-map.js`.

| Slug                                | Source stub                                    | Topic                    |
| ----------------------------------- | ---------------------------------------------- | ------------------------ |
| `sok-stotte-innovasjon-norge`       | `blogg-sok-stotte-innovasjon-norge.html`       | Innovasjon Norge søknad  |
| `hva-er-industridesign`             | `blogg-hva-er-industridesign.html`             | Industridesign intro     |
| `ux-er-ikke-produktdesign`          | `blogg-ux-er-ikke-produktdesign.html`          | UX vs produktdesign      |
| `hvem-trenger-design`               | `blogg-hvem-trenger-design.html`               | Hvem trenger design      |
| `hvordan-design-sparer-penger`      | `blogg-hvordan-design-sparer-penger.html`      | Design sparer penger     |
| `branding-og-produktdesign`         | `blogg-branding-og-produktdesign.html`         | Branding + produktdesign |
| `design-for-crowdfunding`           | `blogg-design-for-crowdfunding.html`           | Crowdfunding + design    |
| `hvordan-lage-prototype`            | `blogg-hvordan-lage-prototype.html`            | Hvordan lage prototype   |
| `stegvis-prototype-guide`           | `blogg-stegvis-prototype-guide.html`           | Stegvis prototype guide  |
| `fra-oppfinnelse-til-produksjon`    | `blogg-fra-oppfinnelse-til-produksjon.html`    | Oppfinnelse → produksjon |
| `produktutvikling-hardware-startup` | `blogg-produktutvikling-hardware-startup.html` | Hardware startup Norge   |

Legacy flat URLs `blogg-{slug}` and `blogg-{slug}.html` 301 to `/blogg/{slug}` via `.htaccess`.

## URL Canonicalization

- `.htaccess` (Apache) canonicalizes HTTP → HTTPS, 301s `www.formaa.no` to apex `https://formaa.no`, strips `.html` from URLs, maps `/prosjekter/{slug}` and `/blogg/{slug}` to the legacy `prosjekt-*.html` / `blogg-*.html` files, 301s legacy `prosjekt-*.html` / `blogg-*.html` to `/prosjekter/{slug}` / `/blogg/{slug}` (before the generic `.html` strip), serves `/llms.txt` and `/ai.txt` directly, and includes explicit 301s for friendly top-level routes such as `/application-form`, `/tjenester-prosess`, retired `/gallery` and `/designstudio-oslo` → `/` (plus Search Console legacy paths: duplicate `/blogg/blogg-*`, bad `/category/.../index`, `produksjon` → `teknisk-tegning`, etc.). If you deploy on a host that ignores `.htaccess`, replicate these rules in that platform’s redirect config.
- **Blogg routing:** public URL `/blogg/{slug}` is served from root stub `blogg-{slug}.html` (internal rewrite). Adding a new article = add `blogg-{slug}.html` + run `generate:blogg-indexes`; no `.htaccess` change needed unless the slug pattern changes.
- **Favicon:** Full-bleed square mark (PNG 48 + 192 first for Google Search; SVG for tabs). Legacy `/assets/favicon.svg` and `/assets/Favicon-google-search.svg` match the same square artwork.
- Homepage: `/index.html` → `/` (301).
- Public routes are extensionless (for example `/prosjekter`, `/blogg`, `/application-form`); legacy flat filenames redirect into those namespaces. Retired `/gallery` and `/gallery.html` redirect to `/`.

## Local Development

Run the static dev server from project root:

```bash
corepack pnpm dev
```

Then open `http://localhost:3000/` (uses `serve` on port 3000).

Alternative:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Formatting

This project uses Prettier via pnpm.

Before commit/publish, run:

```bash
corepack pnpm publish:prepare
```

Or formatting only:

```bash
corepack pnpm format
```
