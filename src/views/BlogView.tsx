"use client";
// Blog index. Ported from reference/design/Blog.dc.html.
import { Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion } from "@/lib/gsap";
import { PASTEL as P, type Post } from "@/lib/content";
import { fmtDate } from "@/lib/site";
import "@/styles/blog.css";

const BG = [P.mint, P.peach, P.butter, P.sky, P.pink, P.lilac];

export default function BlogView({ posts: list }: { posts: Post[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [c, setC] = useState("All");
  const [qy, setQy] = useState("");
  const card = (p: Post) => ({ tag: p.category, date: fmtDate(p.date), read: p.read + " min", title: p.title, summary: p.summary, href: "/blog/" + p.slug, cover: p.cover || "" });
  const feat = card(list[0]);
  const rest = list.slice(1);
  const hit = (p: Post) => !qy.trim() || (p.title + " " + p.summary + " " + p.category).toLowerCase().includes(qy.trim().toLowerCase());
  const cats = ["All", ...Array.from(new Set(rest.map((p) => p.category)))].map((l) => ({ label: l, on: l === c, off: l !== c, pick: () => pick(l) }));
  const posts = rest.map((p, i) => ({ ...card(p), bg: BG[i % BG.length], disp: (c === "All" || p.category === c) && hit(p) ? "flex" : "none" }));
  const none = posts.every((p) => p.disp === "none");

  function pick(l: string) {
    flushSync(() => setC(l));
    if (!reducedMotion()) gsap.fromTo(Array.from(root.current?.querySelectorAll(".pc") || []), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.06 });
  }

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".side > *"), { x: 60, opacity: 0, duration: 1, stagger: 0.1 }, 0.3)
      .from(q(".feat"), { clipPath: "inset(0 50% 0 50% round 40px)", duration: 1.4, ease: "expo.inOut" }, 0.4)
      .from(q(".cats > *"), { y: 20, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.04 }, 1)
      .from(q(".pc"), { y: 140, duration: 1.2, stagger: 0.07 }, 1.1);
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
<section style={{ padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px) 44px", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "30px", flexWrap: "wrap" }}>
<h1 className="hd" style={{ fontSize: "clamp(64px,12vw,210px)", lineHeight: "0.85", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>The</span> <span className="w it" style={{ display: "inline-block" }}>blog</span></h1>
<div className="side" style={{ maxWidth: "440px", display: "flex", flexDirection: "column", gap: "18px" }}>
<p style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#3f3f3f" }}>Plain-spoken notes on websites, apps, ads, content and systems for growing businesses.</p>
<label style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f2f2f2", borderRadius: "999px", padding: "0 18px", minHeight: "52px" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg><input type="search" value={qy} onChange={(e) => setQy(e.target.value)} placeholder="Search articles" aria-label="Search articles" style={{ border: "0", background: "transparent", font: "400 16px var(--font-inter), sans-serif", outline: "none", flex: "1", minHeight: "50px" }} /></label>
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) 60px" }}>
<A href={feat.href} className="feat two" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", borderRadius: "32px", background: "#ffffff", border: "1px solid #e8e8e8", overflow: "hidden", textDecoration: "none", color: "#141414", minHeight: "460px" }}>
<div className="fcov" style={{ position: "relative", overflow: "hidden", background: "#e7e1ff", minHeight: "320px", display: "flex", alignItems: "flex-end", padding: "32px", boxSizing: "border-box" }}><span style={{ font: "700 clamp(48px,5vw,80px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.05em" }}>{feat.tag}</span>{feat.cover && <Img src={feat.cover} alt={feat.title} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%" }} />}
</div>
<div style={{ padding: "clamp(28px,4vw,56px)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "24px" }}>
<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={{ background: "#141414", color: "#ffffff", borderRadius: "999px", padding: "6px 14px", fontSize: "13px", fontWeight: "600" }}>Featured</span><span style={{ border: "1px solid #d0d0d0", borderRadius: "999px", padding: "6px 14px", fontSize: "13px" }}>{feat.tag}</span></div>
<div><h2 style={{ fontSize: "clamp(34px,3.6vw,56px)", lineHeight: "1", fontWeight: "700" }}>{feat.title}</h2><p style={{ margin: "16px 0 0", fontSize: "17px", lineHeight: "1.6", color: "#2f2f2f" }}>{feat.summary}</p></div>
<span style={{ fontSize: "14px", color: "#3f3f3f" }}>{feat.date} · {feat.read} read</span>
</div>
</A>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px)" }}>
<div className="cats" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "30px" }}>
{cats.map((c, $index) => (<Fragment key={$index}>
{c.on && (<><button type="button" onClick={c.pick} aria-pressed="true" style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "1.5px solid #141414", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{c.label}</button></>)}
{c.off && (<><button type="button" onClick={c.pick} aria-pressed="false" style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "1.5px solid #e0e0e0", background: "#fff", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{c.label}</button></>)}
</Fragment>))}
</div>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "36px 22px" }}>
{posts.map((p, $index) => (<Fragment key={$index}>
<A href={p.href} className="pc" style={{ display: p.disp, flexDirection: "column", gap: "14px", textDecoration: "none", color: "#141414" }}>
<div className="cov" style={{ aspectRatio: "4/3", borderRadius: "28px", background: p.bg, position: "relative", overflow: "hidden" }}>
<span style={{ position: "absolute", left: "22px", bottom: "18px", font: "700 40px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>{p.tag}</span>
{p.cover && <Img src={p.cover} alt={p.title} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%" }} />}
</div>
<span style={{ fontSize: "14px", color: "#5f5f5f" }}>{p.date} · {p.read} read</span>
<h3 style={{ fontSize: "25px", lineHeight: "1.15", fontWeight: "600", display: "inline", alignSelf: "flex-start" }}>{p.title}</h3>
</A>
</Fragment>))}
{none && <p style={{ gridColumn: "1 / -1", margin: "0", fontSize: "16px", color: "#5f5f5f" }}>No articles match that search yet.</p>}
</div>
</section>

</div>
    </>
  );
}
