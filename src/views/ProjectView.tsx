"use client";
// Case study. Ported from reference/design/Project.dc.html.
import { Fragment, useRef } from "react";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import { TINTS, type Project } from "@/lib/content";
import "@/styles/project.css";

const STORY_BG = ["#ffdcc8", "#e7e1ff", "#c9f2dc"], SCREEN_BG = ["#d6ebff", "#ffd6e3", "#c9f2dc"];
const SCREEN_ALT: Record<string, string> = { treatments: "Treatments list on a phone", branches: "Branch finder on a phone", orthodontics: "Orthodontics treatment page on a phone" };

export default function ProjectView({ project: p, next }: { project: Project; next: { title: string; href: string } }) {
  const root = useRef<HTMLDivElement>(null);
  const cs = p.caseStudy!;
  const chips = cs.chips, lead = cs.lead, words = p.title.split(" "), stageBg = TINTS[p.tint][0];
  const meta = cs.meta.map(([k, v]) => ({ k, v }));
  const story = cs.story.map(([h, text], i) => ({ h, p: text, bg: STORY_BG[i % 3] }));
  const screens = p.gallery.map((img, i) => ({ img, alt: Object.entries(SCREEN_ALT).find(([k]) => img.includes(k))?.[1] || `${p.title} screen ${i + 1} on a phone`, bg: SCREEN_BG[i % 3] }));
  const results = cs.facts.map(([v, k]) => ({ v, k }));

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    const scrolls = pageScrolls();
    const R = (t: HTMLElement[], v: gsap.TweenVars, trig?: Element) => { if (!t.length) return; if (scrolls) gsap.from(t, { ...v, scrollTrigger: { trigger: trig || t[0], start: "top 85%" } }); else gsap.from(t, { ...v, delay: 0.6 }); };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".chips > *"), { y: 16, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 })
      .from(q("h1 .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 }, 0.1)
      .from(q(".lead"), { clipPath: "inset(0 0 100% 0)", y: 24, duration: 1 }, 0.5)
      .from(q(".meta > *"), { y: 30, opacity: 0, duration: 0.8, stagger: 0.07 }, 0.6)
      .from(q(".stage"), { clipPath: "inset(30% 20% 0% 20% round 40px)", duration: 1.6, ease: "expo.inOut" }, 0.5)
      .from(q(".dv"), { y: 400, duration: 1.5, stagger: 0.15 }, 1.1);
    const st = el.querySelector<HTMLElement>(".stage");
    if (scrolls) gsap.to(q(".d1"), { yPercent: -12, ease: "none", scrollTrigger: { trigger: st, start: "top bottom", end: "bottom top", scrub: true } });
    R(q(".ttl"), { clipPath: "inset(0 0 100% 0)", yPercent: 40, duration: 1.1 });
    R(q(".blk"), { x: 80, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.12 });
    R(q(".scr"), { y: 200, duration: 1.3, ease: "expo.out", stagger: 0.1 });
    R(q(".res"), { scaleX: 0.6, borderRadius: "300px", duration: 1.2, ease: "expo.out" });
    R(q(".next"), { y: 120, duration: 1.2, ease: "expo.out" });
    const nx = el.querySelector(".next"), ar = el.querySelector(".arr");
    const enter = () => gsap.to(ar, { rotate: -45, scale: 1.15, duration: 0.5, ease: "expo.out" }), leave = () => gsap.to(ar, { scale: 1, duration: 0.5 });
    const move = (e: MouseEvent) => { const r = st!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5; gsap.to(q(".d1"), { x: x * -40, duration: 0.8 }); gsap.to(q(".d2"), { x: x * 30, duration: 0.8 }); };
    nx?.addEventListener("mouseenter", enter); nx?.addEventListener("mouseleave", leave); st?.addEventListener("mousemove", move);
    return () => { nx?.removeEventListener("mouseenter", enter); nx?.removeEventListener("mouseleave", leave); st?.removeEventListener("mousemove", move); };
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-project" style={{ position: "relative", isolation: "isolate", overflowX: "clip" }}>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/work" style={{ textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center", gap: "10px", minHeight: "44px" }}><span style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#f2f2f2", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>←</span>All work</A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(50px,6vw,90px) clamp(18px,4vw,56px) 40px" }}>
<div className="chips" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px" }}>{chips.map((c, i) => i < chips.length - 1 || chips.length < 4 ? <span key={c} style={{ border: "1px solid #d9d9d9", borderRadius: "999px", padding: "7px 14px", fontSize: "14px", fontWeight: "600" }}>{c}</span> : <span key={c} style={{ background: "#f2f2f2", borderRadius: "999px", padding: "7px 14px", fontSize: "14px" }}>{c}</span>)}</div>
<h1 style={{ fontSize: "clamp(70px,13vw,230px)", lineHeight: "0.84", fontWeight: "600" }}>{words.map((w, i) => <Fragment key={i}><span className={i === words.length - 1 && words.length > 1 ? "w it" : "w"} style={{ display: "inline-block" }}>{w}</span>{" "}</Fragment>)}</h1>
<p className="lead" style={{ margin: "28px 0 0", maxWidth: "720px", fontSize: "clamp(19px,1.8vw,24px)", lineHeight: "1.5", color: "#2f2f2f" }}>{lead}</p>
</section>
<section className="two meta" style={{ padding: "0 clamp(18px,4vw,56px) 50px", display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "0", borderTop: "1px solid #ececec" }}>
{meta.map((m, $index) => (<Fragment key={$index}>
<div style={{ padding: "22px 20px 0 0" }}><span style={{ fontSize: "13px", color: "#8a8a8a" }}>{m.k}</span><b style={{ display: "block", marginTop: "6px", fontSize: "17px", fontWeight: "600" }}>{m.v}</b></div>
</Fragment>))}
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px)" }}>
<div className="stage" style={{ height: "680px", borderRadius: "40px", background: stageBg, position: "relative", overflow: "hidden" }}>
<Img className="dv d1" src={p.desktop} alt={p.title + " home page on desktop"} priority style={{ position: "absolute", left: "6%", top: "70px", width: "70%", height: "auto", borderRadius: "16px", boxShadow: "0 30px 60px rgba(20,20,20,0.16)" }} />
<Img className="dv d2" src={p.phone} alt={p.title + " home page on a phone"} priority style={{ position: "absolute", right: "6%", top: "50px", width: "290px", height: "auto", filter: "drop-shadow(0 30px 40px rgba(20,20,20,0.24))" }} />
</div>
</section>
<section className="two" style={{ padding: "clamp(80px,9vw,130px) clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "minmax(0,0.8fr) minmax(0,1.2fr)", gap: "clamp(30px,6vw,100px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,4.6vw,72px)", lineHeight: "0.95", fontWeight: "700" }}>The brief</h2>
<div style={{ display: "flex", flexDirection: "column", gap: "34px" }}>
{story.map((s, $index) => (<Fragment key={$index}>
<div className="blk" style={{ borderTop: "1.5px solid #141414", paddingTop: "18px" }}>
<h3 style={{ fontSize: "26px", fontWeight: "700", display: "flex", alignItems: "center", gap: "12px" }}><span style={{ width: "14px", height: "14px", borderRadius: "50%", background: s.bg }}></span>{s.h}</h3>
<p style={{ margin: "10px 0 0", fontSize: "18px", lineHeight: "1.65", color: "#3f3f3f" }}>{s.p}</p>
</div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "22px" }}>
{screens.map((s, $index) => (<Fragment key={$index}>
<div className="scr" style={{ height: "560px", borderRadius: "34px", background: s.bg, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>
<Img src={s.img} alt={s.alt} style={{ width: "74%", height: "auto", display: "block", alignSelf: "flex-start", marginTop: "44px", filter: "drop-shadow(0 24px 30px rgba(20,20,20,0.2))" }} />
</div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<div className="res" style={{ borderRadius: "32px", background: "#f2f2f2", padding: "clamp(36px,5vw,72px)", display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "24px" }}>
{results.map((r, $index) => (<Fragment key={$index}>
<div><b style={{ display: "block", font: "700 clamp(40px,4.4vw,68px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>{r.v}</b><span style={{ display: "block", marginTop: "10px", fontSize: "16px", color: "#3f3f3f" }}>{r.k}</span></div>
</Fragment>))}
</div>
<p style={{ margin: "14px 0 0", fontSize: "14px", color: "#5f5f5f" }}>What went into the build. <A href={p.url} style={{ color: "#141414", fontWeight: "600" }}>Visit the live site ↗</A></p>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) 170px" }}>
<A href={next.href} className="next" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "24px", flexWrap: "wrap", borderRadius: "32px", background: "#f2f2f2", padding: "clamp(36px,5vw,72px)", textDecoration: "none", color: "#141414" }}>
<div><span style={{ fontSize: "15px", color: "#3f3f3f" }}>Next project</span><h2 style={{ fontSize: "clamp(48px,7vw,120px)", lineHeight: "0.9", fontWeight: "700", marginTop: "10px" }}>{next.title}</h2></div>
<span className="arr" style={{ width: "110px", height: "110px", borderRadius: "50%", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px" }}>→</span>
</A>
</section>

</div>
    </>
  );
}
