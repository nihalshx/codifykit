# Codifykit design spec

All values come from the approved design files in `design/`. When this sheet and a design file disagree, the design file wins.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#141414` | Text, dark buttons, dock, phone bezel |
| `--ink-2` | `#3f3f3f` | Secondary text on tints |
| `--ink-3` | `#5f5f5f` | Body copy, subs |
| `--ink-4` | `#8a8a8a` | Captions, notes |
| `--line` | `#e0e0e0` / `#dcdcdc` | Borders, tag pills |
| `--surface` | `#f2f2f2` | Inactive tabs, light cards |
| `--surface-2` | `#f6f6f6` | Coming-soon cards |
| `--bg` | `#ffffff` | Page background (always white) |
| `--whatsapp` | `#25d366` | WhatsApp button only |

**Pastel tints**: a background with a matching foreground, used only behind work, tiles and pills.

| Name | Background | Foreground |
|---|---|---|
| lilac | `#f1edff` | `#5b3fd0` |
| sky | `#e8f3ff` | `#2563c9` |
| mint | `#e8f8ef` | `#17734a` |
| peach | `#fff0e8` | `#b44c17` |
| pink | `#ffeef3` | `#b8325f` |
| teal | `#e6f7f7` | `#136b6b` |
| grey | `#f2f2f2` | `#141414` |

The inner pages also use stronger pastels: `#e7e1ff`, `#c9f2dc`, `#ffdcc8`, `#fff27a`, `#d6ebff`, `#ffd6e3`.

**Glows**: absolutely positioned circles (`#cfe5ff`, `#e4dcff`), 560–620 px wide, `filter: blur(90px)`, opacity 0.65. They sit behind content (`z-index: -1` inside an `isolation: isolate` container). On Home they drift with a 7 s sine yoyo.

## Type

- **Inter**: body. 16 px with 1.6 line-height for subs, 14–15 px in UI.
- **Space Grotesk 600/700**: big numbers (stats), card titles, the case-study facts.
- **Instrument Serif italic 400**: the accent word(s) at the end of headings (`grow.`, `proud of.`, `the phone.`, `Instagram.`).
- Hero H1: `clamp(50px, 7.6vw, 118px)`, weight 600, line-height 0.98, letter-spacing −0.045em.
- Section title: `clamp(40px, 5vw, 76px)`, weight 600, line-height 1.02, letter-spacing −0.035em.
- Page H1s (Work, Reels, Blog): `clamp(64px, 12vw, 210px)`, line-height 0.85.
- Use `text-wrap: balance` on headings.

## Layout

- Horizontal padding: `clamp(18px, 4vw, 56px)`.
- Section top padding: `clamp(90px, 10vw, 150px)`.
- Section heading row: title on the left (max 760 px), sub on the right (max 400 px), 52 px below.
- Breakpoints:
  - **≤ 820 px**: two-column grids become one column; tiles go to 2 columns; carousels become horizontal scroll-snap.
  - **≤ 600 px**: phone dock rules apply.
- Radii: cards 20–32 px, stage 32 px (24 px on phone), pills 999 px, browser window 14 px.
- Shadows: `0 24px 50px rgba(20,20,20,.14)` for screenshots; `drop-shadow(0 24px 30px rgba(20,20,20,.22))` for framed phones.

## Components

- **Button (`.mag`)**: pill with min-height 48 px and padding 6/6/6/22. It ends in a 34 px round ↗ chip. It comes in dark and light variants, and is magnetic on hover (follows the cursor 0.2x/0.3x, returns with expo.out 0.7 s).
- **Tag pill**: 13 px text, 1 px `#e0e0e0` border, padding 4/12.
- **Project card (Work grid)**: tint panel 460 px tall (300 px on phone). It holds a desktop screenshot 760 px wide at left 40 / top 44, and a framed phone 190 px wide at right 30 / top 70. Below are the title (24 px), host ("Live site ↗"), summary and two tag pills. On hover, the desktop shot moves (−14, −10) and the phone lifts 22 px.
- **Showcase stage**: see CLAUDE.md §5.
- **Coming-soon card**: `#f6f6f6`, padding 30/32. It holds "Our next product", the name in Space Grotesk 30 px, a serif italic line, and a white "Coming soon" pill with a pulsing dot. It has no link.
- **Instagram card**: 1 px `#dbdbdb` border with radius 12. The header has the icon, "codifykit", the date and "View profile"; the image is 4:5; under it are "View more on Instagram" and the caption.
- **Reel card (Reels page)**: 4:5 with radius 26. The image covers it with a bottom gradient. It has a type chip, a play button and the title and subtitle in white.
- **Cat dock**: see `design/Dock.dc.html`. Fixed bottom 22 px, centred, z-index 70.
- **WhatsApp button**: see CLAUDE.md §5.
- **Cursor**: an 8 px dot plus a label bubble that shows the `data-cursor` text (View, Visit, Play, Open) over cards. Desktop only.

## Motion (GSAP)

- Default ease is `expo.out`; headings use `power3.out`. Avoid `back`/`elastic`, except the dock hop.
- **Heading reveal**: per word, `opacity 0, filter blur(14px), y 18` → visible, 1.1 s, stagger 0.07. It fires on ScrollTrigger at `top 85%`.
- **Block reveal**: `y 40, opacity 0`, 1 s, stagger 0.07, at `top 86%`.
- **Preloader**: the cat rises in, a counter runs 0→100 over 1.3 s, then the panel slides up (`yPercent −100`, 0.9 s, expo.inOut). It is skipped with reduced motion.
- **Stage**: the clip-path opens from `inset(14% 10% 0 10% round 32px)` over 1.5 s. Slides change as described in CLAUDE.md, every 5 s.
- **Marquee**: `xPercent −50`, 40 s linear loop.
- **Stats**: count up over 1.6 s when they enter the view.
- **Process line**: `scaleX 0→1`, scrubbed between `top 85%` and `top 40%`.
- **Work filter**: GSAP Flip, 0.9 s expo.inOut, scale, absolute, stagger 0.03.
- Every animation runs inside `useGSAP` (or `gsap.context`) and reverts on unmount.

## Assets

- **Desktop screenshots**: `assets/projects/*-desktop.jpg`, 1200×750, taken at a 1440×900 viewport.
- **Framed phones**: `assets/projects/*-phone.webp`, 538×1096, transparent. Screens were captured at 390×844 @2x.
- **Instagram images**: `assets/instagram/*.jpg`, 521×653. Each one's post link is in `data/instagram.json`.
- **Logos**: `assets/brand/` (black and white, logo and icon, SVG).
