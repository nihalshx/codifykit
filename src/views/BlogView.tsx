"use client";
// Blog index. Ported from reference/design/Blog.dc.html.
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion } from "@/lib/gsap";
import { PASTEL as P, type Post } from "@/lib/content";
import { fmtDate } from "@/lib/site";
import "@/styles/blog.css";

const BG = [P.mint, P.peach, P.butter, P.sky, P.pink, P.lilac];
const COVER_POS = { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%" } as const;

export default function BlogView({ posts: list }: { posts: Post[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [c, setC] = useState("All");
  const [qy, setQy] = useState("");
  const all = list.map((p, i) => ({ slug: p.slug, tag: p.category, date: fmtDate(p.date), read: p.read + " min", title: p.title, summary: p.summary, href: "/blog/" + p.slug, cover: p.cover || "", bg: i === 0 ? P.lilac : BG[(i - 1) % BG.length] }));
  const q = qy.trim().toLowerCase();
  const home = c === "All" && !q;
  const feat = all[0];
  const latest = all.slice(1, 4);
  const vis = home ? all.slice(4) : all.filter((p) => (c === "All" || p.tag === c) && (!q || (p.title + " " + p.summary + " " + p.tag).toLowerCase().includes(q)));
  const none = vis.length === 0;
  const heading = home ? "All articles." : q ? "Search results." : c + ".";
  const count = vis.length + (vis.length === 1 ? " article" : " articles");
  const cats = ["All", ...Array.from(new Set(all.map((p) => p.tag)))].map((l) => ({ label: l, n: l === "All" ? all.length : all.filter((p) => p.tag === l).length, on: l === c, pick: () => pick(l) }));
  const posts = vis.map((p, k) => { const big = k < 2; return { ...p, span: big ? "span 6" : "span 4", ar: big ? "16/10" : "4/3", fs: big ? "clamp(26px,2.5vw,36px)" : "24px" }; });

  function pick(l: string) {
    flushSync(() => setC(l));
    if (!reducedMotion()) gsap.fromTo(Array.from(root.current?.querySelectorAll(".pc") || []), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.05, overwrite: true, clearProps: "transform,opacity" });
  }

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".side"), { x: 60, opacity: 0, duration: 1 }, 0.3)
      .from(q(".barin"), { y: 30, opacity: 0, duration: 0.9 }, 0.45);
    if (q(".feat").length) tl.from(q(".feat"), { clipPath: "inset(0 50% 0 50% round 40px)", duration: 1.4, ease: "expo.inOut" }, 0.5);
    if (q(".lr").length) tl.from(q(".lr"), { x: 50, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.9);
    if (q(".pc").length) tl.from(q(".pc"), { y: 120, opacity: 0, duration: 1.1, stagger: 0.06, clearProps: "transform,opacity" }, 1.1);
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-blog" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px" }}>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px) 40px", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "30px", flexWrap: "wrap" }}>
<h1 className="hd" style={{ fontSize: "clamp(64px,12vw,210px)", lineHeight: "0.85", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>The</span> <span className="w it" style={{ display: "inline-block" }}>blog</span></h1>
<p className="side" style={{ margin: "0", maxWidth: "400px", fontSize: "18px", lineHeight: "1.6", color: "#3f3f3f" }}>Plain-spoken notes on websites, apps, ads, content and systems for growing businesses.</p>
</section>

<section className="bar" style={{ padding: "0 clamp(18px,4vw,56px) 28px" }}>
<div className="barin" style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f4f4f4", borderRadius: "34px", padding: "8px" }}>
<label className="bsl" style={{ flex: "none", width: "300px", display: "flex", alignItems: "center", gap: "10px", background: "#ffffff", borderRadius: "999px", padding: "0 18px", minHeight: "50px", boxSizing: "border-box" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg><input className="bq" type="search" value={qy} onChange={(e) => setQy(e.target.value)} placeholder="Search articles" aria-label="Search articles" style={{ border: "0", background: "transparent", font: "400 16px var(--font-inter), sans-serif", outline: "none", flex: "1", minWidth: "0", minHeight: "48px" }} /></label>
<div className="cats" style={{ display: "flex", gap: "6px", overflowX: "auto", scrollbarWidth: "none", flex: "1", minWidth: "0" }}>
{cats.map((t) => (
<button key={t.label} type="button" onClick={t.pick} aria-pressed={t.on} style={{ flex: "none", minHeight: "50px", padding: "0 18px", borderRadius: "999px", border: "0", background: t.on ? "#141414" : "transparent", color: t.on ? "#fff" : "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer", whiteSpace: "nowrap" }}>{t.label} <span style={{ opacity: t.on ? "0.6" : "0.5" }}>{t.n}</span></button>
))}
</div>
</div>
</section>

{home && feat && (
<section className="top two" style={{ padding: "0 clamp(18px,4vw,56px) clamp(56px,7vw,96px)", display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "22px", alignItems: "stretch" }}>
<A href={feat.href} className="feat" style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "560px", borderRadius: "36px", overflow: "hidden", background: feat.bg, textDecoration: "none", color: "#ffffff", padding: "clamp(20px,2.4vw,34px)", boxSizing: "border-box" }}>
{feat.cover && <Img className="fimg" src={feat.cover} priority alt={feat.title} style={COVER_POS} />}
<span aria-hidden="true" style={{ position: "absolute", inset: "0", background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.72) 100%)" }}></span>
<div style={{ position: "relative", display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={{ background: "#ffffff", color: "#141414", borderRadius: "999px", padding: "7px 14px", fontSize: "13px", fontWeight: "600" }}>Featured</span><span style={{ background: "rgba(255,255,255,0.85)", color: "#141414", borderRadius: "999px", padding: "7px 14px", fontSize: "13px", fontWeight: "600" }}>{feat.tag}</span></div>
<div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "20px" }}><div><span style={{ fontSize: "14px", opacity: "0.9" }}>{feat.date} · {feat.read} read</span><h2 style={{ fontSize: "clamp(30px,3.4vw,52px)", lineHeight: "1", fontWeight: "700", marginTop: "10px", maxWidth: "640px" }}>{feat.title}</h2></div><span className="fgo" aria-hidden="true" style={{ flex: "none", width: "60px", height: "60px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>↗</span></div>
</A>
<div className="lat" style={{ display: "flex", flexDirection: "column" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: "14px", borderBottom: "1.5px solid #141414" }}><h2 style={{ fontSize: "26px", fontWeight: "700" }}>Latest</h2><span style={{ fontSize: "14px", color: "#5f5f5f" }}>Newest first</span></div>
{latest.map((p) => (
<A key={p.slug} href={p.href} className="lr" style={{ flex: "1", display: "flex", alignItems: "center", gap: "18px", padding: "16px 0", borderBottom: "1px solid #e6e6e6", textDecoration: "none", color: "#141414" }}>
<span style={{ flex: "none", width: "132px", aspectRatio: "4/3", borderRadius: "18px", overflow: "hidden", background: p.bg, position: "relative" }}>{p.cover && <Img src={p.cover} alt="" style={COVER_POS} />}</span>
<span style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}><span style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#5f5f5f" }}><span style={{ background: p.bg, color: "#141414", borderRadius: "999px", padding: "4px 10px", fontWeight: "600" }}>{p.tag}</span>{p.date}</span><b className="lt" style={{ font: "600 clamp(18px,1.6vw,23px)/1.15 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{p.title}</b></span>
</A>
))}
</div>
</section>
)}

<section style={{ padding: "0 clamp(18px,4vw,56px)" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "16px", flexWrap: "wrap", marginBottom: "28px" }}><h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700" }}>{heading}</h2><span aria-live="polite" style={{ fontSize: "15px", color: "#5f5f5f" }}>{count}</span></div>
<div className="bg" style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: "40px 22px" }}>
{posts.map((p) => (
<A key={p.slug} href={p.href} className="pc" style={{ gridColumn: p.span, display: "flex", flexDirection: "column", gap: "14px", textDecoration: "none", color: "#141414" }}>
<div className="cov" style={{ aspectRatio: p.ar, borderRadius: "28px", background: p.bg, position: "relative", overflow: "hidden" }}>
{p.cover && <Img className="cimg" src={p.cover} alt="" style={COVER_POS} />}
<span style={{ position: "absolute", left: "14px", top: "14px", background: "#ffffff", borderRadius: "999px", padding: "6px 13px", fontSize: "13px", fontWeight: "600" }}>{p.tag}</span>
<span className="go" aria-hidden="true" style={{ position: "absolute", right: "14px", bottom: "14px", width: "48px", height: "48px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>↗</span>
</div>
<span style={{ fontSize: "14px", color: "#5f5f5f" }}>{p.date} · {p.read} read</span>
<h3 style={{ fontSize: p.fs, lineHeight: "1.12", fontWeight: "600", marginTop: "-4px" }}>{p.title}</h3>
</A>
))}
</div>
{none && <div style={{ borderRadius: "32px", background: "#f4f4f4", padding: "clamp(32px,5vw,70px)", textAlign: "center" }}><b style={{ font: "600 clamp(26px,3vw,40px)/1.1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>No articles match that yet.</b><p style={{ margin: "10px 0 0", fontSize: "16px", color: "#5f5f5f" }}>Try another topic or a shorter search.</p></div>}
</section>

</div>
    </>
  );
}
