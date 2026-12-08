"use client";
// About. Ported from reference/design/About.dc.html.
import { Fragment, useRef } from "react";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageScrolls } from "@/lib/gsap";
import { ABOUT, PASTEL as P, PASTELS, type TeamMember } from "@/lib/content";
import "@/styles/about.css";

const FOUNDER_BG = [P.lilac, P.peach, P.mint];
const CYCLE = [P.lilac, P.mint, P.peach, P.butter, P.sky, P.pink];

export default function AboutView({ team, photos }: { team: TeamMember[]; photos: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const founders = team.map((t, i) => ({ name: t.name, role: t.role, ini: t.initial, bg: FOUNDER_BG[i % 3] || PASTELS[i % 6], text: t.bio, photo: t.photo }));
  const timeline = ABOUT.timeline.map(([when, title, text], i) => ({ when, title, text, bg: CYCLE[i % 6] }));
  const values = ABOUT.values.map(([n, title, text], i) => ({ n, title, text, bg: CYCLE[i % 6] }));
  const who = ABOUT.who.map(([name, problem, help], i) => ({ name, problem, help, bg: CYCLE[i % 6] }));

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    const scrolls = pageScrolls();
    const R = (t: HTMLElement[], v: gsap.TweenVars) => { if (!t.length) return; if (scrolls) gsap.from(t, { ...v, scrollTrigger: { trigger: t[0], start: "top 85%" } }); else gsap.from(t, { ...v, delay: 0.5 }); };
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".a1"), { x: -30, opacity: 0, duration: 0.9, ease: "expo.out" })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 }, 0.1)
      .from(q(".ph"), { clipPath: "inset(100% 0 0 0 round 34px)", duration: 1.4, ease: "expo.inOut", stagger: 0.15 }, 0.4)
      .from(q(".ph span"), { opacity: 0, y: 30, duration: 1.2, stagger: 0.1 }, 1.1);
    q(".ttl").forEach((t) => R([t], { clipPath: "inset(0 0 100% 0)", yPercent: 40, duration: 1.1, ease: "expo.out" }));
    if (scrolls) gsap.fromTo(q(".sw"), { color: "#d4d4d4" }, { color: "#141414", stagger: 0.1, ease: "none", scrollTrigger: { trigger: el.querySelector(".story"), start: "top 80%", end: "bottom 45%", scrub: true } });
    else gsap.fromTo(q(".sw"), { color: "#d4d4d4" }, { color: "#141414", stagger: 0.04, duration: 0.3, delay: 1 });
    if (scrolls) gsap.fromTo(q(".tl"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.querySelector(".tl"), start: "top 75%", end: "bottom 60%", scrub: true } });
    else gsap.fromTo(q(".tl"), { scaleY: 0 }, { scaleY: 1, duration: 2, delay: 0.8, ease: "power2.inOut" });
    R(q(".ms"), { x: -60, duration: 1, ease: "expo.out", stagger: 0.15 });
    R(q(".val"), { y: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: { each: 0.08, from: "center" } });
    R(q(".wh"), { clipPath: "inset(0 100% 0 0)", duration: 1, ease: "expo.inOut", stagger: 0.07 });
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
<div style={{ position: "relative", paddingLeft: "46px" }}>
<div style={{ position: "absolute", left: "14px", top: "8px", bottom: "8px", width: "3px", background: "#ececec", borderRadius: "2px" }}><div className="tl" style={{ width: "100%", height: "100%", background: "#141414", borderRadius: "2px", transformOrigin: "50% 0" }}></div></div>
{timeline.map((t, $index) => (<Fragment key={$index}>
<div className="ms" style={{ position: "relative", padding: "0 0 40px" }}>
<span style={{ position: "absolute", left: "-46px", top: "4px", width: "30px", height: "30px", borderRadius: "50%", background: t.bg, border: "3px solid #141414", boxSizing: "border-box" }}></span>
<span style={{ fontSize: "14px", color: "#5f5f5f" }}>{t.when}</span>
<h3 style={{ fontSize: "clamp(26px,2.6vw,38px)", fontWeight: "700", margin: "6px 0 8px" }}>{t.title}</h3>
<p style={{ margin: "0", maxWidth: "640px", fontSize: "16px", lineHeight: "1.6", color: "#3f3f3f" }}>{t.text}</p>
</div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700", marginBottom: "40px" }}>What we believe.</h2>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "18px" }}>
{values.map((v, $index) => (<Fragment key={$index}>
<div className="val" style={{ borderRadius: "24px", background: "#ffffff", border: "1px solid #e8e8e8", padding: "28px", minHeight: "200px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
<span style={{ width: "14px", height: "14px", borderRadius: "50%", background: v.bg }}></span>
<div><h3 style={{ fontSize: "26px", fontWeight: "700" }}>{v.title}</h3><p style={{ margin: "8px 0 0", fontSize: "15px", lineHeight: "1.55", color: "#2f2f2f" }}>{v.text}</p></div>
</div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "0 clamp(18px,4vw,56px) clamp(80px,9vw,130px)" }}>
<h2 className="ttl" style={{ fontSize: "clamp(40px,5.4vw,84px)", lineHeight: "0.95", fontWeight: "700", marginBottom: "40px" }}>Who we work with.</h2>
<div style={{ borderTop: "1.5px solid #141414" }}>
{who.map((w, $index) => (<Fragment key={$index}>
<div className="wh two" style={{ display: "grid", gridTemplateColumns: "220px minmax(0,1fr) minmax(0,1fr)", gap: "24px", padding: "24px 0", borderBottom: "1px solid #ececec", alignItems: "baseline" }}>
<span style={{ font: "700 26px var(--font-grotesk), sans-serif", letterSpacing: "-0.03em", display: "inline-flex", alignItems: "center", gap: "12px" }}><span style={{ width: "14px", height: "14px", borderRadius: "50%", background: w.bg }}></span>{w.name}</span>
<span style={{ fontSize: "16px", color: "#5f5f5f" }}>{w.problem}</span>
<span style={{ fontSize: "16px" }}>{w.help}</span>
</div>
</Fragment>))}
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
