"use client";
// Admin. Ported from reference/design/Admin.dc.html and wired to /api/admin (D1 + R2).
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, reducedMotion } from "@/lib/gsap";
import { PASTEL as P, TINTS, detectLink } from "@/lib/content";
import type { AdminRow } from "@/app/api/admin/[tab]/route";
import "@/styles/admin.css";

const pal = [P.lilac, P.mint, P.peach, P.butter, P.sky, P.pink];
const base = { linkPh: "https://", nameLabel: "Title", descLabel: "Short description", linkLabel: "Live link", mediaLabel: "Images", mediaHint: "PNG, JPG or WebP", checkLabel: "Show on home page", file: "cover", accept: "image/png,image/jpeg,image/webp" };
const TABS = {
  Projects: { sub: "Shown on Work, case studies and the home gallery.", bg: P.lilac, form: { ...base, mediaLabel: "Desktop screenshot", mediaHint: "Wide shot, 1200 × 750", file: "desktop" } },
  Reels: { sub: "Paste a public Instagram reel or YouTube Shorts link. Uploading a video is optional.", bg: P.peach, form: { ...base, linkLabel: "Instagram or YouTube link", linkPh: "Paste a reel link, e.g. instagram.com/reel/…", mediaLabel: "Cover image", mediaHint: "Shown in the grid. Portrait 4:5" } },
  Instagram: { sub: "Public posts shown in the On Instagram section on Home. Paste the link and Instagram shows the post.", bg: P.pink, form: { ...base, nameLabel: "Caption", descLabel: "Note (optional)", linkLabel: "Instagram post or reel link", linkPh: "Paste a post link, e.g. instagram.com/p/…", mediaLabel: "Cover image", mediaHint: "Shown on the Home card. Portrait 4:5" } },
  Blog: { sub: "Articles for search. Title and summary show in Google results.", bg: P.sky, form: { ...base, nameLabel: "Headline", descLabel: "Summary for search results", linkLabel: "URL slug", linkPh: "leave empty to use the headline", mediaLabel: "Cover image", mediaHint: "1600 × 900", checkLabel: "Published" } },
  Team: { sub: "Founders and team shown on the About page.", bg: P.butter, form: { ...base, nameLabel: "Name", descLabel: "Short bio", linkLabel: "LinkedIn", mediaLabel: "Photo", mediaHint: "Portrait, 4:5, at least 1000 px tall", checkLabel: "Show on About page", file: "photo" } },
  Contact: { sub: "Details shown on Contact and in the footer.", bg: P.mint, form: { ...base, nameLabel: "Label", descLabel: "Value", linkLabel: "Link", mediaLabel: "Icon (optional)", mediaHint: "SVG or PNG", checkLabel: "Show in footer" } },
} as const;
type Tab = keyof typeof TABS;
type Edit = Partial<AdminRow> & { title: string; desc: string };
const lab = { display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" } as const;

/** Places a phone screenshot inside the owners' phone frame (screen area per the build brief). */
async function framePhone(file: File): Promise<File> {
  const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const url = URL.createObjectURL(file);
  try {
    const [shot, frame] = await Promise.all([load(url), load("/assets/phone-frame/phone-frame.png")]);
    const c = document.createElement("canvas"); c.width = 887; c.height = 1774;
    const x = c.getContext("2d")!;
    x.save(); x.beginPath(); x.roundRect(88, 107, 712, 1564, 92); x.clip();
    const s = Math.max(712 / shot.width, 1564 / shot.height);
    x.drawImage(shot, 88 + (712 - shot.width * s) / 2, 107, shot.width * s, shot.height * s);
    x.restore(); x.drawImage(frame, 0, 0, 887, 1774);
    const out = document.createElement("canvas"); out.width = 538; out.height = 1089;
    out.getContext("2d")!.drawImage(c, 40, 70, 807, 1634, 0, 0, 538, 1089);
    const blob = await new Promise<Blob | null>((ok) => out.toBlob(ok, "image/webp", 0.9));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" }) : file;
  } finally { URL.revokeObjectURL(url); }
}

export default function AdminView() {
  const root = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [tab, setTab] = useState<Tab>("Projects");
  const [data, setData] = useState<Partial<Record<Tab, AdminRow[]>>>({});
  const [connected, setConnected] = useState(true);
  const [e, setE] = useState<Edit | null>(null);
  const [link, setLink] = useState("");
  const [tint, setTint] = useState("");
  const [picked, setPicked] = useState("");
  const [show, setShow] = useState<"All" | "Live" | "Draft">("All");
  const [qy, setQy] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const $ = (s: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(s) || []);
  const still = () => reducedMotion();

  const [photos, setPhotos] = useState(false);
  async function togglePhotos() {
    const next = !photos; setPhotos(next);
    const r = await fetch("/api/admin/team", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ photos: next }) }).catch(() => null);
    if (!r || !r.ok) setPhotos(!next);
  }
  const fetchTab = useCallback(async (k: Tab) => {
    const r = await fetch("/api/admin/" + k.toLowerCase(), { cache: "no-store" });
    if (r.status === 401) { location.reload(); return; }
    const j = (await r.json()) as { rows: AdminRow[]; connected: boolean; photos?: boolean };
    setData((d) => ({ ...d, [k]: j.rows })); setConnected(j.connected); if (k === "Team") setPhotos(!!j.photos);
  }, []);
  useEffect(() => { (Object.keys(TABS) as Tab[]).forEach((k) => { fetchTab(k).catch(() => {}); }); }, [fetchTab]);
  useEffect(() => {
    if (still()) return;
    gsap.from($(".stats > *"), { y: 30, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.07 });
  }, []);

  const d = TABS[tab], all = data[tab] || [];
  const live = all.filter((r) => r.status === "Live").length;
  const shown = all.filter((r) => (show === "All" || r.status === show) && (!qy.trim() || (r.title + " " + r.meta).toLowerCase().includes(qy.trim().toLowerCase())));
  const tabs = (Object.keys(TABS) as Tab[]).map((k) => ({ label: k, n: String((data[k] || []).length), on: k === tab, off: k !== tab, pick: () => switchTab(k) }));
  const title = tab, sub = d.sub, empty = !!data[tab] && shown.length === 0;
  const stats = [{ k: "Total", v: String(all.length), bg: "#f2f2f2" }, { k: "Live on site", v: String(live), bg: "#f2f2f2" }, { k: "Drafts", v: String(all.length - live), bg: "#f2f2f2" }];
  const rows = shown.map((r, i) => ({ title: r.title, meta: r.meta, status: r.status, sbg: r.status === "Live" ? P.mint : "#f2f2f2", ini: r.title.charAt(0).toUpperCase(), bg: pal[i % pal.length], edit: () => open(r) }));
  const add = () => open({ title: "", desc: "", link: "", check: true });
  const editing = !!e, formTitle = e && e.id != null ? "Edit " + tab.toLowerCase().replace(/s$/, "") : "Add new";
  const cur = e || { title: "", desc: "" }, form = d.form;
  const soon = cur.table === "coming_soon";
  const palette = tab === "Projects" ? Object.entries(TINTS).filter(([k]) => k !== "grey").map(([name, v]) => ({ name, c: v[0], value: name })) : Object.entries(P).map(([name, c]) => ({ name, c, value: c }));
  const swatches = palette.map((w) => ({ ...w, on: tint === w.value, pick: () => setTint(w.value) }));
  const onLink = (ev: React.ChangeEvent<HTMLInputElement>) => setLink(ev.target.value);
  const wantsLink = tab === "Reels" || tab === "Instagram";
  const found = detectLink(link);
  const hasDetect = wantsLink && !!link.trim();
  const detect = found ? `${found.source === "youtube" ? "YouTube video" : found.type === "Reel" ? "Instagram reel" : "Instagram post"} found. It will show here once saved.` : "This does not look like an Instagram or YouTube link.";
  const detectColor = found ? "#1f8a55" : "#b3261e";

  function open(x: Edit) {
    flushSync(() => { setE(x); setLink(x.link || ""); setTint(x.tint || ""); setPicked(""); setNote(""); });
    if (still()) return;
    gsap.from($(".ov"), { opacity: 0, duration: 0.3 }); gsap.from($(".dr"), { x: "100%", duration: 0.7, ease: "expo.out" });
    gsap.from($(".dr > *"), { x: 60, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.04, delay: 0.15 });
  }
  function close() {
    if (still()) { setE(null); return; }
    gsap.to($(".dr"), { x: "100%", duration: 0.4, ease: "power3.in" }); gsap.to($(".ov"), { opacity: 0, duration: 0.4, onComplete: () => setE(null) });
  }
  function switchTab(k: Tab) {
    flushSync(() => { setTab(k); setShow("All"); setQy(""); });
    if (still()) return;
    gsap.from($(".row"), { x: -30, opacity: 0, duration: 0.5, stagger: 0.04, ease: "expo.out" }); gsap.from($(".stats > *"), { scale: 0.8, duration: 0.6, ease: "expo.out", stagger: 0.05 }); gsap.from($(".top h1"), { yPercent: 60, opacity: 0, duration: 0.6, ease: "expo.out" });
  }
  async function upload(file: File, folder: string, name: string, suffix: string) {
    const fd = new FormData(); fd.set("file", file); fd.set("folder", folder); fd.set("name", name); fd.set("suffix", suffix);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = (await r.json()) as { key?: string; error?: string };
    if (!r.ok || !j.key) throw new Error(j.error || "Upload failed.");
    return j.key;
  }
  async function save() {
    const f = formRef.current; if (!f || busy) return;
    const fd = new FormData(f), text = (k: string) => String(fd.get(k) || "").trim();
    if (!text("title")) { setNote("Add a " + form.nameLabel.toLowerCase() + " first."); return; }
    setBusy(true); setNote("Saving…");
    try {
      const files: Record<string, string> = {}, folder = tab === "Projects" ? "projects" : tab === "Team" ? "team" : tab === "Blog" ? "blog" : "instagram";
      const main = fd.get("file"), phone = fd.get("phone"), video = fd.get("video");
      if (main instanceof File && main.size) files[form.file] = await upload(main, folder, text("title"), form.file === "desktop" ? "desktop" : "");
      if (phone instanceof File && phone.size) files.phone = await upload(await framePhone(phone), folder, text("title"), "phone");
      if (video instanceof File && video.size) files.video = await upload(video, "videos", text("title"), "");
      const body = { id: cur.id, table: cur.table, title: text("title"), desc: text("desc"), link: text("link"), tint, check: fd.get("check") === "on", body: text("body"), category: text("category"), role: text("role"), files };
      const r = await fetch("/api/admin/" + tab.toLowerCase(), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(j.error || "Could not save.");
      await fetchTab(tab); if (tab === "Reels" || tab === "Instagram") await fetchTab(tab === "Reels" ? "Instagram" : "Reels");
      setNote(""); close();
    } catch (err) { setNote(err instanceof Error ? err.message : "Could not save."); }
    setBusy(false);
  }

  const extra = (
    <>
      {tab === "Blog" && <label style={lab}>Category<input className="in" name="category" defaultValue={cur.category || "Websites"} /></label>}
      {tab === "Blog" && <label style={lab}>Article (Markdown)<textarea className="in" name="body" rows={12} defaultValue={cur.body || ""} placeholder={"First paragraph is the intro.\n\n## A section heading\n\nIts text.\n\n> A closing pull quote"} style={{ fontFamily: "ui-monospace, monospace", fontSize: "14px" }}></textarea></label>}
      {tab === "Team" && <label style={lab}>Role<input className="in" name="role" defaultValue={cur.role || ""} placeholder="e.g. Co-founder & COO" /></label>}
      {tab === "Projects" && !soon && <label style={lab}>Phone screenshot<input className="in" type="file" name="phone" accept="image/png,image/jpeg,image/webp" /><span style={{ fontWeight: "400", fontSize: "12px", color: "#5f5f5f" }}>A plain 390 × 844 screenshot. It is placed inside the phone frame for you.</span></label>}
      {tab === "Reels" && <label style={lab}>Or upload a video (optional)<input className="in" type="file" name="video" accept="video/mp4" /><span style={{ fontWeight: "400", fontSize: "12px", color: "#5f5f5f" }}>Only if you want it to play in your own player. MP4, vertical 9:16</span></label>}
    </>
  );

  return (
    <>
<div ref={root} className="pg-admin" style={{ display: "flex", flexWrap: "wrap", minHeight: "100vh", background: "#f7f7f7" }}>
<aside style={{ flex: "1 1 240px", maxWidth: "270px", background: "#ffffff", borderRight: "1px solid #efefef", padding: "22px 16px", display: "flex", flexDirection: "column", gap: "4px", boxSizing: "border-box" }}>
<Img src="/assets/brand/codifykit-logo-black.svg" alt="Codifykit" style={{ height: "26px", width: "auto", alignSelf: "flex-start", margin: "6px 10px 26px" }} />
{tabs.map((t, $index) => (<Fragment key={$index}>
{t.on && (<><button onClick={t.pick} aria-current="page" style={{ minHeight: "46px", borderRadius: "14px", border: "0", background: "#141414", color: "#ffffff", textAlign: "left", padding: "0 14px", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>{t.label}<span style={{ fontSize: "13px", background: "rgba(255,255,255,0.18)", borderRadius: "999px", padding: "2px 9px" }}>{t.n}</span></button></>)}
{t.off && (<><button onClick={t.pick} style={{ minHeight: "46px", borderRadius: "14px", border: "0", background: "transparent", color: "#5f5f5f", textAlign: "left", padding: "0 14px", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>{t.label}<span style={{ fontSize: "13px" }}>{t.n}</span></button></>)}
</Fragment>))}
<div style={{ marginTop: "auto", padding: "16px", borderRadius: "18px", background: connected ? "#f2f2f2" : "#ffdcc8", fontSize: "13px", lineHeight: "1.5" }}>{connected ? "Signed in as owner. Changes go live on the site when you save." : "The database is not connected yet. You are seeing the content built into the site, and saving is off."}</div>
<A href="/" style={{ fontSize: "14px", fontWeight: "600", padding: "12px 14px" }}>View site ↗</A>
<form method="post" action="/api/admin/logout" style={{ display: "contents" }}><button type="submit" style={{ border: "0", background: "transparent", textAlign: "left", font: "600 14px var(--font-inter), sans-serif", color: "#5f5f5f", padding: "4px 14px 12px", cursor: "pointer" }}>Sign out</button></form>
</aside>
<main style={{ flex: "999 1 560px", minWidth: "0", padding: "clamp(20px,3vw,40px)", boxSizing: "border-box" }}>
<div className="top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", marginBottom: "24px" }}>
<div><h1 style={{ margin: "0", font: "700 42px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>{title}</h1><p style={{ margin: "8px 0 0", color: "#5f5f5f", fontSize: "15px" }}>{sub}</p></div>
<button onClick={add} className="addb" style={{ minHeight: "50px", padding: "0 22px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>+ Add new</button>
</div>
{tab === "Team" && <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", borderRadius: "22px", background: "#f2f2f2", padding: "16px 20px", marginBottom: "14px" }}>
<div><b style={{ display: "block", fontSize: "16px" }}>Founder photos</b><span style={{ fontSize: "14px", color: "#5f5f5f" }}>{photos ? "On. The site shows a photo space for each founder." : "Off. The site shows names, roles and bios only, with no photo space."}</span></div>
<button type="button" role="switch" aria-checked={photos} aria-label="Show founder photos on the site" disabled={!connected} onClick={togglePhotos} style={{ width: "58px", height: "34px", borderRadius: "999px", border: "0", padding: "0", background: photos ? "#141414" : "#cfcfcf", position: "relative", cursor: connected ? "pointer" : "not-allowed", flex: "none" }}><span style={{ position: "absolute", top: "4px", left: photos ? "28px" : "4px", width: "26px", height: "26px", borderRadius: "50%", background: "#ffffff", transition: "left .2s" }}></span></button>
</div>}
<div className="stats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px", marginBottom: "22px" }}>
{stats.map((s, $index) => (<Fragment key={$index}>
<div style={{ borderRadius: "22px", background: s.bg, padding: "18px 20px" }}><b style={{ display: "block", font: "700 36px/1 var(--font-grotesk), sans-serif" }}>{s.v}</b><span style={{ fontSize: "14px" }}>{s.k}</span></div>
</Fragment>))}
</div>
<div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
<input className="in" type="search" value={qy} onChange={(ev) => setQy(ev.target.value)} placeholder="Search" aria-label="Search" style={{ maxWidth: "320px" }} />
{([["All", "All"], ["Live", "Published"], ["Draft", "Drafts"]] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={show === v} onClick={() => setShow(v)} style={{ minHeight: "48px", padding: "0 16px", borderRadius: "14px", border: show === v ? "1.5px solid #141414" : "1.5px solid #e6e6e6", background: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{l}</button>)}
</div>
<div style={{ background: "#ffffff", borderRadius: "24px", border: "1px solid #efefef", overflow: "hidden" }}>
{rows.map((r, $index) => (<Fragment key={$index}>
<div className="row" style={{ display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px", borderBottom: "1px solid #f3f3f3" }}>
<div style={{ width: "58px", height: "58px", borderRadius: "16px", background: r.bg, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", font: "700 22px var(--font-grotesk), sans-serif" }}>{r.ini}</div>
<div style={{ flex: "1", minWidth: "0" }}><b style={{ display: "block", fontSize: "16px" }}>{r.title}</b><span style={{ fontSize: "13px", color: "#5f5f5f" }}>{r.meta}</span></div>
<span style={{ fontSize: "12px", fontWeight: "600", borderRadius: "999px", padding: "5px 11px", background: r.sbg }}>{r.status}</span>
<button onClick={r.edit} style={{ minHeight: "42px", padding: "0 16px", borderRadius: "12px", border: "1.5px solid #e6e6e6", background: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>Edit</button>
</div>
</Fragment>))}
{empty && (<><div style={{ padding: "48px 24px", textAlign: "center" }}><b style={{ display: "block", font: "italic 400 30px var(--font-serif), serif" }}>Nothing here yet.</b><p style={{ margin: "8px auto 18px", maxWidth: "380px", fontSize: "15px", lineHeight: "1.55", color: "#5f5f5f" }}>{qy || show !== "All" ? "Nothing matches that filter." : "Add your first item and it shows on the site."}</p><button onClick={add} style={{ minHeight: "48px", padding: "0 20px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>Add new</button></div></>)}
</div>
</main>
{editing && (<>
<div className="ov" role="dialog" aria-modal="true" aria-label={formTitle} style={{ position: "fixed", inset: "0", background: "rgba(20,20,20,0.25)", backdropFilter: "blur(4px)", zIndex: "80", display: "flex", justifyContent: "flex-end" }}>
<form className="dr" ref={formRef} key={tab + String(cur.id ?? "new")} onSubmit={(ev) => { ev.preventDefault(); save(); }} style={{ width: "min(540px, 100%)", height: "100%", overflow: "auto", background: "#fff", padding: "30px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "16px", borderRadius: "30px 0 0 30px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 style={{ margin: "0", font: "700 30px var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{formTitle}</h2><button type="button" onClick={close} aria-label="Close" style={{ width: "44px", height: "44px", borderRadius: "50%", border: "0", background: "#f2f2f2", fontSize: "20px", cursor: "pointer" }}>×</button></div>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>{form.nameLabel}<input className="in" name="title" defaultValue={cur.title} readOnly={tab === "Contact" && cur.id != null} /></label>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>{form.descLabel}<textarea className="in" name="desc" rows={3} defaultValue={cur.desc}></textarea></label>
{!soon && tab !== "Contact" && <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>{form.linkLabel}<input className="in" name="link" defaultValue={cur.link || ""} placeholder={form.linkPh} onChange={onLink} /></label>}
{hasDetect && (<><span className="det" style={{ marginTop: "-8px", fontSize: "13px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "8px", color: detectColor }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: detectColor }}></span>{detect}</span></>)}
{extra}
{(tab === "Projects" || tab === "Team") && !soon && <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "14px", fontWeight: "600" }}>Card colour
<div style={{ display: "flex", gap: "8px" }}>
{swatches.map((w, $index) => (<Fragment key={$index}>
<button type="button" aria-label={w.name} aria-pressed={w.on} onClick={w.pick} style={{ width: "44px", height: "44px", borderRadius: "50%", border: "2px solid #ffffff", boxShadow: w.on ? "0 0 0 2px #141414" : "0 0 0 1.5px #e6e6e6", background: w.c, cursor: "pointer" }}></button>
</Fragment>))}
</div>
</div>}
{!soon && tab !== "Contact" && <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>{form.mediaLabel}
<label className="drop" style={{ border: "2px dashed #d6d6d6", background: "#fafafa", borderRadius: "20px", minHeight: "140px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", color: "#5f5f5f", fontWeight: "400" }}>
<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"></path></svg>
<input type="file" name="file" accept={form.accept} className="sr" onChange={(ev) => setPicked(ev.target.files?.[0]?.name || "")} /><span>{picked || <>Choose a file or <b style={{ color: "#141414" }}>browse</b></>}</span><span style={{ fontSize: "12px" }}>{form.mediaHint}</span>
</label>
</div>}
<label style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px" }}><input type="checkbox" name="check" defaultChecked={cur.check !== false} style={{ width: "22px", height: "22px", accentColor: "#141414" }} />{form.checkLabel}</label>
{note && <p role="status" style={{ margin: "0", fontSize: "14px", fontWeight: "600", color: busy ? "#5f5f5f" : "#b3261e" }}>{note}</p>}
<div style={{ marginTop: "auto", display: "flex", gap: "10px", justifyContent: "flex-end", paddingTop: "10px" }}>
<button type="button" onClick={close} style={{ minHeight: "50px", padding: "0 20px", borderRadius: "999px", border: "1.5px solid #e6e6e6", background: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>Cancel</button>
<button type="button" onClick={save} disabled={busy || !connected} style={{ minHeight: "50px", padding: "0 24px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>Save and publish</button>
</div>
</form>
</div>
</>)}
</div>
    </>
  );
}
