// Admin data API. Each tab is normalised to the same row shape so one form edits them all.
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getEnv } from "@/lib/data";
import { detectLink, STATIC_COMING_SOON, STATIC_IG, STATIC_POSTS, STATIC_PROJECTS, STATIC_REELS, STATIC_TEAM, slugify, toBody } from "@/lib/content";
import { SITE } from "@/lib/site";

export type AdminRow = {
  id: number | string; table: string; title: string; desc: string; link: string; tint?: string; check: boolean;
  status: "Live" | "Draft"; meta: string; body?: string; category?: string; role?: string;
};
type Body = Partial<AdminRow> & { publish?: boolean; files?: Record<string, string> };
const TABS = ["projects", "reels", "instagram", "blog", "team", "contact"] as const;
type Tab = (typeof TABS)[number];
const host = (u: string | null) => (u || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const st = (s: string) => (s === "live" ? "Live" : "Draft") as AdminRow["status"];

function fallback(tab: Tab): AdminRow[] {
  const base = { check: true, status: "Live" as const };
  switch (tab) {
    case "projects": return [
      ...STATIC_PROJECTS.map((p, i) => ({ ...base, id: "s" + i, table: "projects", title: p.title, desc: p.summary, link: p.url, tint: p.tint, meta: `${p.kind} · ${p.caseStudy ? "case study" : host(p.url)} · on home` })),
      ...STATIC_COMING_SOON.map((c, i) => ({ ...base, id: "c" + i, table: "coming_soon", title: c.title, desc: c.line, link: "", meta: "Coming soon · no link shown" })),
    ];
    case "reels": return STATIC_REELS.map((r, i) => ({ ...base, id: "s" + i, table: "social_items", title: r.title, desc: r.sub, link: r.url, meta: host(r.url) }));
    case "instagram": return STATIC_IG.map((r, i) => ({ ...base, id: "s" + i, table: "social_items", title: r.caption, desc: "", link: r.url, meta: host(r.url) + " · on home" }));
    case "blog": return STATIC_POSTS.map((p, i) => ({ ...base, id: "s" + i, table: "posts", title: p.title, desc: p.summary, link: p.slug, category: p.category, body: toBody(p), meta: `${p.category} · ${p.date}` }));
    case "team": return STATIC_TEAM.map((t, i) => ({ ...base, id: "s" + i, table: "team", title: t.name, desc: t.bio, link: t.linkedin || "", role: t.role, tint: t.tint, status: "Live" as const, meta: t.role }));
    case "contact": return [["email", SITE.email], ["phone", SITE.phone], ["social_instagram", SITE.instagram], ["social_linkedin", SITE.linkedin], ["social_youtube", SITE.youtube]].map(([k, v]) => ({ ...base, id: k, table: "settings", title: k, desc: v, link: "", meta: v }));
  }
}

type R = Record<string, string | number | null>;
async function read(db: D1Database, tab: Tab): Promise<AdminRow[]> {
  const all = async (sql: string) => ((await db.prepare(sql).all<R>()).results || []);
  const s = (v: unknown) => (v == null ? "" : String(v));
  switch (tab) {
    case "projects": return [
      ...(await all("SELECT * FROM projects ORDER BY sort, id")).map((p) => ({ id: p.id!, table: "projects", title: s(p.title), desc: s(p.summary), link: s(p.live_url), tint: s(p.tint), check: !!p.on_home, status: st(s(p.status)), meta: `${s(p.kind)} · ${p.case_study_json ? "case study" : host(s(p.live_url))}${p.on_home ? " · on home" : ""}` })),
      ...(await all("SELECT * FROM coming_soon ORDER BY sort, id")).map((c) => ({ id: c.id!, table: "coming_soon", title: s(c.title), desc: s(c.line), link: "", check: true, status: st(s(c.status)), meta: "Coming soon · no link shown" })),
    ];
    case "reels": return (await all("SELECT * FROM social_items WHERE on_reels=1 ORDER BY sort, id")).map((r) => ({ id: r.id!, table: "social_items", title: s(r.title), desc: s(r.subtitle), link: s(r.url), check: !!r.on_home, status: st(s(r.status)), meta: host(s(r.url)) || "uploaded video" }));
    case "instagram": return (await all("SELECT * FROM social_items WHERE on_home=1 ORDER BY sort, id")).map((r) => ({ id: r.id!, table: "social_items", title: s(r.title), desc: s(r.subtitle), link: s(r.url), check: true, status: st(s(r.status)), meta: host(s(r.url)) + " · on home" }));
    case "blog": return (await all("SELECT * FROM posts ORDER BY published_at DESC, id")).map((p) => ({ id: p.id!, table: "posts", title: s(p.title), desc: s(p.summary), link: s(p.slug), category: s(p.category), body: s(p.body_md), check: p.status === "live", status: st(s(p.status)), meta: `${s(p.category)} · ${s(p.published_at).slice(0, 10) || "draft"}` }));
    case "team": return (await all("SELECT * FROM team ORDER BY sort, id")).map((t) => ({ id: t.id!, table: "team", title: s(t.name), desc: s(t.bio), link: s(t.linkedin), role: s(t.role), tint: s(t.tint), check: true, status: "Live", meta: s(t.role) + (t.photo_key ? " · photo set" : "") }));
    case "contact": return (await all("SELECT * FROM settings WHERE key <> 'team_photos' ORDER BY key")).map((x) => ({ id: s(x.key), table: "settings", title: s(x.key), desc: s(x.value), link: "", check: true, status: "Live", meta: s(x.value) }));
  }
}

async function write(db: D1Database, tab: Tab, b: Body) {
  const title = (b.title || "").trim(), desc = (b.desc || "").trim(), link = (b.link || "").trim(), files = b.files || {};
  const id = typeof b.id === "number" ? b.id : null;
  const status = b.publish === false ? "draft" : "live";
  if (!title) throw new Error("Add a title first.");
  const run = (sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).run();
  if (b.table === "coming_soon") return id ? run("UPDATE coming_soon SET title=?, line=? WHERE id=?", title, desc, id) : run("INSERT INTO coming_soon (title, line) VALUES (?,?)", title, desc);
  switch (tab) {
    case "projects": {
      if (id) {
        await run("UPDATE projects SET title=?, summary=?, live_url=?, tint=?, on_home=?, status=?, updated_at=datetime('now') WHERE id=?", title, desc, link || null, b.tint || "lilac", b.check ? 1 : 0, status, id);
        if (files.desktop) await run("UPDATE projects SET desktop_key=? WHERE id=?", files.desktop, id);
        if (files.phone) await run("UPDATE projects SET phone_key=? WHERE id=?", files.phone, id);
        return;
      }
      return run("INSERT INTO projects (slug,title,kind,tag,summary,live_url,tint,desktop_key,phone_key,on_home,status,sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,(SELECT COALESCE(MAX(sort),0)+1 FROM projects))",
        slugify(title), title, "Website", "Website", desc, link || null, b.tint || "lilac", files.desktop || null, files.phone || null, b.check ? 1 : 0, status);
    }
    case "reels": case "instagram": {
      const d = detectLink(link);
      if (!d && !files.video) throw new Error("This does not look like an Instagram or YouTube link.");
      const home = tab === "instagram" ? 1 : b.check ? 1 : 0;
      if (id) {
        await run("UPDATE social_items SET title=?, subtitle=?, url=?, shortcode=?, source=?, type=?, on_home=?, status=? WHERE id=?", title, desc || null, link || null, d?.shortcode || null, d?.source || "upload", d?.type || "Video", home, status, id);
        if (files.cover) await run("UPDATE social_items SET cover_key=? WHERE id=?", files.cover, id);
        if (files.video) await run("UPDATE social_items SET video_key=? WHERE id=?", files.video, id);
        return;
      }
      return run("INSERT INTO social_items (source,type,url,shortcode,title,subtitle,cover_key,video_key,on_home,on_reels,status,sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,(SELECT COALESCE(MAX(sort),0)+1 FROM social_items))",
        d?.source || "upload", d?.type || "Video", link || null, d?.shortcode || null, title, desc || null, files.cover || null, files.video || null, home, tab === "reels" ? 1 : 0, status);
    }
    case "blog": {
      const slug = slugify(link || title), live = b.check ? "live" : "draft", body = b.body || "";
      const mins = Math.max(1, Math.round(body.split(/\s+/).length / 200));
      if (id) { await run("UPDATE posts SET slug=?, title=?, summary=?, category=?, body_md=?, read_minutes=?, status=?, published_at=COALESCE(published_at, CASE WHEN ?='live' THEN date('now') END), updated_at=datetime('now') WHERE id=?", slug, title, desc, b.category || "Websites", body, mins, live, live, id);
        if (files.cover) await run("UPDATE posts SET cover_key=? WHERE id=?", files.cover, id);
        return;
      }
      return run("INSERT INTO posts (slug,title,summary,category,body_md,read_minutes,status,published_at,cover_key) VALUES (?,?,?,?,?,?,?,CASE WHEN ?='live' THEN date('now') END,?)", slug, title, desc, b.category || "Websites", body, mins, live, live, files.cover || null);
    }
    case "team": {
      if (id) {
        await run("UPDATE team SET name=?, bio=?, linkedin=?, role=COALESCE(NULLIF(?,''), role), tint=COALESCE(NULLIF(?,''), tint) WHERE id=?", title, desc, link || null, b.role || "", b.tint || "", id);
        if (files.photo) await run("UPDATE team SET photo_key=? WHERE id=?", files.photo, id);
        return;
      }
      return run("INSERT INTO team (name,role,bio,photo_key,tint,linkedin,sort) VALUES (?,?,?,?,?,?,(SELECT COALESCE(MAX(sort),0)+1 FROM team))", title, b.role || "Team", desc, files.photo || null, b.tint || "#e4dcff", link || null);
    }
    case "contact": return run("INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", slugify(title).replace(/-/g, "_"), desc);
  }
}

type Ctx = { params: Promise<{ tab: string }> };
const tabOf = async (ctx: Ctx) => { const t = (await ctx.params).tab as Tab; return TABS.includes(t) ? t : null; };

export async function GET(_req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in." }, { status: 401 });
  const tab = await tabOf(ctx);
  if (!tab) return Response.json({ error: "Unknown tab." }, { status: 404 });
  const env = await getEnv();
  try {
    if (!env?.DB) throw new Error("no db");
    const photos = tab === "team" ? (await env.DB.prepare("SELECT value FROM settings WHERE key='team_photos'").first<{ value: string }>())?.value === "on" : undefined;
    return Response.json({ rows: await read(env.DB, tab), connected: true, photos });
  } catch {
    return Response.json({ rows: fallback(tab), connected: false });
  }
}

export async function POST(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in." }, { status: 401 });
  const tab = await tabOf(ctx);
  if (!tab) return Response.json({ error: "Unknown tab." }, { status: 404 });
  const env = await getEnv();
  if (!env?.DB) return Response.json({ error: "The database is not connected yet, so nothing was saved." }, { status: 503 });
  try {
    const body = (await req.json()) as Body & { photos?: boolean };
    if (tab === "team" && typeof body.photos === "boolean") await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('team_photos', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(body.photos ? "on" : "off").run();
    else await write(env.DB, tab, body);
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (e) {
    const m = e instanceof Error ? e.message : "Could not save.";
    return Response.json({ error: /UNIQUE/.test(m) ? "Something with that name already exists." : /no such table/.test(m) ? "The database tables are missing. Run the schema first." : m }, { status: 400 });
  }
}
