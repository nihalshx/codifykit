// Reads content from Cloudflare D1 when the DB binding has data, and falls back to the
// static content in /data otherwise, so the site works before D1 and R2 are wired.
import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  STATIC_COMING_SOON, STATIC_IG, STATIC_POSTS, STATIC_PROJECTS, STATIC_REELS, STATIC_TEAM, TINTS,
  altFor, mediaUrl, parseBody, workTextFor,
  type CaseStudy, type ComingSoon, type IgPost, type Post, type Project, type Reel, type TeamMember, type Tint,
} from "./content";

export async function getEnv(): Promise<CloudflareEnv | null> {
  try { return (await getCloudflareContext({ async: true })).env; } catch { return null; }
}
async function rows<T>(sql: string): Promise<T[] | null> {
  try {
    const env = await getEnv();
    if (!env?.DB) return null;
    const res = await env.DB.prepare(sql).all<T>();
    return res.results?.length ? res.results : null;
  } catch { return null; }
}
const json = <T,>(s: string | null | undefined, d: T): T => { try { return s ? (JSON.parse(s) as T) : d; } catch { return d; } };

type ProjectRow = { slug: string; title: string; kind: string; tag: string; summary: string; tags_json: string; live_url: string | null; tint: string; desktop_key: string | null; phone_key: string | null; gallery_json: string; case_study_json: string | null; on_home: number };
export async function getProjects(): Promise<Project[]> {
  const r = await rows<ProjectRow>("SELECT * FROM projects WHERE status='live' ORDER BY sort, id");
  if (!r) return STATIC_PROJECTS;
  return r.map((p) => ({
    slug: p.slug, title: p.title, kind: p.kind, tag: p.tag, url: p.live_url || "", summary: p.summary, workText: workTextFor(p.slug, p.summary),
    tags: json<string[]>(p.tags_json, []), tint: (p.tint in TINTS ? p.tint : "lilac") as Tint,
    desktop: mediaUrl(p.desktop_key), phone: mediaUrl(p.phone_key), gallery: json<string[]>(p.gallery_json, []).map((k) => mediaUrl(k)),
    caseStudy: json<CaseStudy | null>(p.case_study_json, null), onHome: !!p.on_home,
  }));
}
export async function getComingSoon(): Promise<ComingSoon[]> {
  const r = await rows<ComingSoon>("SELECT title, line FROM coming_soon WHERE status='live' ORDER BY sort, id");
  return r || STATIC_COMING_SOON;
}

type SocialRow = { source: string; type: string; url: string | null; title: string; subtitle: string | null; cover_key: string | null; posted_on: string | null; on_home: number; on_reels: number };
export async function getSocial(): Promise<{ home: IgPost[]; reels: Reel[] }> {
  const r = await rows<SocialRow>("SELECT * FROM social_items WHERE status='live' ORDER BY sort, id");
  if (!r) return { home: STATIC_IG, reels: STATIC_REELS };
  const home = r.filter((x) => x.on_home && x.url).slice(0, 3).map((x) => ({ url: x.url!, date: x.posted_on || "", caption: x.title, image: mediaUrl(x.cover_key), alt: altFor(x.cover_key || "", x.title) }));
  const reels = r.filter((x) => x.on_reels).map((x): Reel => ({
    src: x.source === "youtube" ? "YouTube" : "Instagram", type: x.type === "Post" ? "Poster" : x.type, url: x.url || "",
    title: x.title, sub: x.subtitle || x.posted_on || "", image: mediaUrl(x.cover_key), alt: altFor(x.cover_key || "", x.title),
  }));
  return { home: home.length ? home : STATIC_IG, reels: reels.length ? reels : STATIC_REELS };
}

type PostRow = { slug: string; title: string; summary: string; category: string; body_md: string; read_minutes: number | null; published_at: string | null; cover_key: string | null };
export async function getPosts(): Promise<Post[]> {
  const r = await rows<PostRow>("SELECT * FROM posts WHERE status='live' AND body_md <> '' ORDER BY published_at DESC, id");
  if (!r) return STATIC_POSTS;
  return r.map((p) => ({
    slug: p.slug, title: p.title, summary: p.summary, category: p.category, date: (p.published_at || "").slice(0, 10),
    read: p.read_minutes || Math.max(1, Math.round(p.body_md.split(/\s+/).length / 200)), ...parseBody(p.body_md), cover: p.cover_key ? mediaUrl(p.cover_key) : null,
  }));
}

// Founder photos are off until the owner switches them on in Admin > Team.
export async function getTeamPhotos(): Promise<boolean> {
  const r = await rows<{ value: string }>("SELECT value FROM settings WHERE key='team_photos'");
  return !!r && r[0]?.value === "on";
}

type TeamRow = { name: string; role: string; bio: string; photo_key: string | null; shape: string; tint: string; linkedin: string | null };
export async function getTeam(): Promise<TeamMember[]> {
  const r = await rows<TeamRow>("SELECT * FROM team ORDER BY sort, id");
  if (!r) return STATIC_TEAM;
  return r.map((t) => ({ name: t.name, role: t.role, initial: t.name.charAt(0).toUpperCase(), shape: t.shape, tint: t.tint, bio: t.bio, photo: t.photo_key ? mediaUrl(t.photo_key) : null, linkedin: t.linkedin }));
}
