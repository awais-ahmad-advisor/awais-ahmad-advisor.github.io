# Architecture decision record 001 — website platform

Date: 16 December 2026 (revised from 15 December)
Status: Accepted. Review when the first paid client is signed.

## Decision

Pre-rendered multi-page static site. Content in structured JSON files; a dependency-free Node build script (`build.mjs`) generates a real page for every service, assessment and result. GitHub Actions rebuilds on every commit and publishes to GitHub Pages. Admin panel through Pages CMS.

## What changed from 15 December

The first version was one HTML file that switched views by URL fragment (`/#services`). An outside review correctly pointed out that fragment URLs are not separate pages: weaker search indexing, no per-page link previews, harder sharing and analytics. Since LinkedIn is the main channel, each case needs its own shareable link with its own preview. Rebuilt as real pages before any content was added.

## Why this stack

- Cost: zero. Hosting, build, admin panel and history are free.
- Ownership: every account is the founder's. Exit is a ZIP download.
- Owner control: fixed-field forms. New items render in the approved design automatically.
- Search and sharing: real URLs, page titles, descriptions, canonical links, sitemap, link previews.
- Security: no server, database or plugins to patch.

## Rejected

- Eleventy: same result, but adds an npm dependency to maintain. The custom script reads the same JSON and can be swapped for Eleventy later without content changes.
- WordPress: hosting cost and plugin maintenance.
- Headless CMS (Sanity, Contentful, Strapi): more setup; free tiers can change.
- Auto-advancing slideshow: carousel studies show most visitors never see past the first slide. Replaced with a fixed proof band and a manual swipe row on mobile.

## Known limits

- No server: a contact form needs an outside service (planned once a professional email exists).
- No draft preview or scheduled publishing in the admin panel.
- GitHub history is not a full backup: monthly ZIP stored separately (see README).
- Pages CMS is a third-party GitHub app. Fallback: edit JSON on GitHub directly.
