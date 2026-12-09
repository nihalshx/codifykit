"use client";
// Case study. Ported from reference/design/Project.dc.html.
import { Fragment, useRef } from "react";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import type { Project } from "@/lib/content";
import "@/styles/project.css";

// Captions for the phone screens come from the known screen names; other screens get no caption.
const SCREEN_ALT: Record<string, string> = { treatments: "Treatments list on a phone", branches: "Branch finder on a phone", orthodontics: "Orthodontics treatment page on a phone" };

export default function ProjectView({ project: p, next }: { project: Project; next: { title: string; href: string } }) {
  const root = useRef<HTMLDivElement>(null);
  const cs = p.caseStudy!;
  const chips = cs.chips, lead = cs.lead, words = p.title.split(" "), nextWords = next.title.split(" ");
  const meta = cs.meta.map(([k, v]) => ({ k, v }));
  const story = cs.story.map(([h, text], i) => ({ n: String(i + 1).padStart(2, "0"), h, p: text }));
  const screens = p.gallery.map((img, i) => {
    const known = Object.entries(SCREEN_ALT).find(([k]) => img.includes(k))?.[1];
    return { img, alt: known || `${p.title} screen ${i + 1} on a phone`, cap: known ? known.replace(/ on a phone$/, "") : "" };
  });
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
      .from(q(".stage"), { y: 60, opacity: 0, duration: 1.2 }, 0.5)
      .from(q(".dv"), { y: 120, opacity: 0, duration: 1.3, stagger: 0.12 }, 0.8);
    const st = el.querySelector<HTMLElement>(".stage");
    if (scrolls) gsap.to(q(".d1"), { yPercent: -12, ease: "none", scrollTrigger: { trigger: st, start: "top bottom", end: "bottom top", scrub: true } });
    q(".blk").forEach((b) => R([b], { y: 40, opacity: 0, duration: 1, ease: "expo.out" }));
    R(q(".scr"), { y: 80, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }, el.querySelector(".scrs") || undefined);
    R(q(".res > div"), { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, el.querySelector(".res") || undefined);
    R(q(".next"), { y: 40, opacity: 0, duration: 1, ease: "expo.out" });
    const nx = el.querySelector(".next"), ar = el.querySelector(".arr");
    const enter = () => gsap.to(ar, { x: 10, backgroundColor: "#141414", color: "#ffffff", duration: 0.4, ease: "expo.out" }), leave = () => gsap.to(ar, { x: 0, backgroundColor: "#ffffff", color: "#141414", duration: 0.4 });
    if (nx && ar) { nx.addEventListener("mouseenter", enter); nx.addEventListener("mouseleave", leave); }
    return () => { nx?.removeEventListener("mouseenter", enter); nx?.removeEventListener("mouseleave", leave); };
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
<section style={{ padding: "clamp(50px,6vw,90px) clamp(18px,4vw,56px) clamp(36px,4vw,56px)" }}>
<p className="chips" style={{ margin: "0 0 22px", fontSize: "15px", color: "#5f5f5f" }}>{chips.map((c, i) => <Fragment key={i}><span>{i ? "· " + c : c}</span>{" "}</Fragment>)}</p>
<div className="two" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "clamp(22px,4vw,64px)", alignItems: "end" }}>
<h1 style={{ fontSize: "clamp(56px,8.4vw,136px)", lineHeight: "0.88", fontWeight: "600" }}>{words.map((w, i) => <Fragment key={i}><span className={i === words.length - 1 && words.length > 1 ? "w it" : "w"} style={{ display: "inline-block" }}>{w}</span>{" "}</Fragment>)}</h1>
<p className="lead" style={{ margin: "0 0 8px", fontSize: "clamp(18px,1.5vw,21px)", lineHeight: "1.55", color: "#2f2f2f" }}>{lead}</p>
</div>
</section>
<section className="two meta" style={{ margin: "0 clamp(18px,4vw,56px) clamp(36px,4vw,56px)", display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "0 24px", borderTop: "1.5px solid #141414" }}>
{meta.map((m, $index) => (<Fragment key={$index}>
<div style={{ padding: "18px 0 0" }}><span style={{ display: "block", fontSize: "13px", color: "#5f5f5f" }}>{m.k}</span><b style={{ display: "block", marginTop: "6px", fontSize: "16px", fontWeight: "600", overflowWrap: "anywhere" }}>{m.v}</b></div>
</Fragment>))}
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px)" }}>
<div className="stage" style={{ height: "680px", borderRadius: "28px", background: "#f4f4f4", position: "relative", overflow: "hidden" }}>
<Img className="dv d1" src={p.desktop} alt={p.title + " home page on desktop"} priority style={{ position: "absolute", left: "6%", top: "70px", width: "70%", height: "auto", borderRadius: "16px", boxShadow: "0 30px 60px rgba(20,20,20,0.16)" }} />
<Img className="dv d2" src={p.phone} alt={p.title + " home page on a phone"} priority style={{ position: "absolute", right: "6%", top: "50px", width: "290px", height: "auto", filter: "drop-shadow(0 30px 40px rgba(20,20,20,0.24))" }} />
</div>
</section>
<section style={{ padding: "clamp(80px,9vw,130px) clamp(18px,4vw,56px)" }}>
{story.map((s, $index) => (<Fragment key={$index}>
<div className="blk two" style={{ display: "grid", gridTemplateColumns: "minmax(0, 4fr) minmax(0, 8fr)", gap: "16px clamp(22px,4vw,64px)", padding: "clamp(26px,3vw,40px) 0", borderTop: "1px solid #dcdcdc", alignItems: "start" }}>
<div><span style={{ display: "block", fontSize: "14px", color: "#5f5f5f", marginBottom: "10px" }}>{s.n}</span><h2 style={{ fontSize: "clamp(28px,2.8vw,40px)", lineHeight: "1", fontWeight: "600" }}>{s.h}</h2></div>
<p style={{ margin: "0", maxWidth: "760px", fontSize: "clamp(19px,1.7vw,24px)", lineHeight: "1.55", color: "#2f2f2f" }}>{s.p}</p>
</div>
</Fragment>))}
</section>
{screens.length > 0 && <section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<div className="scrs" style={{ borderRadius: "28px", background: "#f4f4f4", padding: "clamp(24px,4vw,64px) clamp(16px,4vw,64px) 0", display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "clamp(16px,3vw,48px)", overflow: "hidden" }}>
{screens.map((s, $index) => (<Fragment key={$index}>
<figure className="scr" style={{ margin: "0", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: "18px" }}>
{s.cap && <figcaption style={{ fontSize: "14px", color: "#5f5f5f" }}>{s.cap}</figcaption>}
<Img src={s.img} alt={s.alt} style={{ width: "100%", maxWidth: "300px", height: "520px", objectFit: "cover", objectPosition: "50% 0", display: "block", margin: "0 auto", filter: "drop-shadow(0 20px 30px rgba(20,20,20,0.14))" }} />
</figure>
</Fragment>))}
</div>
</section>}
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap", marginBottom: "18px" }}><h2 style={{ fontSize: "clamp(28px,2.8vw,40px)", lineHeight: "1", fontWeight: "600" }}>What went into the build</h2><A href={p.url} className="lk" style={{ fontSize: "16px", fontWeight: "600", color: "#141414" }}>Visit the live site ↗</A></div>
<div className="res" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "0 24px", borderTop: "1.5px solid #141414" }}>
{results.map((r, $index) => (<Fragment key={$index}>
<div style={{ paddingTop: "22px" }}><b style={{ display: "block", font: "600 clamp(56px,6.4vw,100px)/0.9 var(--font-grotesk), sans-serif", letterSpacing: "-0.05em" }}>{r.v}</b><span style={{ display: "block", marginTop: "12px", fontSize: "16px", color: "#5f5f5f" }}>{r.k}</span></div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) 170px" }}>
<A href={next.href} className="next" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "24px", borderTop: "1.5px solid #141414", borderBottom: "1.5px solid #141414", padding: "clamp(26px,3.6vw,48px) 0", textDecoration: "none", color: "#141414" }}>
<div><span style={{ fontSize: "14px", color: "#5f5f5f" }}>Next project</span><h2 style={{ fontSize: "clamp(40px,6vw,96px)", lineHeight: "0.95", fontWeight: "600", marginTop: "8px" }}>{nextWords.map((w, i) => <Fragment key={i}>{i ? " " : ""}{i === nextWords.length - 1 && nextWords.length > 1 ? <span className="it">{w}</span> : w}</Fragment>)}</h2></div>
<span className="arr" style={{ flex: "none", width: "84px", height: "84px", borderRadius: "50%", boxShadow: "inset 0 0 0 1.5px #141414", background: "#ffffff", color: "#141414", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px" }}>→</span>
</A>
</section>

</div>
    </>
  );
}
