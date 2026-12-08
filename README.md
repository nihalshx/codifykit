# Codifykit website

The Codifykit studio site: Next.js (App Router, TypeScript) on Cloudflare Workers through OpenNext, with GSAP motion, D1 for content and R2 for media. It is built from the approved design in `reference/` and follows `reference/BUILD-BRIEF.md`.

## Run it

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev
```

Open http://localhost:3000. In production the admin lives at `admin.codifykit.in`; locally it is at `/admin` and uses the `ADMIN_PASSWORD` from `.dev.vars`.

Without a database the public pages still work: they fall back to the JSON in `data/`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next dev server with local D1 and R2 bindings |
| `npm run build` | Builds the site for Cloudflare Workers (runs the Next build inside) |
| `npm run lint` | ESLint |
| `npm run preview` | Build for Workers and serve it locally in the Workers runtime |
| `npm run deploy` | Build for Workers and deploy |
| `npm run db:local` / `db:remote` | Create tables and load the seed content into D1 |
| `npm run media:upload` | Copy `public/assets` media into the R2 bucket |
| `npm run cf-typegen` | Regenerate `cloudflare-env.d.ts` after changing `wrangler.jsonc` |

## Deploy to Cloudflare

1. Create the database and bucket:
   ```bash
   npx wrangler d1 create codifykit
   ```
   ```bash
   npx wrangler r2 bucket create codifykit-media
   ```
2. Put the `database_id` that the first command prints into `wrangler.jsonc` (it holds a placeholder now).
3. Set `NEXT_PUBLIC_SITE_URL` in `wrangler.jsonc` to the real domain. Canonicals, the sitemap, Open Graph tags and structured data all read it.
4. Set the admin secrets:
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   ```
   ```bash
   npx wrangler secret put ADMIN_SESSION_SECRET
   ```
5. Load content and deploy:
   ```bash
   npm run db:remote
   ```
   ```bash
   npm run deploy
   ```

If the site sits behind Cloudflare Access, set `ADMIN_TRUST_ACCESS=1` and `/admin` accepts the Access identity header instead of the password.

## Admin sign-in

The admin lives at `admin.codifykit.in` and signs in in two steps:

1. The password (`ADMIN_PASSWORD`).
2. A 6-digit code from an authenticator app on your phone.

The first sign-in after the password shows a QR code to add the admin to the app. From then on only the code is asked for. Five wrong codes lock sign-in for 10 minutes, and a code cannot be used twice.

**Lost the phone?** Reset the authenticator, then sign in again to set up a new one:

```bash
npx wrangler d1 execute codifykit --remote --command "DELETE FROM admin_auth"
```

In the Cloudflare dashboard's D1 console, the same reset is just `DELETE FROM admin_auth`.

The authenticator secret is stored encrypted with `ADMIN_SESSION_SECRET`. If you change that secret, run the reset above.

## Where things live

```
src/app/(site)/      public routes: /, /work, /work/[slug], /about, /reels, /blog, /blog/[slug], /contact
src/app/admin/       owner admin (login, then the editor)
src/app/api/         admin CRUD, R2 upload, enquiry capture
src/app/media/       serves R2 objects at /media/<key>
src/app/sitemap.ts   robots.ts, manifest.ts, llms.txt/ : crawler and answer-engine files
src/views/           one client component per page (markup + GSAP), ported from the design
src/styles/          one stylesheet per page, scoped under .pg-<page>
src/components/      A, Img, JsonLd, Dock (the cat dock and WhatsApp button)
src/lib/             site.ts (name, contacts), content.ts (copy + types), data.ts (D1 with JSON fallback),
                     seo.ts (metadata and JSON-LD builders), gsap.ts, auth.ts
data/                schema.sql, seed.sql, seed-posts.sql, and the JSON the site falls back to
public/assets/       brand marks, project shots, Instagram posts, phone frame
reference/           the approved design, previews, screenshots and the build brief
```

## SEO and answer engines

- Every page sets its own title, description, canonical, Open Graph and Twitter tags through `pageMeta()` in `src/lib/seo.ts`.
- JSON-LD: Organization and ProfessionalService with a service catalogue, WebSite, WebPage types, FAQPage, ItemList for work, CreativeWork for case studies, Blog and BlogPosting, and BreadcrumbList.
- `/sitemap.xml` lists every page, case study and article with image entries. `/robots.txt` allows search and AI crawlers and blocks `/admin` and `/api`.
- `/llms.txt` gives answer engines a plain summary of the studio, services, work and articles.
- Content is server-rendered and readable without JavaScript. FAQ answers are always in the HTML.

## Rules to keep

- LeadHunter and Linksmyevent appear only as a name, one line and a "Coming soon" pill. No links, no descriptions of what they do, no screenshots and no repo links, anywhere: pages, metadata, sitemap, alt text, structured data or comments.
- The `source` fields in `data/projects.json` are private and are never rendered.
- No invented clients, testimonials, results, numbers or prices.
- White theme only. Motion stays calm and respects reduced-motion.

## To review before launch

- The seven blog articles in `data/posts.json` were drafted for launch. Read and edit them in Admin.
- Founder photos are not in the package; About shows the design's pastel shapes until photos are added in Admin.
- Replace the D1 placeholder id. The site URL is set to https://codifykit.in.
