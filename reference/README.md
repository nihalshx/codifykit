# Codifykit website: design and build package

This package holds the approved Codifykit website design, every asset, all the real content, and a build brief for Claude Code.

## Quick look

- Open `design-preview/Main.html` in a browser to see the home page. Every page is in that folder and they link to each other. These are static snapshots, without motion.
- Full-page screenshots are in `docs/screenshots/`: desktop at 1440 px and phone at 390 px. `Main` is the home page.

## Build it with Claude Code

1. Make a new empty folder for the site and unzip this package inside it, for example as `codifykit-website/`.
2. Open a terminal in that folder and start Claude Code (`claude`).
3. Paste this prompt:

   > Read CLAUDE.md and docs/DESIGN-SPEC.md, then build the site in this folder following the build order in CLAUDE.md §4. Start with steps 1–4 and show me the home page running locally before continuing.

4. Claude Code builds a Next.js app with GSAP, set up for Cloudflare Workers with D1 (database) and R2 (images).

You will need:
- Node.js 20 or newer.
- A Cloudflare account, plus `npx wrangler login` for the database, storage and deploy steps.

Local preview runs with `npm run dev`. Deploying runs with `npm run deploy`; Claude Code sets this up.

## What's inside

```
CLAUDE.md               Build brief: stack, routes, build order, page notes, data, admin, SEO, brand rules
README.md               This file
design/                 The approved design files (.dc.html), one per page, plus phone versions and the cat dock
  asset-map.json        Which asset file each /_blob/... reference in the design points to
design-preview/         Static HTML snapshots of every page (open in a browser)
docs/
  DESIGN-SPEC.md        Colours, type, layout, components, motion
  screenshots/          Full-page screenshots of every page
  Codifykit-Brand-Context.md, CodifyKit-Brochure-Content.md
assets/
  brand/                Logos (SVG, black and white)
  projects/             Desktop screenshots (1200×750) and framed phone images (transparent WebP)
  instagram/            Images from @codifykit posts and reels (links in data/instagram.json)
  phone-frame/          The empty phone frame (transparent PNG + WebP) for framing new screenshots
  vendor/gsap/          The GSAP files the design used (the real build installs GSAP from npm)
data/
  projects.json, instagram.json, team.json, site.json, about.json, blog.json   All content
  schema.sql            Cloudflare D1 database tables
  seed.sql              The same content as SQL inserts
```

## Kept confidential

LeadHunter and Linksmyevent appear only as "Coming soon" with a name and one line. The package has no links, descriptions or screenshots for them, and CLAUDE.md tells Claude Code to keep it that way.

## Still to decide

These are listed in CLAUDE.md §10:
- whether Orvelle, Velaine and Morrow are client or concept work;
- founder photos;
- real blog articles;
- the production domain.
