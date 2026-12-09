"use client";
// Work. Ported from reference/design/Work.dc.html: projects, reels and posters in one grid
// (filter tabs fade the cards out and in). The player modal loads the real Instagram or
// YouTube embed only when a reel or poster is opened.
import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageZoom } from "@/lib/gsap";
import { PASTEL as P, TINTS, type ComingSoon, type Project, type Reel } from "@/lib/content";
import { fmtDate } from "@/lib/site";
import "@/styles/work.css";

type Item = { title: string; kind: string; tag: string; url?: string; host?: string; text: string; bg: string; d?: string; m?: string; soon?: boolean; app?: boolean };
const BG = [P.lilac, P.peach, P.sky, P.mint, P.lilac, P.butter, P.peach, P.sky];
const PLAY = "M3 1.5v11L12 7z", DIAMOND = "M7 1.5l5.5 5.5-5.5 5.5-5.5-5.5z";

/** Official embed URL for a pasted public link. */
export function embedUrl(url: string): string | null {
  const ig = /instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([\w-]+)/.exec(url);
  if (ig) return `https://www.instagram.com/${ig[1] === "reels" ? "reel" : ig[1]}/${ig[2]}/embed/`;
  const yt = /(?:youtube\.com\/shorts\/|youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{6,})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  return null;
}

export default function WorkView({ projects, comingSoon, reels: list }: { projects: Project[]; comingSoon: ComingSoon[]; reels: Reel[] }) {
  const root = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [f, setF] = useState("All");
  const [i, setI] = useState(-1);
  const all: Item[] = [
    ...projects.map((p) => ({
      title: p.title, kind: p.kind, tag: p.tag, url: p.caseStudy ? "/work/" + p.slug : p.url,
      host: p.caseStudy ? "Case study →" : p.kind === "App" ? "Install page ↗" : "Live site ↗",
      text: p.workText, bg: TINTS[p.tint][0], d: p.desktop, m: p.phone,
    })),
    ...comingSoon.map((c) => ({ title: c.title, kind: "Coming soon", tag: "Coming soon", text: "Our next product. More soon.", bg: "#f4f4f4", soon: true })),
  ];
  // Reels and posters. Anything that is not a poster (reel, short, video) sits under the Reels tab.
  const L = list.map((r, k) => ({ src: r.src, link: r.url, title: r.title, cat: r.type, kind: r.type === "Poster" ? "Poster" : "Reel", len: /^\d{4}-\d{2}-\d{2}$/.test(r.sub) ? fmtDate(r.sub) : r.sub, img: r.image, alt: r.alt, bg: BG[k % BG.length], icon: r.type === "Poster" ? DIAMOND : PLAY }));
  const count = (l: string) => all.filter((p) => p.kind === l).length + L.filter((r) => r.kind === l).length;
  const kinds = Array.from(new Set(["Website", "App", ...projects.map((p) => p.kind), "Reel", "Poster", "Coming soon"])).filter((l) => count(l) > 0);
  const vis = all.filter((p) => f === "All" || p.kind === f);
  const tabs = ["All", ...kinds].map((l) => ({ label: l === "All" || l === "Coming soon" ? l : l + "s", n: String(l === "All" ? all.length + L.length : count(l)), on: l === f, off: l !== f, pick: () => pick(l) }));
  // The first visible project is full width; so is the last one when it would otherwise sit alone.
  const pv = vis.filter((p) => !p.soon);
  const card = (p: Item) => {
    const k = pv.indexOf(p), show = vis.indexOf(p) >= 0, big = k === 0 || (k === pv.length - 1 && pv.length % 2 === 0 && pv.length > 2);
    return {
      ...p, site: !p.app && !p.soon, app: !!p.app, soon: !!p.soon, disp: show ? "flex" : "none", n: String(all.indexOf(p) + 1).padStart(2, "0"),
      span: big ? "1 / -1" : "span 6", h: big ? "580px" : "440px", fs: big ? "clamp(34px,3.6vw,56px)" : "clamp(26px,2.4vw,36px)",
      dl: big ? "12%" : "6%", pr: big ? "13%" : "6%",
    };
  };
  const cards = all.filter((p) => !p.soon).map(card), soon = all.filter((p) => p.soon).map(card);
  const reels = L.map((r, k) => ({ ...r, disp: f === "All" || r.kind === f ? "flex" : "none", open: () => openReel(k) }));
  const open = i >= 0, cur = L[Math.max(0, i)];
  const embed = open && cur ? embedUrl(cur.link) : null;
  const $ = (s: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(s) || []);

  // Switching a filter: the current cards fade out, the layout changes while nothing is visible,
  // then the matching cards rise in. Clicking again mid-way simply restarts from a clean state.
  function pick(l: string) {
    if (l === f) return;
    const els = () => $(".wk, .rl, .gh");
    const wk = els();
    if (reducedMotion() || !wk.length) { setF(l); return; }
    gsap.killTweensOf(wk);
    gsap.to(wk, {
      opacity: 0, y: 12, duration: 0.2, ease: "power2.in", overwrite: true,
      onComplete: () => {
        flushSync(() => setF(l));
        const now = els().filter((c) => c.style.display !== "none");
        gsap.set(els(), { clearProps: "transform,opacity" });
        gsap.fromTo(now, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.05, overwrite: true, clearProps: "transform,opacity" });
      },
    });
  }

  function openReel(k: number) {
    const was = i >= 0;
    if (!was) opener.current = document.activeElement as HTMLElement;
    flushSync(() => setI(k));
    if (reducedMotion()) return;
    if (!was) gsap.from($(".mod"), { opacity: 0, duration: 0.3 });
    gsap.fromTo($(".pl"), { scale: was ? 0.92 : 0.5, y: was ? 0 : 120 }, { scale: 1, y: 0, opacity: 1, duration: 0.8, ease: "expo.out" });
    gsap.fromTo($(".prog"), { width: "0%" }, { width: "100%", duration: 8, ease: "none" });
  }
  const prev = () => openReel((i - 1 + L.length) % L.length), next = () => openReel((i + 1) % L.length);
  const done = () => { setI(-1); opener.current?.focus(); };
  const close = () => { if (reducedMotion()) done(); else gsap.to($(".pl"), { scale: 0.7, y: 80, opacity: 0, duration: 0.3, onComplete: done }); };

  // Modal: Esc closes, arrows move, Tab stays inside.
  const keys = useRef({ prev, next, close });
  useEffect(() => { keys.current = { prev, next, close }; });
  useEffect(() => {
    if (!open) return;
    const m = modal.current!;
    m.querySelector<HTMLElement>("[data-close]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
      else if (e.key === "ArrowLeft") keys.current.prev();
      else if (e.key === "ArrowRight") keys.current.next();
      else if (e.key === "Tab") {
        const els = Array.from(m.querySelectorAll<HTMLElement>("button, a[href]"));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = o; };
  }, [open]);

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (!reducedMotion()) gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".sub"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 }, 0.4)
      .from(q(".tabs"), { scaleX: 0.2, opacity: 0, transformOrigin: "100% 50%", duration: 1, ease: "expo.out" }, 0.5)
      .from(q(".wk"), { y: 140, duration: 1.3, stagger: 0.08 }, 0.5);
    const offs: (() => void)[] = [];
    if (!reducedMotion()) q(".rl").forEach((c) => {
      const im = c.querySelector(".rimg"), pb = c.querySelector(".pb");
      const enter = () => { gsap.to(im, { scale: 1.06, duration: 0.9, ease: "expo.out" }); gsap.to(pb, { scale: 1.2, duration: 0.5, ease: "expo.out" }); };
      const leave = () => { gsap.to(im, { scale: 1, duration: 0.9, ease: "expo.out" }); gsap.to(pb, { scale: 1, duration: 0.4 }); };
      c.addEventListener("mouseenter", enter); c.addEventListener("mouseleave", leave);
      offs.push(() => { c.removeEventListener("mouseenter", enter); c.removeEventListener("mouseleave", leave); });
    });
    const b = el.querySelector(".badge"), grid = el.querySelector(".grid");
    if (!b || !grid) return () => offs.forEach((x) => x());
    const bx = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), by = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
    const mv = (e: PointerEvent) => { const z = pageZoom(); bx(e.clientX / z); by(e.clientY / z); };
    const over = (e: Event) => { const card = (e.target as Element).closest(".wk[href]"); if (card) b.innerHTML = card.getAttribute("href")!.startsWith("/") ? "View<br>case study" : "Visit<br>live site"; gsap.to(b, { scale: card ? 1 : 0, duration: 0.4, ease: card ? "expo.out" : "power2.in", overwrite: "auto" }); };
    const leave = () => gsap.to(b, { scale: 0, duration: 0.3 });
    window.addEventListener("pointermove", mv); grid.addEventListener("mouseover", over); grid.addEventListener("mouseleave", leave);
    return () => { offs.forEach((x) => x()); window.removeEventListener("pointermove", mv); grid.removeEventListener("mouseover", over); grid.removeEventListener("mouseleave", leave); };
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-work" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px" }}>
<div className="badge" style={{ position: "fixed", left: "0", top: "0", width: "110px", height: "110px", margin: "-55px 0 0 -55px", borderRadius: "50%", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", font: "600 14px/1.2 var(--font-inter), sans-serif", pointerEvents: "none", zIndex: "50", transform: "scale(0)" }}>View<br />case study</div>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(50px,6vw,90px) clamp(18px,4vw,56px) 36px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "24px", flexWrap: "wrap" }}>
<h1 className="hd" style={{ fontSize: "clamp(56px,9vw,150px)", lineHeight: "0.88", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>Selected</span> <span className="w it" style={{ display: "inline-block" }}>work</span></h1>
<p className="sub" style={{ margin: "0 0 10px", maxWidth: "360px", fontSize: "17px", lineHeight: "1.6", color: "#3f3f3f" }}>Websites, apps, reels and posters we have made. Tap a project to open it, or a reel to play it.</p>
</div>
<div className="tabs" role="tablist" aria-label="Filter work" style={{ display: "flex", gap: "4px 30px", flexWrap: "wrap", marginTop: "44px", borderBottom: "1px solid #e0e0e0" }}>
{tabs.map((t) => (
<button key={t.label} type="button" role="tab" aria-selected={t.on} onClick={t.pick} className={t.on ? undefined : "tbo"} style={{ minHeight: "48px", padding: "0 0 12px", marginBottom: "-1px", border: "0", borderBottom: t.on ? "2px solid #141414" : "2px solid transparent", background: "transparent", color: t.on ? "#141414" : "#5f5f5f", font: "600 16px var(--font-inter), sans-serif", cursor: "pointer", whiteSpace: "nowrap" }}>{t.label} <sup style={{ fontSize: "11px", fontWeight: "500", color: "#5f5f5f" }}>{t.n}</sup></button>
))}
</div>
</section>
<section className="grid" style={{ padding: "0 clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: "36px 22px", alignItems: "start" }}>
{[cards, soon].map((group, g) => (<Fragment key={g}>
{group.map((p) => (<Fragment key={p.title}>
{!p.soon && (
<A href={p.url} className="wk" data-k={p.kind} style={{ gridColumn: p.span, display: p.disp, flexDirection: "column", gap: "18px", textDecoration: "none", color: "#141414" }}>
<div className="stg" style={{ height: p.h, borderRadius: "28px", background: "#f4f4f4", overflow: "hidden", position: "relative" }}>
{p.site && (<><Img className="art artd" src={p.d} alt={`${p.title} website, home screen`} style={{ position: "absolute", left: p.dl, top: "56px", height: "calc(100% - 100px)", width: "auto", borderRadius: "12px", boxShadow: "0 24px 50px rgba(20,20,20,0.14)" }} /><Img className="art2" src={p.m} alt={`${p.title} on a phone`} style={{ position: "absolute", right: p.pr, top: "96px", height: "62%", width: "auto", filter: "drop-shadow(0 22px 30px rgba(20,20,20,0.22))" }} /></>)}
{p.app && (<Img className="art" src={p.m} alt={`${p.title} app screens`} style={{ position: "absolute", left: "0", right: "0", margin: "0 auto", bottom: "0", height: "88%", width: "auto" }} />)}
</div>
<div className="wkm" style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr) auto", gap: "6px 16px", alignItems: "baseline", padding: "0 4px" }}>
<span style={{ font: "500 13px var(--font-inter), sans-serif", color: "#5f5f5f" }}>{p.n}</span>
<h2 style={{ fontSize: p.fs, lineHeight: "1.02", fontWeight: "600" }}>{p.title}</h2>
<span className="wkt" style={{ fontSize: "13px", color: "#5f5f5f", whiteSpace: "nowrap" }}>{p.tag}</span>
<p style={{ gridColumn: "2 / 3", margin: "0", maxWidth: "560px", fontSize: "15px", lineHeight: "1.55", color: "#5f5f5f" }}>{p.text}</p>
<span className="wkl" style={{ fontSize: "14px", fontWeight: "600", whiteSpace: "nowrap", alignSelf: "end" }}>{p.host}</span>
</div>
</A>
)}
{p.soon && (
<div className="wk sn" data-k={p.kind} style={{ gridColumn: "1 / -1", display: p.disp, alignItems: "center", justifyContent: "space-between", gap: "12px 24px", flexWrap: "wrap", padding: "26px 4px", borderTop: "1px solid #e0e0e0" }}>
<h2 style={{ fontSize: "clamp(30px,3.4vw,52px)", lineHeight: "1", fontWeight: "600" }}>{p.title}</h2>
<span style={{ font: "italic 400 22px var(--font-serif), serif", color: "#3f3f3f", flex: "1", minWidth: "200px" }}>{p.text}</span>
<span style={{ background: "#141414", color: "#ffffff", borderRadius: "999px", padding: "8px 16px", fontSize: "13px", fontWeight: "600" }}>Coming soon</span>
</div>
)}
</Fragment>))}
{g === 0 && L.length > 0 && (<>
<div className="gh" style={{ gridColumn: "1 / -1", display: f === "All" ? "flex" : "none", justifyContent: "space-between", alignItems: "end", gap: "20px", flexWrap: "wrap", paddingTop: "clamp(28px,4vw,56px)", borderTop: "1px solid #e6e6e6", marginTop: "12px" }}><div><h2 style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "600" }}>Reels &amp; <span className="it">posters</span></h2><p style={{ margin: "14px 0 0", maxWidth: "520px", fontSize: "16px", lineHeight: "1.6", color: "#5f5f5f" }}>Realistic AI videos, organic reels and edits, in English and Malayalam. Straight from @codifykit on Instagram.</p></div><A href="https://www.instagram.com/codifykit/" style={{ textDecoration: "none", boxShadow: "inset 0 0 0 1.5px #141414", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Follow @codifykit ↗</A></div>
{reels.map((r, $index) => (<Fragment key={$index}>
<button className="rl" type="button" onClick={r.open} aria-haspopup="dialog" aria-label={`${r.kind === "Reel" ? "Play" : "Open"} ${r.title}`} style={{ gridColumn: "span 3", display: r.disp, position: "relative", aspectRatio: "4/5", borderRadius: "26px", background: r.bg, border: "0", color: "#ffffff", padding: "18px", flexDirection: "column", justifyContent: "space-between", alignItems: "stretch", textAlign: "left", cursor: "pointer", overflow: "hidden", fontFamily: "var(--font-inter), sans-serif" }}>
<Img className="rimg" src={r.img} alt={r.alt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
<span style={{ position: "absolute", inset: "0", background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)" }}></span>
<span style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: "12px", fontWeight: "600", background: "rgba(255,255,255,0.9)", color: "#141414", borderRadius: "999px", padding: "5px 10px" }}>{r.cat}</span><span className="pb" style={{ width: "44px", height: "44px", borderRadius: "50%", background: "rgba(20,20,20,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d={r.icon} fill="#fff"></path></svg></span></span>
<span style={{ position: "relative" }}><b style={{ display: "block", fontSize: "16px", lineHeight: "1.3" }}>{r.title}</b><span style={{ fontSize: "13px", opacity: "0.85" }}>{r.len}</span></span>
</button>
</Fragment>))}
</>)}
</Fragment>))}
</section>
{open && (<>
<div className="mod" ref={modal} role="dialog" aria-modal="true" aria-label="Reel player" style={{ position: "fixed", inset: "0", zIndex: "90", background: "rgba(255,255,255,0.86)", backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "center", gap: "28px", padding: "24px" }}>
<button type="button" onClick={prev} aria-label="Previous reel" style={{ width: "56px", height: "56px", borderRadius: "50%", border: "1.5px solid #141414", background: "#fff", fontSize: "22px", cursor: "pointer" }}>←</button>
<div className="pl" style={{ width: "min(400px, 70vw)", borderRadius: "14px", background: "#ffffff", border: "1px solid #dbdbdb", overflow: "hidden", boxShadow: "0 40px 80px rgba(20,20,20,0.18)", display: "flex", flexDirection: "column" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px" }}><span style={{ width: "34px", height: "34px", borderRadius: "50%", border: "1px solid #dbdbdb", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Img src="/assets/brand/codifykit-icon-black.svg" alt="" style={{ width: "16px", height: "16px" }} /></span><span style={{ flex: "1" }}><b style={{ display: "block", fontSize: "14px" }}>codifykit</b><span style={{ fontSize: "12px", color: "#737373" }}>{cur.src} {cur.kind === "Reel" ? "reel" : "post"}</span></span><A href="https://www.instagram.com/codifykit/" style={{ fontSize: "13px", fontWeight: "600", border: "1px solid #dbdbdb", borderRadius: "8px", padding: "6px 12px", textDecoration: "none" }}>View profile</A></div>
<div style={{ aspectRatio: embed ? "400/700" : "4/5", maxHeight: "calc(62vh / var(--z, 1))", background: cur.bg, position: "relative", overflow: "hidden" }}>
<Img src={cur.img} alt={cur.alt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />
{embed && <iframe key={embed} src={embed} title={cur.title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" allowFullScreen style={{ position: "absolute", inset: "0", width: "100%", height: "100%", border: "0", background: "#ffffff" }} />}
<span style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "4px", background: "rgba(255,255,255,0.35)" }}><span className="prog" style={{ display: "block", height: "100%", width: "0", background: "#ffffff" }}></span></span>
</div>
<div style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: "6px" }}><b style={{ fontSize: "15px" }}>{cur.title}</b><span style={{ fontSize: "13px", color: "#737373" }}>{cur.len}</span><A href={cur.link} style={{ fontSize: "14px", fontWeight: "600", color: "#0a66c2", textDecoration: "none" }}>Watch on {cur.src} ↗</A></div>
</div>
<button type="button" onClick={next} aria-label="Next reel" style={{ width: "56px", height: "56px", borderRadius: "50%", border: "0", background: "#141414", color: "#fff", fontSize: "22px", cursor: "pointer" }}>→</button>
<button type="button" onClick={close} data-close aria-label="Close player" style={{ position: "absolute", top: "24px", right: "24px", width: "52px", height: "52px", borderRadius: "50%", border: "0", background: "#141414", color: "#fff", fontSize: "24px", cursor: "pointer" }}>×</button>
</div>
</>)}

</div>
    </>
  );
}
