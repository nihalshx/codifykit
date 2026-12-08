"use client";
// Reels. Ported from reference/design/Reels.dc.html. The player modal loads the real
// Instagram or YouTube embed only when a card is opened.
import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion } from "@/lib/gsap";
import { PASTEL as P, type Reel } from "@/lib/content";
import { fmtDate } from "@/lib/site";
import "@/styles/reels.css";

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

export default function ReelsView({ reels: list }: { reels: Reel[] }) {
  const root = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [i, setI] = useState(-1);
  const [f, setF] = useState("All");
  const L = list.map((r, k) => ({ src: r.src, link: r.url, title: r.title, cat: r.type, len: /^\d{4}-\d{2}-\d{2}$/.test(r.sub) ? fmtDate(r.sub) : r.sub, img: r.image, alt: r.alt, bg: BG[k % BG.length], icon: r.type === "Poster" ? DIAMOND : PLAY }));
  const cats = ["All", ...Array.from(new Set(L.map((r) => r.cat)))];
  const tabs = cats.map((l) => ({ label: l, on: l === f, off: l !== f, pick: () => filter(l) }));
  const reels = L.map((r, k) => ({ ...r, disp: f === "All" || r.cat === f ? "flex" : "none", open: () => openReel(k) }));
  const open = i >= 0, cur = L[Math.max(0, i)];
  const embed = open && cur ? embedUrl(cur.link) : null;
  const $ = (s: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(s) || []);

  function filter(l: string) {
    if (reducedMotion()) { setF(l); return; }
    gsap.to($(".rl"), { y: 20, opacity: 0, duration: 0.25, stagger: 0.02, onComplete: () => { flushSync(() => setF(l)); gsap.fromTo($(".rl"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.05 }); } });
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
    if (reducedMotion()) return;
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".sub"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 }, 0.4)
      .from(q(".tabs"), { y: 20, opacity: 0, duration: 1, ease: "expo.out" }, 0.5)
      .from(q(".rl"), { y: 120, opacity: 0, duration: 1.4, stagger: 0.05, ease: "expo.out" }, 0.5);
    const offs: (() => void)[] = [];
    q(".rl").forEach((c) => {
      const im = c.querySelector(".rimg"), pb = c.querySelector(".pb");
      const enter = () => { gsap.to(im, { scale: 1.06, duration: 0.9, ease: "expo.out" }); gsap.to(pb, { scale: 1.2, duration: 0.5, ease: "expo.out" }); };
      const leave = () => { gsap.to(im, { scale: 1, duration: 0.9, ease: "expo.out" }); gsap.to(pb, { scale: 1, duration: 0.4 }); };
      c.addEventListener("mouseenter", enter); c.addEventListener("mouseleave", leave);
      offs.push(() => { c.removeEventListener("mouseenter", enter); c.removeEventListener("mouseleave", leave); });
    });
    return () => offs.forEach((x) => x());
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-reels" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px" }}>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<A href="https://www.instagram.com/codifykit/" style={{ textDecoration: "none", boxShadow: "inset 0 0 0 1.5px #141414", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Follow @codifykit ↗</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px) 44px", textAlign: "center" }}>
<h1 className="hd" style={{ fontSize: "clamp(64px,12vw,210px)", lineHeight: "0.85", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>Reels</span> <span className="w" style={{ display: "inline-block" }}>&amp;</span> <span className="w it" style={{ display: "inline-block" }}>videos</span></h1>
<p className="sub" style={{ margin: "26px auto 0", maxWidth: "560px", fontSize: "18px", lineHeight: "1.6", color: "#3f3f3f" }}>Realistic AI videos, organic reels and edits for brands and creators, in English and Malayalam. Straight from @codifykit on Instagram and YouTube.</p>
<div className="tabs" style={{ display: "inline-flex", gap: "6px", marginTop: "30px", background: "#f2f2f2", padding: "6px", borderRadius: "999px", flexWrap: "wrap", justifyContent: "center" }}>
{tabs.map((t, $index) => (<Fragment key={$index}>
{t.on && (<><button type="button" onClick={t.pick} aria-pressed="true" style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
{t.off && (<><button type="button" onClick={t.pick} aria-pressed="false" style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
</Fragment>))}
</div>
</section>
<section className="rg" style={{ padding: "0 clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "22px" }}>
{reels.map((r, $index) => (<Fragment key={$index}>
<button className="rl" type="button" onClick={r.open} aria-haspopup="dialog" aria-label={`${r.cat === "Reel" ? "Play" : "Open"} ${r.title}`} style={{ display: r.disp, position: "relative", aspectRatio: "4/5", borderRadius: "26px", background: r.bg, border: "0", color: "#ffffff", padding: "18px", flexDirection: "column", justifyContent: "space-between", alignItems: "stretch", textAlign: "left", cursor: "pointer", overflow: "hidden", fontFamily: "var(--font-inter), sans-serif" }}>
<Img className="rimg" src={r.img} alt={r.alt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
<span style={{ position: "absolute", inset: "0", background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)" }}></span>
<span style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: "12px", fontWeight: "600", background: "rgba(255,255,255,0.9)", color: "#141414", borderRadius: "999px", padding: "5px 10px" }}>{r.cat}</span><span className="pb" style={{ width: "44px", height: "44px", borderRadius: "50%", background: "rgba(20,20,20,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><path d={r.icon} fill="#fff"></path></svg></span></span>
<span style={{ position: "relative" }}><b style={{ display: "block", fontSize: "16px", lineHeight: "1.3" }}>{r.title}</b><span style={{ fontSize: "13px", opacity: "0.85" }}>{r.len}</span></span>
</button>
</Fragment>))}
</section>
{open && (<>
<div className="mod" ref={modal} role="dialog" aria-modal="true" aria-label="Reel player" style={{ position: "fixed", inset: "0", zIndex: "90", background: "rgba(255,255,255,0.86)", backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "center", gap: "28px", padding: "24px" }}>
<button type="button" onClick={prev} aria-label="Previous reel" style={{ width: "56px", height: "56px", borderRadius: "50%", border: "1.5px solid #141414", background: "#fff", fontSize: "22px", cursor: "pointer" }}>←</button>
<div className="pl" style={{ width: "min(400px, 70vw)", borderRadius: "14px", background: "#ffffff", border: "1px solid #dbdbdb", overflow: "hidden", boxShadow: "0 40px 80px rgba(20,20,20,0.18)", display: "flex", flexDirection: "column" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px" }}><span style={{ width: "34px", height: "34px", borderRadius: "50%", border: "1px solid #dbdbdb", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Img src="/assets/brand/codifykit-icon-black.svg" alt="" style={{ width: "16px", height: "16px" }} /></span><span style={{ flex: "1" }}><b style={{ display: "block", fontSize: "14px" }}>codifykit</b><span style={{ fontSize: "12px", color: "#737373" }}>{cur.src} {cur.cat === "Reel" ? "reel" : "post"}</span></span><A href="https://www.instagram.com/codifykit/" style={{ fontSize: "13px", fontWeight: "600", border: "1px solid #dbdbdb", borderRadius: "8px", padding: "6px 12px", textDecoration: "none" }}>View profile</A></div>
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
