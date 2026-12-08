# Codifykit website: build brief for Claude Code

You are building the production website for **Codifykit**, a digital growth and creative studio (websites, Android and iOS apps, CRM/ERP, social media, AI and organic video, ads, branding, student projects).

The design is finished and approved. It lives in this folder as working HTML artboards. **Rebuild it faithfully**: same layout, copy, spacing, colours and motion. Do not redesign.

## 1. What is in this folder

| Path | What it is | How to use it |
|---|---|---|
| `design/*.dc.html` | The approved design, one file per page (desktop) plus `Phone*.dc.html` (390 px versions) and `Dock.dc.html` (the cat navigation). Each file holds the markup, CSS, content data and GSAP motion code for that page. | **The source of truth.** Read a page's file before building it. Copy text, sizes, colours and animation timings from here. |
| `design/asset-map.json` | Maps every `/_blob/<id>` URL used in the design files to the real file under `assets/`. | Replace `/_blob/...` with the mapped path. |
| `design/canvas.json` | Layout of the design canvas. | Ignore for the build. |
| `design-preview/*.html` | Static snapshots of each page with assets wired up. No motion. | Open in a browser to see the target layout. |
| `docs/screenshots/*.jpg` | Full-page screenshots, desktop (1440) and phone (390). `Main` = Home. | Visual reference while building. |
| `assets/` | Every image, logo, phone frame and the GSAP files used. | Copy into `public/` (or upload to R2, see §6). |
| `data/*.json` | All real content: projects, Instagram posts and reels, team, site settings, About page, blog topics. | Seed the database from these. |
| `data/schema.sql`, `data/seed.sql` | Cloudflare D1 schema and seed with the same content. | Run with wrangler (§6). |
| `docs/DESIGN-SPEC.md` | Tokens, type, components, motion and responsive rules. | Build the design system from it. |
| `docs/Codifykit-Brand-Context.md`, `docs/CodifyKit-Brochure-Content.md` | Brand voice and facts from the owners. | Follow for any new copy. |

### Reading a `.dc.html` design file
- Markup is inside `<x-dc>…</x-dc>`. `<helmet>` holds the page's `<style>`.
- `<sc-for list="{{items}}" as="p">` = loop; `<sc-if value="{{flag}}">` = conditional; `{{p.title}}` = value.
- The data and behaviour are in `<script type="text/x-dc">`: `renderVals()` returns the content (arrays of projects, FAQ, etc.); `componentDidMount()`/`anim()` hold the GSAP animation code. Port that code into React effects almost line for line.
- `<dc-import name="Dock">` places the shared cat dock component (`Dock.dc.html`).
- Links between pages use `Main.dc.html`, `Work.dc.html`… → map to routes (§3).

## 2. Stack (decided by the owners)

- **Next.js** (App Router, TypeScript), deployed to **Cloudflare Workers** with the OpenNext Cloudflare adapter (`@opennextjs/cloudflare`).
- **GSAP 3.12+ from npm** (`gsap`, with `ScrollTrigger`, `Flip`, `Draggable`). Use `@gsap/react`'s `useGSAP` for cleanup. Do not load GSAP from the `/_blob` files.
- **Cloudflare D1** for content, **Cloudflare R2** for images and optional uploaded videos.
- Styling: CSS Modules or Tailwind. Either is fine, but the values must match `docs/DESIGN-SPEC.md` exactly.
- Fonts via `next/font/google`: **Inter** (400/500/600, body), **Space Grotesk** (500/600/700, numbers and display), **Instrument Serif** (400 normal + italic, the accent word in headings).
- Smooth scroll is optional. If you add Lenis, connect it to ScrollTrigger.

## 3. Routes

| Route | Design file | Notes |
|---|---|---|
| `/` | `Main.dc.html` | Home |
| `/work` | `Work.dc.html` | Filter tabs animate with GSAP Flip |
| `/work/[slug]` | `Project.dc.html` | Case study. Only Smile Dental has one today; the others link to their live site |
| `/about` | `About.dc.html` | MCA story, founders, timeline, values. The MCA story belongs here only, never on Home |
| `/reels` | `Reels.dc.html` | Instagram reels and posters with Reel/Poster filter and a player modal |
| `/blog`, `/blog/[slug]` | `Blog.dc.html`, `Article.dc.html` | Blog topics are drafts; articles must be written before launch |
| `/contact` | `Contact.dc.html` | 3-step form that opens WhatsApp prefilled |
| `/admin/*` | `Admin.dc.html` | Protected (§7) |

Phone layouts are the same pages at ≤ 820 px and ≤ 600 px. Use the `Phone*.dc.html` files and screenshots to check each breakpoint. **Do not build separate phone pages.**

## 4. Build order (do it in this order, checking each step)

1. Scaffold Next.js with the OpenNext Cloudflare template, TypeScript, ESLint. Add `gsap @gsap/react`.
2. Design tokens and fonts from `docs/DESIGN-SPEC.md` → global CSS variables.
3. Shared pieces: header, footer, buttons (`.mag` magnetic pill with round arrow), section heading (blur-in words + serif italic accent), pastel glow backdrop, the custom cursor with labels (`data-cursor`), back-to-top, page preloader (cat + counter), and the **floating WhatsApp button**.
4. **Cat dock** (`Dock.dc.html`): port it exactly. It is one SVG path for the pill and cat head, a tail stroke, ears and eyes that follow the active link with spring physics in `gsap.ticker` (`a = (tx - x) * 120 - v * 22`), a speech bubble with per-link lines and click-to-cycle lines, and the hop on click. It must stay smooth, with no jitter. Phone version: hide "Let's talk", 13 px links, padding 0 9px.
5. Home, section by section, comparing against `docs/screenshots/Main.jpg` and `PhoneMain.jpg`.
6. Work, case study, About, Reels, Blog, Article, Contact.
7. D1 + R2 data layer (§6). Replace the hard-coded arrays with data from D1, keeping the same shape.
8. Admin (§7).
9. SEO (§8), accessibility and performance pass, then deploy.

## 5. Page notes that matter

**Home (`Main.dc.html`)**
- Hero: kicker pill, blur-in headline "Websites, apps & visuals that help you *grow.*", sub, CTA and "Built by founders who still write code" with N/H/F avatars. Two soft blue and lilac glows drift slowly.
- **Project showcase stage** under the hero, 640 px tall with a 32 px radius. It shows one project at a time: a browser window holding the desktop screenshot, and the framed phone image overlapping on the right. Below it are tabs for the six projects and a caption.
  - It auto-advances every 5 s; a progress line fills under the active tab.
  - It pauses on hover, and clicking a tab jumps to that project.
  - Each change crossfades the slides, eases the background to the project tint, and lifts the browser and phone in with expo.out.
  - The code is in `stage()` in the Home script.
  - On phones the stage is 360 px tall with smaller frames, and the tabs scroll sideways.
- Services marquee, statement + pills + count-up stats, service tiles, work grid (6 projects + 2 coming-soon cards), "Made for the phone" horizontal track, "On Instagram" (3 real posts), process line, team shapes, plan builder, blog teasers, FAQ accordion, gradient CTA band, footer.

**Phone frame**: `assets/phone-frame/phone-frame.png` is the owners' iPhone mockup with the screen cut out (transparent). The `assets/projects/*-phone.webp` files are already composited (screen inside frame). To frame new screenshots in Admin, place the screenshot under the frame. The screen area in the PNG is x 88–800, y 107–1671 with corner radius 92 (before the 40/70 px crop used for the webp versions).

**Confidential products. Follow exactly.**
- **LeadHunter** and **Linksmyevent** appear only as a name, one line and a "Coming soon" pill.
- No links, no descriptions of what they do, no screenshots and no repo links, anywhere: pages, metadata, sitemap, alt text, structured data or comments.

**Contact**
- Step 3's button is "Send on WhatsApp".
- It opens `https://wa.me/918590626562?text=` with the name, needs, timeline, budget, notes and reply contact URL-encoded and on separate lines.
- Step 4 offers "Open WhatsApp again" and "Send by email instead" (`mailto:codifykit@gmail.com` with the same text).
- Optionally save the enquiry to the D1 `enquiries` table first.

**WhatsApp everywhere**
- Floating green button (#25D366) at the bottom-right, 56 px. It expands to "Chat on WhatsApp" on hover and pops in after 2.2 s.
- On ≤ 600 px it sits at bottom 76 px, right 14 px, so it clears the dock.
- Every WhatsApp link uses `https://wa.me/918590626562?text=Hi%20Codifykit!%20I%27d%20like%20to%20talk%20about%20a%20project.` and opens in a new tab.

**Instagram and reels (link-based, as the owners asked)**
- Admin pastes a public post or reel link; detect the type with the regex in Admin's `detect()`.
- On the live site, render Instagram's official embed (`<blockquote class="instagram-media" data-instgrm-permalink=…>` + `//www.instagram.com/embed.js`), loaded lazily when the card scrolls into view.
- Meta's oEmbed no longer returns thumbnails, so keep the saved cover image (`cover_key`) for the grid and open the embed in the player modal.
- YouTube Shorts: use `youtube-nocookie.com/embed/<id>`.
- Uploading an MP4 to R2 stays optional.

## 6. Data: D1 + R2

```bash
npx wrangler d1 create codifykit            # add the binding as DB in wrangler.jsonc
npx wrangler r2 bucket create codifykit-media   # binding MEDIA
npx wrangler d1 execute codifykit --local --file=./data/schema.sql
npx wrangler d1 execute codifykit --local --file=./data/seed.sql
# upload images with the same keys the seed uses, e.g.
npx wrangler r2 object put codifykit-media/projects/smile-dental-desktop.jpg --file=assets/projects/smile-dental-desktop.jpg
```
Then repeat with `--remote` for production.

- Serve R2 images through a route such as `/media/[...key]`, or a public R2 custom domain, with long cache headers.
- Pages read D1 in server components. Use ISR/revalidate, or revalidate on save from Admin.
- Keep the static files in `public/` as the fallback until R2 is wired.

## 7. Admin

- Protect `/admin` with **Cloudflare Access** (Zero Trust, email one-time code for the three founders). This avoids writing a login.
- If Access isn't used, add a password login with a hashed secret and an HTTP-only session cookie.
- Tabs: Projects, Reels, Instagram, Blog, Team, Contact (see `Admin.dc.html`).
  - Each tab has a list with a Live/Draft status and Edit, plus a side panel form.
  - Reels and Instagram forms are paste-a-link first, with live type detection; uploading is optional.
  - Projects take a desktop screenshot and a phone screenshot, and compose the phone frame server-side or in the browser canvas.
  - Blog uses a Markdown body with title and summary for SEO.
  - Team takes a photo, a 4:5 portrait. Until there is one, show the initial on the pastel shape.
- Every save writes D1, uploads to R2 and revalidates the affected pages.

## 8. SEO and quality

- Per-page `metadata` (title, description, Open Graph with a project image), `sitemap.xml`, `robots.txt`, canonical URLs.
- JSON-LD: `Organization` on all pages, `BlogPosting` on articles, `BreadcrumbList`.
- Next/Image for all pictures. Desktop shots are 1200×750; framed phones are transparent WebP.
- Respect `prefers-reduced-motion`: no preloader, no auto-advance, no smooth-scroll and no pinned effects. Content must be fully visible without JS.
- Accessibility:
  - Tap targets at least 44 px.
  - Visible focus.
  - Dock links with `aria-current`.
  - Stage tabs as a real `tablist`.
  - The modal traps focus and closes on Esc.
- Performance: lazy-load Instagram embeds and below-the-fold images; keep LCP under 2.5 s on 4G.

## 9. Brand rules (from the owners)

- Light, white background. Pastels only as backdrops behind work. No dark theme and no cream tones.
- The layout is a clean aligned grid: nothing scattered, tilted or "childish". Motion is calm and premium; no bouncy or elastic eases except the small dock hop.
- Never invent clients, testimonials, results, numbers or prices. Use placeholders and ask.
- No hype words. Say "Android and iOS apps". Mention Flutter only where relevant.
- Team: **Nihal N**, Founder & CEO. **Hanna**, Co-founder & COO (Chief Operating Officer). **Farah**, CMO (Chief Marketing Officer).
- Contact: codifykit@gmail.com · +91 85906 26562 (WhatsApp) · instagram.com/codifykit · linkedin.com/company/codifykit · youtube.com/@codifykit.

## 10. Open items to confirm with the owners

- Are Orvelle, Velaine and Morrow client projects or concept builds? Today only Northwake is labelled "Concept".
- Founder photos (4:5 portraits).
- Real blog articles. The topics in `data/blog.json` are drafts.
- Production domain, and whether to save enquiries in D1.
