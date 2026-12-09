"use client";
// Article. Ported from reference/design/Article.dc.html.
import { Fragment, useRef } from "react";
import Img from "@/components/Img";
import A from "@/components/A";
import { gsap, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import { PASTEL as P, type Post } from "@/lib/content";
import { fmtDate, abs } from "@/lib/site";
import "@/styles/article.css";

const PART_BG = [P.lilac, P.mint, P.peach, P.sky, P.pink, P.butter];
const MORE_BG = [P.mint, P.peach, P.butter];
const COVER: Record<string, string> = { Websites: P.lilac, Apps: P.mint, Automation: P.peach, Ads: P.butter, Video: P.sky, Branding: P.pink, Students: P.lilac, "AI Search": P.mint };

export default function ArticleView({ post, more: moreList }: { post: Post; more: Post[] }) {
  const root = useRef<HTMLDivElement>(null);
  const words = post.title.split(" "), date = fmtDate(post.date), coverBg = COVER[post.category] || P.lilac;
  const parts = post.parts.map((s, i) => ({ ...s, n: String(i + 1), bg: PART_BG[i % PART_BG.length] }));
  const more = moreList.map((m, i) => ({ tag: m.category, title: m.title, href: "/blog/" + m.slug, bg: MORE_BG[i % MORE_BG.length] }));
  const tocCols = parts.length <= 5 ? Math.max(parts.length, 1) : Math.ceil(parts.length / 2);
  const shareUrl = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(abs("/blog/" + post.slug));

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    const cp = el.querySelector<HTMLButtonElement>(".copy");
    const copy = () => { if (!cp) return; try { navigator.clipboard.writeText(location.href); } catch {} cp.textContent = "Copied"; gsap.fromTo(cp, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "expo.out" }); setTimeout(() => { cp.textContent = "Copy link"; }, 1600); };
    cp?.addEventListener("click", copy);
    const off = () => cp?.removeEventListener("click", copy);
    if (reducedMotion()) return off;
    const scrolls = pageScrolls();
    const R = (t: HTMLElement[], v: gsap.TweenVars, trig?: Element | null) => { if (!t.length) return; if (scrolls) gsap.from(t, { ...v, scrollTrigger: { trigger: trig || t[0], start: "top 85%" } }); else gsap.from(t, { ...v, delay: 0.7 }); };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".meta > *"), { y: 16, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 })
      .from(q(".by"), { y: 20, opacity: 0, duration: 0.9 }, 0.6)
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 }, 0.1)
      .from(q(".cover"), { clipPath: "inset(0 0 100% 0 round 40px)", duration: 1.4, ease: "expo.inOut" }, 0.4);
    if (scrolls) gsap.to(q(".prog"), { scaleX: 1, ease: "none", scrollTrigger: { trigger: el.querySelector("article"), start: "top 60%", end: "bottom bottom", scrub: true } });
    R(q(".lead"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 });
    q(".sec").forEach((s) => R([s], { x: -40, opacity: 0, duration: 1, ease: "expo.out" }));
    R(q(".quote"), { y: 40, opacity: 0, duration: 1.1, ease: "expo.out" });
    R(q(".rel"), { y: 100, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, clearProps: "transform,opacity" });
    R(q(".ti"), { y: 40, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity" }, el.querySelector(".toc"));
    return off;
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-article" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px" }}>
<div style={{ position: "fixed", top: "0", left: "0", right: "0", height: "5px", zIndex: "60", background: "transparent" }}><div className="prog" style={{ height: "100%", width: "100%", background: "#9b8cff", transformOrigin: "0 50%", transform: "scaleX(0)" }}></div></div>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/blog" style={{ textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center", gap: "10px", minHeight: "44px" }}><span style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#f2f2f2", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>←</span>All articles</A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section className="hero two" style={{ padding: "clamp(30px,4vw,60px) clamp(18px,4vw,56px) clamp(40px,5vw,70px)", display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "clamp(22px,3vw,48px)", alignItems: "stretch" }}>
<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "36px", padding: "10px 0" }}>
<div className="meta" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={{ background: "#141414", color: "#ffffff", borderRadius: "999px", padding: "7px 14px", fontSize: "14px", fontWeight: "600" }}>{post.category}</span><span style={{ background: "#ffffff", borderRadius: "999px", padding: "7px 14px", fontSize: "14px" }}>{post.read} min read</span></div>
<h1 className="hd" style={{ fontSize: "clamp(42px,5.2vw,84px)", lineHeight: "0.95", fontWeight: "600" }}>{words.map((w, i) => <Fragment key={i}><span className={i === words.length - 1 ? "w it" : "w"} style={{ display: "inline-block" }}>{w}</span>{" "}</Fragment>)}</h1>
<div className="by" style={{ display: "flex", alignItems: "center", gap: "12px", paddingTop: "22px", borderTop: "1.5px solid #141414" }}><span aria-hidden="true" style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#e7e1ff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "700 18px var(--font-grotesk), sans-serif" }}>C</span><span><b style={{ display: "block", fontSize: "15px" }}>Codifykit team</b><time dateTime={post.date} style={{ fontSize: "13px", color: "#5f5f5f" }}>{date}</time></span></div>
</div>
<div className="cover" style={{ minHeight: "520px", borderRadius: "36px", background: coverBg, position: "relative", overflow: "hidden", display: "flex", alignItems: "flex-end", padding: "40px", boxSizing: "border-box" }}>{!post.cover && <span style={{ font: "700 clamp(48px,6vw,96px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.05em" }}>{post.category}</span>}{post.cover && <Img src={post.cover} priority alt={post.title} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%" }} />}</div>
</section>

{parts.length > 0 && (
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(50px,6vw,80px)" }}>
<nav className="toc" aria-label="In this article" style={{ background: "#f4f4f4", borderRadius: "32px", padding: "20px" }}>
<span style={{ display: "block", fontSize: "14px", color: "#5f5f5f", margin: "2px 6px 14px" }}>In this article</span>
<div className="tocr" style={{ display: "grid", gridTemplateColumns: `repeat(${tocCols}, minmax(0, 1fr))`, gap: "8px" }}>
{parts.map((s) => (
<A key={s.id} href={`#${s.id}`} className="ti" style={{ textDecoration: "none", color: "#141414", background: s.bg, borderRadius: "22px", padding: "16px", minHeight: "130px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px" }}><span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 14px var(--font-grotesk), sans-serif" }}>{s.n}</span><b style={{ font: "600 18px/1.15 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{s.h}</b></A>
))}
</div>
</nav>
</section>
)}

<section style={{ padding: "0 clamp(18px,4vw,56px)" }}>
<article style={{ maxWidth: "860px", margin: "0 auto" }}>
<p className="lead" style={{ margin: "0 0 clamp(40px,5vw,64px)", font: "500 clamp(24px,2.6vw,36px)/1.3 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{post.lead}</p>
{parts.map((s) => (
<div key={s.id} className="sec" id={s.id} style={{ display: "grid", gridTemplateColumns: "96px minmax(0, 1fr)", gap: "8px", padding: "30px 0", borderTop: "1px solid #e2e2e2" }}>
<span aria-hidden="true" style={{ width: "64px", height: "64px", borderRadius: "50%", background: s.bg, display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 24px var(--font-grotesk), sans-serif" }}>{s.n}</span>
<div><h2 style={{ fontSize: "clamp(28px,2.8vw,40px)", lineHeight: "1.05", fontWeight: "700", marginBottom: "14px" }}>{s.h}</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "1.7", color: "#2f2f2f" }}>{s.p}</p></div>
</div>
))}
</article>
{post.quote && <blockquote className="quote" style={{ margin: "clamp(30px,4vw,56px) 0 0", padding: "clamp(30px,5vw,72px)", borderRadius: "36px", background: "#141414", color: "#ffffff" }}><span style={{ display: "block", fontSize: "14px", color: "#c9c9c9", marginBottom: "18px" }}>The short version</span><span className="it" style={{ display: "block", fontSize: "clamp(34px,4.6vw,72px)", lineHeight: "1.05", maxWidth: "1000px" }}>{post.quote}</span></blockquote>}
<div className="share" style={{ maxWidth: "860px", margin: "28px auto 0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
<span style={{ fontSize: "15px", color: "#5f5f5f" }}>Found this useful? Pass it on.</span>
<span style={{ display: "flex", gap: "8px" }}><A href={shareUrl} style={{ textDecoration: "none", minHeight: "48px", padding: "0 20px", borderRadius: "999px", background: "#f2f2f2", display: "inline-flex", alignItems: "center", fontSize: "14px", fontWeight: "600" }}>Share on LinkedIn</A><button className="copy" type="button" style={{ minHeight: "48px", padding: "0 20px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>Copy link</button></span>
</div>
</section>

<section style={{ padding: "clamp(70px,8vw,120px) clamp(18px,4vw,56px) 0" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "16px", flexWrap: "wrap", marginBottom: "28px" }}><h2 style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700" }}>Keep reading.</h2><A href="/blog" style={{ textDecoration: "none", boxShadow: "inset 0 0 0 1.5px #141414", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>All articles →</A></div>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
{more.map((m) => (
<A key={m.href} href={m.href} className="rel" style={{ textDecoration: "none", color: "#141414", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "40px", padding: "24px", borderRadius: "32px", background: m.bg, minHeight: "280px", boxSizing: "border-box" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ background: "#ffffff", borderRadius: "999px", padding: "6px 13px", fontSize: "13px", fontWeight: "600" }}>{m.tag}</span><span className="rgo" aria-hidden="true" style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#141414", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>↗</span></div>
<h3 style={{ fontSize: "clamp(24px,2.2vw,32px)", lineHeight: "1.08", fontWeight: "700" }}>{m.title}</h3>
</A>
))}
</div>
</section>

</div>
    </>
  );
}
