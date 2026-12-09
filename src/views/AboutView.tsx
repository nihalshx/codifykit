"use client";
// About. Ported from reference/design/About.dc.html.
import { Fragment, useEffect, useRef, useState } from "react";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import { ABOUT, PASTEL as P, PASTELS, type TeamMember } from "@/lib/content";
import "@/styles/about.css";

const FOUNDER_BG = [P.lilac, P.peach, P.mint];
const CYCLE = [P.lilac, P.mint, P.peach, P.butter, P.sky, P.pink];
const pad = (n: number) => String(n).padStart(2, "0");
// Presentation of the "What we believe" tiles, keyed by index.
const TILE = { fg: "#141414", sub: "#2f2f2f", pill: "#ffffff" };
const VALS = [
  { ...TILE, span: "span 7", h: "300px", fs: "clamp(34px,4vw,60px)", bg: P.lilac },
  { ...TILE, span: "span 5", h: "300px", fs: "clamp(30px,3vw,44px)", bg: P.mint },
  { ...TILE, span: "span 4", h: "280px", fs: "clamp(28px,2.6vw,38px)", bg: P.peach },
  { ...TILE, span: "span 4", h: "280px", fs: "clamp(28px,2.6vw,38px)", bg: P.butter },
  { ...TILE, span: "span 4", h: "280px", fs: "clamp(28px,2.6vw,38px)", bg: P.sky },
  { span: "span 12", h: "260px", fs: "clamp(36px,5vw,76px)", fg: "#ffffff", sub: "#c9c9c9", pill: P.pink, bg: "#141414" },
];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function AboutView({ team, photos }: { team: TeamMember[]; photos: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const founders = team.map((t, i) => ({ name: t.name, role: t.role, ini: t.initial, bg: FOUNDER_BG[i % 3] || PASTELS[i % 6], text: t.bio, photo: t.photo }));
  const timeline = ABOUT.timeline.map(([when, title, text], i) => ({ when, title, text, bg: CYCLE[i % 6], n: pad(i + 1) }));
  const values = ABOUT.values.map(([n, title, text], i) => ({ n, title, text, ...VALS[i % VALS.length] }));
  const who = ABOUT.who.map(([name, problem, help], i) => ({ name, problem, help: help.split(",").map((t) => cap(t.trim())).filter(Boolean), bg: CYCLE[i % 6], n: pad(i + 1) }));
  const steps = timeline.length;
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(0);
  const hold = useRef(false);
  const hover = useRef(false);
  const shown = useRef(0);
  const cur = timeline[step];

  // Auto-advance the story while it is in view; stops for good after a click, waits while hovered.
  useEffect(() => {
    if (reducedMotion() || steps < 2) return;
    const iv = setInterval(() => {
      if (hold.current || hover.current) return;
      const r = root.current?.querySelector(".hwg")?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      setStep((k) => (k + 1) % steps);
    }, 3600);
    return () => clearInterval(iv);
  }, [steps]);

  useGSAP(() => {
    if (shown.current === step) return;
    shown.current = step;
    if (reducedMotion()) return;
    gsap.fromTo(".hwa", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.08, overwrite: true });
  }, { scope: root, dependencies: [step] });

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    const scrolls = pageScrolls();
    const R = (t: HTMLElement[], v: gsap.TweenVars, trig?: string) => { if (!t.length) return; if (scrolls) gsap.from(t, { ...v, scrollTrigger: { trigger: (trig && el.querySelector(trig)) || t[0], start: "top 85%" } }); else gsap.from(t, { ...v, delay: 0.5 }); };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".a1"), { x: -30, opacity: 0, duration: 0.9, ease: "expo.out" })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 }, 0.1)
      .from(q(".ph"), { clipPath: "inset(100% 0 0 0 round 34px)", duration: 1.4, ease: "expo.inOut", stagger: 0.15 }, 0.4)
      .from(q(".ph span"), { opacity: 0, y: 30, duration: 1.2, stagger: 0.1 }, 1.1);
    q(".ttl").forEach((t) => R([t], { clipPath: "inset(0 0 100% 0)", yPercent: 40, duration: 1.1, ease: "expo.out" }));
    if (scrolls) gsap.fromTo(q(".sw"), { color: "#d4d4d4" }, { color: "#141414", stagger: 0.1, ease: "none", scrollTrigger: { trigger: el.querySelector(".story"), start: "top 80%", end: "bottom 45%", scrub: true } });
    else gsap.fromTo(q(".sw"), { color: "#d4d4d4" }, { color: "#141414", stagger: 0.04, duration: 0.3, delay: 1 });
    R(q(".hwb"), { x: -40, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }, ".hwg");
    R(q(".hws"), { y: 60, opacity: 0, duration: 1.1, ease: "expo.out" }, ".hwg");
    R(q(".val"), { y: 70, opacity: 0, scale: 0.96, duration: 1, ease: "expo.out", stagger: 0.07, clearProps: "transform" }, ".vals");
    R(q(".wp"), { y: 70, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, clearProps: "transform,opacity" }, ".wps");
    R(q(".cta"), { y: 60, opacity: 0, duration: 1.2, ease: "expo.out" });
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-about" style={{ position: "relative", isolation: "isolate", overflowX: "clip" }}>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px) 60px", textAlign: "center" }}>
<p className="a1" style={{ margin: "0 0 24px", display: "inline-flex", gap: "12px", alignItems: "center", fontSize: "15px", color: "#5f5f5f" }}><span style={{ width: "36px", height: "1.5px", background: "#141414" }}></span>About Codifykit</p>
<h1 className="hd" style={{ fontSize: "clamp(54px,9vw,150px)", lineHeight: "0.9", fontWeight: "600", perspective: "800px" }}><span className="w">Codifykit</span> <span className="w">started</span> <span className="w">in</span> <span className="w">an</span> <span className="w">MCA</span> <span className="w it">classroom.</span></h1>
</section>
<section className="two" style={{ padding: "20px clamp(18px,4vw,56px) clamp(80px,9vw,130px)", display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "22px" }}>
{founders.map((f, $index) => (<Fragment key={$index}>
<div className="fd" style={photos ? { display: "flex", flexDirection: "column", gap: "16px" } : { display: "flex", flexDirection: "column", gap: "16px", background: f.bg, borderRadius: "34px", padding: "clamp(24px,2.6vw,36px)" }}>
{photos && <div className="ph" style={{ aspectRatio: "4/5", borderRadius: "34px", background: f.bg, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
<span style={{ font: "700 clamp(100px,11vw,180px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.06em", color: "rgba(20,20,20,0.12)" }}>{f.ini}</span>
{f.photo && <Img src={f.photo} alt={f.name + ", " + f.role} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />}
</div>}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}><h2 style={{ fontSize: "34px", fontWeight: "700" }}>{f.name}</h2><span style={{ fontSize: "15px", color: "#5f5f5f" }}>{f.role}</span></div>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#3f3f3f" }}>{f.text}</p>
</div>
</Fragment>))}
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<p className="story" style={{ margin: "0 auto", maxWidth: "1100px", font: "500 clamp(28px,3.4vw,50px)/1.25 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>
<span className="sw">We</span> <span className="sw">started</span> <span className="sw">by</span> <span className="sw">helping</span> <span className="sw">classmates</span> <span className="sw">and</span> <span className="sw">juniors</span> <span className="sw">get</span> <span className="sw">their</span> <span className="sw">college</span> <span className="sw">projects</span> <span className="sw">done</span> <span className="sw">right,</span> <span className="sw">from</span> <span className="sw">the</span> <span className="sw">first</span> <span className="sw">idea</span> <span className="sw">to</span> <span className="sw">the</span> <span className="sw">final</span> <span className="sw">demo.</span> <span className="sw">The</span> <span className="sw">more</span> <span className="sw">we</span> <span className="sw">built,</span> <span className="sw">the</span> <span className="sw">more</span> <span className="sw">people</span> <span className="sw">asked.</span> <span className="sw">So</span> <span className="sw">we</span> <span className="sw">brought</span> <span className="sw">our</span> <span className="sw">team</span> <span className="sw">together</span> <span className="sw">and</span> <span className="sw">turned</span> <span className="sw">Codifykit</span> <span className="sw">into</span> <span className="sw">a</span> <span className="sw">digital</span> <span className="sw">growth</span> <span className="sw">and</span> <span className="sw">creative</span> <span className="sw">studio.</span>
</p>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700", marginBottom: "40px" }}>How we got here.</h2>
<div className="hwg" onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }} style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "18px", alignItems: "stretch" }}>
<div className="hwn" role="tablist" aria-label="Our story, step by step" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{timeline.map((t, k) => (
<button key={k} type="button" className="hwb" role="tab" aria-selected={k === step} aria-label={t.when + ": " + t.title} onClick={() => { hold.current = true; setStep(k); }} style={{ flex: "1", textAlign: "left", border: "0", borderRadius: "26px", background: k === step ? "#141414" : "#f4f4f4", color: k === step ? "#ffffff" : "#141414", padding: "18px 22px", display: "flex", gap: "18px", alignItems: "center", cursor: "pointer", fontFamily: "inherit" }}><span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", background: k === step ? t.bg : "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 15px var(--font-grotesk), sans-serif" }}>{t.n}</span><span style={{ display: "flex", flexDirection: "column", gap: "3px" }}><span style={{ fontSize: "13px", opacity: "0.7" }}>{t.when}</span><b className="hwx" style={{ font: "600 clamp(18px,1.5vw,22px)/1.15 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{t.title}</b></span></button>
))}
</div>
{cur && <div className="hws" style={{ borderRadius: "36px", background: cur.bg, padding: "clamp(24px,3vw,44px)", minHeight: "460px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "40px", transition: "background 0.6s ease" }}>
<div className="hwa" style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "16px" }}><span className="it" style={{ fontSize: "clamp(48px,6vw,96px)", lineHeight: "0.95" }}>{cur.when}</span><span style={{ background: "#ffffff", borderRadius: "999px", padding: "7px 14px", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" }}>{cur.n} / {pad(timeline.length)}</span></div>
<div><div className="hwa"><h3 style={{ fontSize: "clamp(30px,3.6vw,56px)", lineHeight: "1", fontWeight: "700", margin: "0 0 14px" }}>{cur.title}</h3>
<p style={{ margin: "0", maxWidth: "560px", fontSize: "18px", lineHeight: "1.6", color: "#2b2b2b" }}>{cur.text}</p></div>
<div aria-hidden="true" style={{ display: "flex", gap: "6px", marginTop: "30px" }}>{timeline.map((t, k) => (<span key={k} style={{ flex: "1", height: "4px", borderRadius: "2px", background: k <= step ? "#141414" : "rgba(20,20,20,0.16)", transition: "background 0.4s ease" }}></span>))}</div></div>
</div>}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700", marginBottom: "40px" }}>What we believe.</h2>
<div className="vals" style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: "16px" }}>
{values.map((v, k) => (
<div key={k} className="val" style={{ gridColumn: v.span, minHeight: v.h, background: v.bg, color: v.fg }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="vn" style={{ background: v.pill }}>{v.n}</span><span className="vd" aria-hidden="true" style={{ background: v.fg }}></span></div>
<div><h3 className="vt" style={{ fontSize: v.fs }}>{v.title}</h3>
<p className="vp" style={{ color: v.sub }}>{v.text}</p></div>
</div>
))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700", marginBottom: "40px" }}>Who we work with.</h2>
<div className="wps">
{who.map((w, k) => (
<div key={k} className={k === open ? "wp on" : "wp"} role="button" tabIndex={0} aria-expanded={k === open} aria-label={w.name} onClick={() => setOpen(k)} onMouseEnter={() => setOpen(k)} onFocus={() => setOpen(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(k); } }} style={{ background: w.bg }}>
<div className="wpc" aria-hidden="true"><span className="wpn">{w.n}</span><span className="wpv">{w.name}</span></div>
<div className="wpo">
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "12px" }}><h3 style={{ fontSize: "clamp(32px,3.6vw,56px)", lineHeight: "0.95", fontWeight: "700" }}>{w.name}</h3><span className="wpn">{w.n}</span></div>
<div><span style={{ fontSize: "14px", color: "#3f3f3f" }}>The usual problem</span>
<p style={{ margin: "6px 0 20px", font: "600 clamp(22px,2vw,30px)/1.1 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{w.problem}.</p>
<span style={{ fontSize: "14px", color: "#3f3f3f" }}>How we help</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>{w.help.map((h, i) => (<span key={i} className="whh">{h}</span>))}</div></div>
</div>
</div>
))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) 170px" }}>
<div className="cta" style={{ borderRadius: "32px", background: "#f2f2f2", padding: "clamp(40px,6vw,90px)", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "30px", flexWrap: "wrap" }}>
<h2 style={{ fontSize: "clamp(42px,6vw,96px)", lineHeight: "0.92", fontWeight: "700", maxWidth: "820px" }}>Want it built properly? Let's talk.</h2>
<A href="/contact" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: "999px", padding: "0 30px", minHeight: "60px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "17px" }}>Start a project →</A>
</div>
</section>

</div>
    </>
  );
}
