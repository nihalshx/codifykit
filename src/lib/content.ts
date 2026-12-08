// Content types plus the static content that ships with the site.
// The D1 data layer (src/lib/data.ts) returns the same shapes and falls back to this.
import projectsJson from "../../data/projects.json";
import instagramJson from "../../data/instagram.json";
import teamJson from "../../data/team.json";
import siteJson from "../../data/site.json";
import aboutJson from "../../data/about.json";
import postsJson from "../../data/posts.json";

export const TINTS = {
  lilac: ["#f1edff", "#5b3fd0"], sky: ["#e8f3ff", "#2563c9"], mint: ["#e8f8ef", "#17734a"],
  peach: ["#fff0e8", "#b44c17"], pink: ["#ffeef3", "#b8325f"], teal: ["#e6f7f7", "#136b6b"], grey: ["#f2f2f2", "#141414"],
} as const;
export type Tint = keyof typeof TINTS;
/** Stronger pastels used on the inner pages. */
export const PASTEL = { lilac: "#e7e1ff", mint: "#c9f2dc", peach: "#ffdcc8", butter: "#fff27a", sky: "#d6ebff", pink: "#ffd6e3" } as const;
export const PASTELS = Object.values(PASTEL);

export type CaseStudy = { chips: string[]; lead: string; meta: [string, string][]; story: [string, string][]; facts: [string, string][] };
export type Project = {
  slug: string; title: string; kind: string; tag: string; url: string; summary: string; workText: string;
  tags: string[]; tint: Tint; desktop: string; phone: string; gallery: string[]; caseStudy: CaseStudy | null; onHome: boolean;
};
export type ComingSoon = { title: string; line: string };
export type IgPost = { url: string; date: string; caption: string; image: string; alt: string };
export type Reel = { src: "Instagram" | "YouTube"; type: string; url: string; title: string; sub: string; image: string; alt: string };
export type TeamMember = { name: string; role: string; title?: string; initial: string; shape: string; tint: string; bio: string; photo: string | null; linkedin?: string | null };
export type Post = {
  slug: string; title: string; summary: string; category: string; date: string; read: number;
  lead: string; parts: { id: string; h: string; p: string }[]; quote: string;
  cover?: string | null; // picture shown on the article and blog cards, when one is uploaded
};

// Copy that differs between Home and the Work page in the approved design.
const WORK_TEXT: Record<string, string> = {
  "smile-dental": "A dental group in Qatar: eight treatment pages, a branch finder and booking to WhatsApp, in English and Arabic.",
  "codifykit-sales": "Our own app for sales executives: leads, today's call target and every follow-up on the phone.",
  orvelle: "A small perfume house, told on scroll, with a 3D glass bottle and a drifting mist.",
  velaine: "A fine jewellery atelier: collections that open as you scroll, with slow, calm motion.",
  morrow: "A coffee house with a 3D cup you can spin, a clock that runs through the day and order-ahead.",
  northwake: "An ocean freight landing page: trade lanes, a bay plan you can book from, and container tracking.",
};
const HOME_SUMMARY: Record<string, string> = {
  "codifykit-sales": "Our app for sales executives: leads, today's call target and every follow-up on the phone. Installs in about a minute.",
};
const IMG_ALT: Record<string, string> = {
  "get-people-talking.jpg": "Poster: get people talking about your brand",
  "digital-that-moves-you-forward.jpg": "Person carrying a Codifykit poster: digital that moves you forward",
  "social-media-manager-genz.jpg": "Poster of a woman with a TV for a head",
  "big-things-reel.jpg": "Codifykit logo reel",
  "starting-a-business-reel.jpg": "Two people working on a laptop and a phone",
  "one-agency-reel.jpg": "Woman at a desk with a blue telephone",
  "paper-boats-reel.jpg": "Codifykit logo with a paper boat",
  "sheru-bhai.jpg": "Poster of a lion in a white suit on a golden throne",
  "diwali.jpg": "Diwali poster with a blue mouse and a diya",
};
export const altFor = (image: string, fallback: string) => IMG_ALT[image.split("/").pop() || ""] || fallback;
export const workTextFor = (slug: string, summary: string) => WORK_TEXT[slug] || summary;

export const STATIC_PROJECTS: Project[] = projectsJson.projects.map((p) => ({
  slug: p.slug, title: p.title, kind: p.kind, tag: p.tag, url: p.url,
  summary: HOME_SUMMARY[p.slug] || p.summary, workText: workTextFor(p.slug, p.summary),
  tags: p.tags, tint: p.tint as Tint, desktop: p.desktop, phone: p.phone,
  gallery: "gallery" in p && p.gallery ? p.gallery : [],
  caseStudy: "caseStudyContent" in p && p.caseStudyContent ? (p.caseStudyContent as unknown as CaseStudy) : null,
  onHome: true,
}));
export const STATIC_COMING_SOON: ComingSoon[] = projectsJson.comingSoon.map((c) => ({ title: c.title, line: c.line }));

export const STATIC_IG: IgPost[] = instagramJson.homePosts.map((p) => ({ ...p, alt: altFor(p.image, p.caption) }));
export const STATIC_REELS: Reel[] = instagramJson.reelsPage.map((r) => ({ src: "Instagram", type: r.type, url: r.url, title: r.title, sub: r.sub, image: r.image, alt: altFor(r.image, r.title) }));
export const STATIC_TEAM: TeamMember[] = teamJson as TeamMember[];
export const STATIC_POSTS: Post[] = (postsJson as unknown as (Omit<Post, "parts"> & { parts: [string, string, string][] })[]).map((p) => ({
  ...p, parts: p.parts.map(([id, h, text]) => ({ id, h, p: text })),
}));

export const HOME = {
  hero: siteJson.hero,
  stats: siteJson.stats as [string, string][],
  services: siteJson.services as [string, string][],
  process: siteJson.process as [string, string, string][],
  planBuilder: siteJson.planBuilder as [string, string][],
  faq: siteJson.faq as [string, string][],
};
export const CONTACT_FORM = siteJson.contactForm;
export const DOCK = siteJson.dock;
export const ABOUT = {
  headline: aboutJson.headline,
  timeline: aboutJson.timeline as [string, string, string][],
  values: aboutJson.values as [string, string, string][],
  who: aboutJson.whoWeServe as [string, string, string][],
};

/** Files that ship in /public/assets. Anything else is served from R2 through /media. */
const STATIC_KEYS = new Set<string>([
  ...projectsJson.projects.flatMap((p) => [p.desktop, p.phone, ...("gallery" in p && p.gallery ? p.gallery : [])]),
  ...instagramJson.homePosts.map((p) => p.image), ...instagramJson.reelsPage.map((p) => p.image),
].map((p) => p.replace(/^\/assets\//, "")));
export const mediaUrl = (key: string | null | undefined) => {
  if (!key) return "";
  if (key.startsWith("/") || key.startsWith("http")) return key;
  return STATIC_KEYS.has(key) ? "/assets/" + key : "/media/" + key;
};

/** Markdown body used by the blog: first paragraph = lead, "## " sections, "> " pull quote. */
export function parseBody(md: string): Pick<Post, "lead" | "parts" | "quote"> {
  const blocks = md.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  let lead = "", quote = ""; const parts: Post["parts"] = [];
  for (const b of blocks) {
    if (b.startsWith("## ")) { const h = b.slice(3).trim(); parts.push({ id: slugify(h), h, p: "" }); }
    else if (b.startsWith("> ")) quote = b.replace(/^>\s?/gm, "").trim();
    else if (!parts.length) lead = lead ? lead + " " + b : b;
    else { const last = parts[parts.length - 1]; last.p = last.p ? last.p + "\n\n" + b : b; }
  }
  return { lead, parts, quote };
}
export const toBody = (p: Pick<Post, "lead" | "parts" | "quote">) =>
  [p.lead, ...p.parts.flatMap((s) => ["## " + s.h, s.p]), p.quote ? "> " + p.quote : ""].filter(Boolean).join("\n\n");
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Reads the type of a pasted public link (same rules as the design's detect()). */
export function detectLink(u: string) {
  const v = (u || "").trim();
  const ig = /instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([\w-]+)/i.exec(v);
  if (ig) return { source: "instagram", type: /reel/i.test(ig[1]) ? "Reel" : "Post", shortcode: ig[2] };
  const yt = /(?:youtube\.com\/shorts\/|youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{6,})/i.exec(v);
  if (yt) return { source: "youtube", type: /shorts/i.test(v) ? "Short" : "Video", shortcode: yt[1] };
  return null;
}
