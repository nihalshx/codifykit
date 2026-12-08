"use client";
// Article. Ported from reference/design/Article.dc.html.
import { Fragment, useRef } from "react";
import Img from "@/components/Img";
import A from "@/components/A";
import { gsap, ScrollTrigger, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import { PASTEL as P, type Post } from "@/lib/content";
import { fmtDate, abs } from "@/lib/site";
import "@/styles/article.css";

const PART_BG = [P.lilac, P.mint, P.peach, P.sky, P.pink, P.butter];
const COVER: Record<string, string> = { Websites: P.lilac, Apps: P.mint, Automation: P.peach, Ads: P.butter, Video: P.sky, Branding: P.pink, Students: P.lilac, "AI Search": P.mint };

export default function ArticleView({ post, more: moreList }: { post: Post; more: Post[] }) {
  const root = useRef<HTMLDivElement>(null);
  const words = post.title.split(" "), date = fmtDate(post.date), coverBg = COVER[post.category] || P.lilac;
  const parts = post.parts.map((s, i) => ({ ...s, n: String(i + 1), bg: PART_BG[i % PART_BG.length] }));
  const more = moreList.map((m) => ({ tag: m.category, title: m.title, href: "/blog/" + m.slug }));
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
    const R = (t: HTMLElement[], v: gsap.TweenVars) => { if (!t.length) return; if (scrolls) gsap.from(t, { ...v, scrollTrigger: { trigger: t[0], start: "top 85%" } }); else gsap.from(t, { ...v, delay: 0.7 }); };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".meta > *"), { y: 16, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 }, 0.1)
      .from(q(".cover"), { clipPath: "inset(0 0 100% 0 round 40px)", duration: 1.4, ease: "expo.inOut" }, 0.4);
    if (scrolls) gsap.to(q(".prog"), { scaleX: 1, ease: "none", scrollTrigger: { trigger: el.querySelector("article"), start: "top 60%", end: "bottom bottom", scrub: true } });
    R(q(".lead"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 });
    q(".sec").forEach((s) => R([s], { x: -40, opacity: 0, duration: 1, ease: "expo.out" }));
    R(q(".quote"), { y: 40, opacity: 0, duration: 1.1, ease: "expo.out" });
    R(q(".rel"), { y: 120, duration: 1.2, ease: "expo.out", stagger: 0.1 });
    if (scrolls) {
      const tis = q(".ti");
      q(".sec").forEach((s, i) => ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: (self) => { if (self.isActive) tis.forEach((t, k) => gsap.to(t, { backgroundColor: k === i ? "#e7e1ff" : "rgba(0,0,0,0)", color: k === i ? "#141414" : "#5f5f5f", x: k === i ? 6 : 0, duration: 0.3 })); } }));
    }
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
<section style={{ padding: "clamp(50px,6vw,90px) clamp(18px,4vw,56px) 40px", maxWidth: "1100px", margin: "0 auto" }}>
<div className="meta" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px" }}><span style={{ background: "#141414", color: "#ffffff", borderRadius: "999px", padding: "7px 14px", fontSize: "14px", fontWeight: "600" }}>{post.category}</span><span style={{ background: "#f2f2f2", borderRadius: "999px", padding: "7px 14px", fontSize: "14px" }}><time dateTime={post.date}>{date}</time></span><span style={{ background: "#f2f2f2", borderRadius: "999px", padding: "7px 14px", fontSize: "14px" }}>{post.read} min read</span></div>
<h1 className="hd" style={{ fontSize: "clamp(46px,6.4vw,100px)", lineHeight: "0.95", fontWeight: "600" }}>{words.map((w, i) => <Fragment key={i}><span className={i === words.length - 1 ? "w it" : "w"} style={{ display: "inline-block" }}>{w}</span>{" "}</Fragment>)}</h1>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) 70px" }}>
<div className="cover" style={{ height: "520px", borderRadius: "32px", background: coverBg, position: "relative", overflow: "hidden", display: "flex", alignItems: "flex-end", padding: "40px", boxSizing: "border-box" }}><span style={{ font: "700 clamp(60px,8vw,128px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.05em" }}>{post.category}</span>{post.cover && <Img src={post.cover} alt={post.title} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% 50%" }} />}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px)", display: "flex", gap: "clamp(30px,5vw,80px)", justifyContent: "center", alignItems: "flex-start" }}>
<nav className="toc" aria-label="On this page" style={{ position: "sticky", top: "40px", flex: "0 0 220px", display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "13px", color: "#8a8a8a", marginBottom: "8px" }}>On this page</span>
{parts.map((s, $index) => (<Fragment key={$index}>
<A href={`#${s.id}`} className="ti" style={{ textDecoration: "none", fontSize: "15px", padding: "8px 12px", borderRadius: "12px", color: "#5f5f5f" }}>{s.h}</A>
</Fragment>))}
</nav>
<article style={{ flex: "0 1 720px", minWidth: "0" }}>
<p className="lead" style={{ margin: "0 0 34px", fontSize: "23px", lineHeight: "1.55", fontWeight: "500" }}>{post.lead}</p>
{parts.map((s, $index) => (<Fragment key={$index}>
<div className="sec" id={s.id} style={{ marginBottom: "40px" }}>
<h2 style={{ fontSize: "34px", lineHeight: "1.1", fontWeight: "700", marginBottom: "14px", display: "flex", gap: "14px", alignItems: "center" }}><span style={{ flex: "none", width: "40px", height: "40px", borderRadius: "12px", background: s.bg, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>{s.n}</span>{s.h}</h2>
<p style={{ margin: "0", fontSize: "18px", lineHeight: "1.75", color: "#2f2f2f" }}>{s.p}</p>
</div>
</Fragment>))}
<blockquote className="quote" style={{ margin: "10px 0 44px", padding: "34px", borderRadius: "24px", background: "#f2f2f2", font: "600 30px/1.25 var(--font-grotesk), sans-serif", letterSpacing: "-0.02em" }}>{post.quote}</blockquote>
<div className="share" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", borderTop: "1px solid #ececec", paddingTop: "24px" }}>
<span style={{ display: "flex", alignItems: "center", gap: "12px" }}><span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#e7e1ff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "700 18px var(--font-grotesk), sans-serif" }}>C</span><span><b style={{ display: "block", fontSize: "15px" }}>Codifykit team</b><span style={{ fontSize: "13px", color: "#5f5f5f" }}>Builders first</span></span></span>
<span style={{ display: "flex", gap: "8px" }}><A href={shareUrl} style={{ textDecoration: "none", minHeight: "44px", padding: "0 16px", borderRadius: "999px", background: "#f2f2f2", display: "inline-flex", alignItems: "center", fontSize: "14px", fontWeight: "600" }}>Share on LinkedIn</A><button className="copy" type="button" style={{ minHeight: "44px", padding: "0 16px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>Copy link</button></span>
</div>
</article>
</section>
<section style={{ padding: "90px clamp(18px,4vw,56px) 0" }}>
<h2 style={{ fontSize: "clamp(36px,4vw,60px)", fontWeight: "700", marginBottom: "30px" }}>Keep reading</h2>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "22px" }}>
{more.map((m, $index) => (<Fragment key={$index}>
<A href={m.href} className="rel" style={{ textDecoration: "none", color: "#141414", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", padding: "28px", borderRadius: "24px", background: "#ffffff", border: "1px solid #e8e8e8", minHeight: "200px", boxSizing: "border-box" }}>
<div><span style={{ fontSize: "13px", fontWeight: "600" }}>{m.tag}</span><h3 style={{ fontSize: "26px", lineHeight: "1.1", fontWeight: "700", marginTop: "10px" }}>{m.title}</h3></div>
<span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "50%", background: "#141414", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>→</span>
</A>
</Fragment>))}
</div>
</section>

</div>
    </>
  );
}
