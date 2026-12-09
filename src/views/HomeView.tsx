"use client";
// Home. Markup and motion are ported from the approved design (Main.dc.html).
import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, ScrollTrigger, useGSAP, reducedMotion, pageScrolls, pageZoom } from "@/lib/gsap";
import { HOME, TINTS, type Project, type TeamMember } from "@/lib/content";
import "@/styles/main.css";

const T = TINTS;
const HELLOS = ["Hello", "नमस्ते", "നമസ്കാരം", "مرحبا", "வணக்கம்", "Bonjour", "Hola", "こんにちは", "Ciao", "Hello"];
const I = {
  web: "M3 5h18v12H3zM3 9h18M8 21h8M12 17v4", app: "M7 2h10v20H7zM11 18h2", crm: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 17h6M17 14v6",
  social: "M4 4h16v16H4zM12 8a4 4 0 100 8 4 4 0 000-8", video: "M3 6h12v12H3zM15 10l6-3v10l-6-3", ads: "M3 17l6-6 4 4 8-8M15 7h6v6",
  brand: "M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 004-4c0-4.5-4-8-9-8z", student: "M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5",
  plan: "M4 19V5M4 19h16M8 15l4-5 3 3 5-7",
};
const chipList: [string, string][] = [["Websites", I.web], ["Android & iOS apps", I.app], ["CRM & ERP", I.crm], ["Social media", I.social], ["AI videos", I.video], ["Meta & ChatGPT ads", I.ads], ["Branding", I.brand], ["Student projects", I.student]];
// Hero tabs: label, the word shown in the headline, icon. One per slide in the stage, same order.
const TABS: [string, string, string][] = [["Websites", "website.", I.web], ["Mobile apps", "mobile app.", I.app], ["Custom software", "software.", I.crm], ["Digital marketing", "marketing.", I.ads], ["Branding", "brand.", I.brand], ["Video", "videos.", I.video], ["Social media", "social media.", I.social], ["Strategy", "strategy.", I.plan]];
const TAB_BG = ["#fff0e8", "#e8f8ef", "#e8f3ff", "#e6f7f7", "#f1edff", "#ffeef3", "#fff6d6", "#f2f2f2"];
const TAB_MS = 5000;
const STEP_LOOK: [string, string][] = [["#e4dcff", "#141414"], ["#dcebff", "#141414"], ["#d6f2e3", "#141414"], ["#ffe1d2", "#141414"], ["#141414", "#ffffff"]];
const PLAN_TINT = [T.lilac, T.mint, T.peach, T.sky, T.pink, T.teal, T.lilac, T.mint];
const SHAPES: Record<string, string> = { "rounded-square": "48px", arch: "50% 50% 28px 28px", circle: "50%" };

let preloaderSeen = false;

type Props = { projects: Project[]; team: TeamMember[]; photos: boolean };

export default function HomeView({ projects, team: teamList, photos }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<string[]>(["Website", "Meta & ChatGPT ads"]);
  const [fo, setFo] = useState(0);
  const [showPre] = useState(() => !preloaderSeen);
  const [hx, setHx] = useState({ i: 0, moved: false });
  const hxClock = useRef({ t: 0, paused: false });
  const [pa, setPa] = useState(0);
  const paTouched = useRef(false);

  // Desktop screenshot of a project for the Websites slide: from the data layer, else the file that ships with the site.
  const shot = (slug: string) => projects.find((p) => p.slug === slug)?.desktop || `/assets/projects/${slug}-desktop.jpg`;
  const chips = chipList.concat(chipList).map(([t, icon]) => ({ t, icon }));
  const steps = HOME.process.map(([n, name, text], i) => ({ n, name, text, bg: STEP_LOOK[i % 5][0], fg: STEP_LOOK[i % 5][1] }));
  const team = teamList.map((t) => ({ name: t.name, role: t.role, ini: t.initial, bg: t.tint, shape: SHAPES[t.shape] || "50%", photo: t.photo }));
  const planList = HOME.planBuilder.map(([label, what], i) => [label, what, PLAN_TINT[i % 8]] as const);
  const plan = planList.map(([label]) => ({ label, on: sel.includes(label), off: !sel.includes(label), pick: () => togglePlan(label) }));
  const chosen = planList.filter((x) => sel.includes(x[0])).map(([label, what, t], i) => ({ label, what, bg: t[0], fg: t[1], n: String(i + 1) }));
  const planEmpty = sel.length === 0, planCount = sel.length + (sel.length === 1 ? " service" : " services");
  const faq = HOME.faq.map(([q, a], i) => ({ q, a, open: fo === i, toggle: () => toggleFaq(i) }));

  const pcard = (l: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(".pcard") || []).find((c) => (c.textContent || "").indexOf(l) >= 0);
  function togglePlan(l: string) {
    const had = sel.includes(l), still = reducedMotion();
    const go = () => {
      flushSync(() => setSel((s) => (had ? s.filter((x) => x !== l) : s.concat(l))));
      if (had || still) return;
      const el = pcard(l);
      if (el) gsap.from(el, { y: 20, opacity: 0, filter: "blur(6px)", duration: 0.6, ease: "expo.out" });
    };
    if (had && !still) { const el = pcard(l); if (el) { gsap.to(el, { opacity: 0, x: 20, duration: 0.25, ease: "power2.in", onComplete: go }); return; } }
    go();
  }
  function toggleFaq(i: number) {
    const n = fo === i ? -1 : i;
    flushSync(() => setFo(n));
    if (reducedMotion() || !root.current) return;
    const a = root.current.querySelector("#faq-a" + i);
    if (a && n === i) gsap.from(a, { height: 0, paddingBottom: 0, opacity: 0, duration: 0.5, ease: "expo.out" });
    const p = root.current.querySelector(".pl" + i);
    if (p) gsap.to(p, { rotate: n === i ? 45 : 0, duration: 0.35, ease: "power2.out" });
  }

  // Hero services box: a tab shows its slide and swaps the last word of the headline.
  const goTab = (n: number) => { hxClock.current.t = 0; setHx((s) => (s.i === n ? s : { i: n, moved: true })); };
  const tabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (hx.i + d + TABS.length) % TABS.length;
    goTab(n);
    root.current?.querySelectorAll<HTMLElement>(".tab")[n]?.focus();
  };
  // The bar on the current tab fills in 5 s, then the next tab opens. It waits while the pointer is over the box.
  // With reduced motion nothing advances by itself.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = reducedMotion();
    const tab = el.querySelectorAll<HTMLElement>(".tab")[hx.i], bar = tab?.querySelector<HTMLElement>(".bar");
    const row = tab?.parentElement;
    if (hx.moved && tab && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - 18, behavior: still ? "auto" : "smooth" });
    if (still || !bar) return;
    const clock = hxClock.current;
    let raf = 0, last = 0;
    const tick = (now: number) => {
      if (!last) last = now;
      if (!clock.paused) clock.t += Math.min(now - last, 250);
      last = now;
      bar.style.transform = "scaleX(" + Math.min(1, clock.t / TAB_MS) + ")";
      if (clock.t >= TAB_MS) { clock.t = 0; setHx({ i: (hx.i + 1) % TABS.length, moved: true }); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); bar.style.transform = "scaleX(0)"; };
  }, [hx]);

  // Process cards: one is open at a time. They open in turn while on screen, until the visitor picks one.
  const pickStep = (i: number) => { paTouched.current = true; setPa(i); };
  const stepCount = steps.length;
  useEffect(() => {
    const box = root.current?.querySelector(".pas");
    if (!box || !stepCount || reducedMotion() || !("IntersectionObserver" in window)) return;
    let timer = 0;
    const io = new IntersectionObserver((es) => {
      window.clearInterval(timer);
      if (es[0].isIntersecting && !paTouched.current) timer = window.setInterval(() => { if (paTouched.current) { window.clearInterval(timer); return; } setPa((c) => (c + 1) % stepCount); }, 2600);
    }, { threshold: 0.5 });
    io.observe(box);
    return () => { window.clearInterval(timer); io.disconnect(); };
  }, [stepCount]);

  useGSAP(() => {
    const el = root.current!;
    const q = <E extends HTMLElement = HTMLElement>(s: string) => Array.from(el.querySelectorAll<E>(s));
    const one = <E extends HTMLElement = HTMLElement>(s: string) => el.querySelector<E>(s);
    const still = reducedMotion();
    const offs: (() => void)[] = [];
    const on = (t: EventTarget | null, ev: string, fn: EventListener) => { if (!t) return; t.addEventListener(ev, fn); offs.push(() => t.removeEventListener(ev, fn)); };
    const pre = one(".pre");
    const hadPre = !!pre && !still;
    preloaderSeen = true;

    const top = one(".top");
    on(top, "click", () => window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }));
    ScrollTrigger.create({ start: 900, onToggle: (s) => gsap.to(top, { opacity: s.isActive ? 1 : 0, pointerEvents: s.isActive ? "auto" : "none", duration: 0.3 }) });

    if (still) { if (pre) pre.style.display = "none"; return () => offs.forEach((f) => f()); }

    const scrolls = pageScrolls();
    if (pre) {
      // Greets in a few languages, one after another, then lifts away.
      const word = one(".pre-w"), tl = gsap.timeline();
      gsap.fromTo(q(".pre-hi"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out" });
      HELLOS.slice(1).forEach((h, i) => tl.call(() => { if (word) word.textContent = h; }, undefined, 0.55 + i * 0.2));
      tl.to(pre, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 0.55 + (HELLOS.length - 1) * 0.2 + 0.25).set(pre, { display: "none" });
    }
    const blurIn = (words: gsap.TweenTarget, vars: gsap.TweenVars) => gsap.from(words, { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07, ...vars });
    const reveal = (targets: string, trig: string, vars?: gsap.TweenVars) => {
      const t = q(targets); if (!t.length) return;
      if (scrolls) gsap.from(t, { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, ...vars, scrollTrigger: { trigger: one(trig), start: "top 86%" } });
      else gsap.from(t, { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.05, delay: 2.4, ...vars });
    };
    const d = hadPre ? 2.9 : 0.1;
    blurIn(q(".hero .hh .bw"), { delay: d });
    gsap.from(q(".hdr"), { y: -30, opacity: 0, duration: 1, ease: "expo.out", delay: d });
    gsap.from(q(".hk, .hp, .hb"), { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1, delay: d + 0.4 });
    gsap.from(q(".ht"), { y: 16, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: d + 1.1 });
    gsap.to(q(".glow"), { x: (i) => (i ? -80 : 90), y: (i) => (i ? 60 : -40), scale: 1.12, duration: 7, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(q(".mq"), { xPercent: -50, duration: 40, repeat: -1, ease: "none" });
    q(".hh").forEach((h) => { if (h.closest(".hero")) return; const w = h.querySelectorAll(".bw"); if (scrolls) blurIn(w, { scrollTrigger: { trigger: h, start: "top 85%" } }); else blurIn(w, { delay: 2.3 }); });
    q(".sub").forEach((s) => { if (scrolls) gsap.from(s, { y: 20, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 86%" } }); else gsap.from(s, { y: 20, opacity: 0, duration: 1, ease: "expo.out", delay: 2.4 }); });
    reveal(".pa", ".pas");
    reveal(".tm", ".team");
    reveal(".pick > *", ".pick", { y: 14 });
    reveal(".stack", ".stack");
    reveal(".fqi", ".fq", { y: 20 });
    reveal(".band", ".band", { y: 60 });

    const cur = one(".cur"), curl = one(".curl");
    if (cur && curl && window.matchMedia("(hover:hover)").matches) {
      const cx = gsap.quickTo(cur, "x", { duration: 0.15 }), cy = gsap.quickTo(cur, "y", { duration: 0.15 }), lx = gsap.quickTo(curl, "x", { duration: 0.45, ease: "power3" }), ly = gsap.quickTo(curl, "y", { duration: 0.45, ease: "power3" });
      on(window, "pointermove", ((e: PointerEvent) => { const z = pageZoom(), x = e.clientX / z, y = e.clientY / z; cx(x); cy(y); lx(x); ly(y); }) as EventListener);
      on(document, "mouseover", ((e: MouseEvent) => {
        const tg = e.target as Element | null, t = tg?.closest?.("[data-cursor]");
        if (t) { curl.textContent = t.getAttribute("data-cursor"); gsap.to(curl, { scale: 1, duration: 0.35, ease: "expo.out", overwrite: "auto" }); gsap.to(cur, { scale: 0, duration: 0.2 }); }
        else { gsap.to(curl, { scale: 0, duration: 0.25, overwrite: "auto" }); gsap.to(cur, { scale: tg?.closest?.("a,button") ? 2.4 : 1, duration: 0.25 }); }
      }) as EventListener);
    }
    q(".mag").forEach((b) => {
      on(b, "mousemove", ((e: MouseEvent) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4 }); }) as EventListener);
      on(b, "mouseleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: "expo.out" }));
    });
    return () => offs.forEach((f) => f());
  }, { scope: root });

  const sc = (i: number) => (hx.i === i ? "sc on" : "sc");

  return (
    <>
<div ref={root} className="pg pg-main" style={{ position: "relative", background: "#ffffff" }}>
{showPre && <div className="pre" role="status" aria-label="Loading" style={{ position: "fixed", inset: "0", zIndex: "200", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
<b className="pre-hi" aria-hidden="true" style={{ font: "600 clamp(44px,7vw,84px)/1.3 var(--font-grotesk), system-ui, sans-serif", letterSpacing: "-0.03em", display: "inline-flex", alignItems: "center", gap: "0.3em" }}><span style={{ width: "0.22em", height: "0.22em", borderRadius: "50%", background: "#141414", flex: "none" }}></span><span className="pre-w">Hello</span></b>
</div>}
<div className="cur hide-sm" style={{ position: "fixed", left: "0", top: "0", width: "10px", height: "10px", margin: "-5px 0 0 -5px", borderRadius: "50%", background: "#141414", pointerEvents: "none", zIndex: "150" }}></div>
<div className="curl hide-sm" style={{ position: "fixed", left: "0", top: "0", minWidth: "80px", height: "80px", margin: "-40px 0 0 -40px", borderRadius: "999px", background: "#141414", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 14px", boxSizing: "border-box", font: "600 14px var(--font-inter), sans-serif", pointerEvents: "none", zIndex: "151", transform: "scale(0)" }}>View</div>
<header className="hdr" style={{ position: "absolute", top: "0", left: "0", right: "0", zIndex: "20", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px clamp(18px,4vw,56px)" }}>
<Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit" style={{ height: "26px", width: "auto" }} />
</header>
<section className="hxs hero" style={{ position: "relative", overflow: "hidden", padding: "150px clamp(18px,4vw,56px) 64px", textAlign: "center" }}>
<div className="glow" style={{ position: "absolute", width: "640px", height: "640px", borderRadius: "50%", background: "#cfe5ff", left: "-220px", top: "40px", filter: "blur(90px)", opacity: "0.75" }}></div>
<div className="glow" style={{ position: "absolute", width: "600px", height: "600px", borderRadius: "50%", background: "#e4dcff", right: "-200px", top: "120px", filter: "blur(90px)", opacity: "0.75" }}></div>
<div style={{ position: "relative", maxWidth: "1080px", margin: "0 auto" }}>
<p className="hk" style={{ margin: "0 0 24px", display: "inline-flex", gap: "10px", alignItems: "center", fontSize: "14px", color: "#3f3f3f", background: "rgba(255,255,255,0.75)", border: "1px solid #e6e6e6", borderRadius: "999px", padding: "7px 16px" }}>Digital growth &amp; creative studio</p>
<h1 className="hh" style={{ fontSize: "clamp(44px,6.6vw,100px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.045em" }}><span className="bw">One</span> <span className="bw">studio</span> <span className="bw">for</span> <span className="bw">your</span><br /><span className="bw"><span className="hxw it" aria-live="polite"><span key={hx.i} className={hx.moved ? "hxi in" : "hxi"}>{TABS[hx.i][1]}</span></span></span></h1>
<p className="hp" style={{ margin: "24px auto 0", maxWidth: "620px", fontSize: "clamp(16px,1.4vw,19px)", lineHeight: "1.6", color: "#3f3f3f" }}>Websites, apps, custom software, marketing, branding, video and social media. Planned together, so everything works together.</p>
<div className="hb" style={{ display: "flex", gap: "12px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginTop: "30px" }}>
<A href="/contact" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px" }}>Start a project<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A>
<A href="/work" style={{ background: "#ffffff", color: "#141414", textDecoration: "none", border: "1px solid #dcdcdc", borderRadius: "999px", padding: "0 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "15px" }}>See our work</A>
</div>
</div>
<div className="hxt" role="tablist" aria-label="What we do" style={{ position: "relative", display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "52px" }}>
{TABS.map(([label, , icon], i) => (
<button key={label} type="button" role="tab" className={hx.i === i ? "tab ht on" : "tab ht"} aria-selected={hx.i === i} aria-controls="stage-panel" tabIndex={hx.i === i ? 0 : -1} onClick={() => goTab(i)} onKeyDown={tabKey}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}></path></svg>{label}<span className="bar"></span></button>
))}
</div>
<div className="hxg" id="stage-panel" role="tabpanel" aria-label={TABS[hx.i][0]} onPointerEnter={() => { hxClock.current.paused = true; }} onPointerLeave={() => { hxClock.current.paused = false; }} style={{ position: "relative", marginTop: "18px", borderRadius: "32px", background: TAB_BG[hx.i], overflow: "hidden", textAlign: "left", display: "grid", transition: "background-color .8s ease" }}>
<div className={sc(0)}>
<div className="sct"><div className="sch">01<i></i><span className="num">08</span></div><h2>Websites</h2><p>Fast, mobile-first websites built to bring you enquiries.</p><ul className="incl"><li>Business websites<span>01</span></li><li>Online stores<span>02</span></li><li>Landing pages<span>03</span></li><li>SEO &amp; AI search<span>04</span></li></ul></div>
<div className="scv"><div className="vz">
<div style={{ position: "absolute", left: "0px", top: "36px", width: "370px", borderRadius: "14px", background: "#ffffff", boxShadow: "0 24px 56px rgba(20,20,20,0.14)", overflow: "hidden", zIndex: "1" }}>
<div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}><span className="dt"></span><span className="dt"></span><span className="dt"></span><span style={{ margin: "0 auto", fontSize: "12px", color: "#5f5f5f", background: "#f4f4f4", borderRadius: "999px", padding: "4px 14px" }}>Dental clinic</span></div>
<Img src={shot("smile-dental")} priority alt="Smile Dental website on desktop" style={{ width: "100%", height: "222px", objectFit: "cover", objectPosition: "top", display: "block" }} />
</div>
<div style={{ position: "absolute", left: "390px", top: "76px", width: "370px", borderRadius: "14px", background: "#ffffff", boxShadow: "0 24px 56px rgba(20,20,20,0.14)", overflow: "hidden", zIndex: "1" }}>
<div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}><span className="dt"></span><span className="dt"></span><span className="dt"></span><span style={{ margin: "0 auto", fontSize: "12px", color: "#5f5f5f", background: "#f4f4f4", borderRadius: "999px", padding: "4px 14px" }}>Jewellery</span></div>
<Img src={shot("velaine")} priority alt="Velaine jewellery website on desktop" style={{ width: "100%", height: "222px", objectFit: "cover", objectPosition: "top", display: "block" }} />
</div>
<div style={{ position: "absolute", left: "0px", top: "316px", width: "370px", borderRadius: "14px", background: "#ffffff", boxShadow: "0 24px 56px rgba(20,20,20,0.14)", overflow: "hidden", zIndex: "1" }}>
<div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}><span className="dt"></span><span className="dt"></span><span className="dt"></span><span style={{ margin: "0 auto", fontSize: "12px", color: "#5f5f5f", background: "#f4f4f4", borderRadius: "999px", padding: "4px 14px" }}>Perfume</span></div>
<Img src={shot("orvelle")} priority alt="Orvelle perfume website on desktop" style={{ width: "100%", height: "222px", objectFit: "cover", objectPosition: "top", display: "block" }} />
</div>
<div style={{ position: "absolute", left: "390px", top: "356px", width: "370px", borderRadius: "14px", background: "#ffffff", boxShadow: "0 24px 56px rgba(20,20,20,0.14)", overflow: "hidden", zIndex: "1" }}>
<div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}><span className="dt"></span><span className="dt"></span><span className="dt"></span><span style={{ margin: "0 auto", fontSize: "12px", color: "#5f5f5f", background: "#f4f4f4", borderRadius: "999px", padding: "4px 14px" }}>Café</span></div>
<Img src={shot("morrow")} priority alt="Morrow coffee house website on desktop" style={{ width: "100%", height: "222px", objectFit: "cover", objectPosition: "top", display: "block" }} />
</div>
</div></div>
</div>
<div className={sc(1)}>
<div className="sct"><div className="sch">02<i></i><span className="num">08</span></div><h2>Android &amp; iOS apps</h2><p>One codebase for both stores, so your app reaches everyone.</p><ul className="incl"><li>Flutter<span>01</span></li><li>Play Store &amp; App Store<span>02</span></li><li>Admin panel<span>03</span></li></ul></div>
<div className="scv"><div className="vz">
<Img src="/assets/demo/app-1.jpg" alt="Demo app screen: welcome" style={{ position: "absolute", left: "24px", top: "96px", width: "216px", height: "auto", borderRadius: "30px", transform: "rotate(-5deg)", boxShadow: "0 30px 60px rgba(20,20,20,0.18)" }} />
<Img src="/assets/demo/app-3.jpg" alt="Demo app screen: live tracking" style={{ position: "absolute", left: "520px", top: "96px", width: "216px", height: "auto", borderRadius: "30px", transform: "rotate(5deg)", boxShadow: "0 30px 60px rgba(20,20,20,0.18)" }} />
<Img src="/assets/demo/app-2.jpg" alt="Demo app screen: home" style={{ position: "absolute", left: "262px", top: "40px", width: "236px", height: "auto", borderRadius: "33px", zIndex: "2", boxShadow: "0 30px 60px rgba(20,20,20,0.18)" }} />
<span className="fl" style={{ left: "0", top: "50px" }}>Android</span>
<span className="fl" style={{ right: "0", top: "50px", background: "#141414", color: "#fff" }}>iOS</span>
</div></div>
</div>
<div className={sc(2)}>
<div className="sct"><div className="sch">03<i></i><span className="num">08</span></div><h2>Custom software, CRM &amp; ERP</h2><p>Your leads, orders, stock and billing in one system, shaped around how you work.</p><ul className="incl"><li>Leads &amp; sales<span>01</span></li><li>Stock &amp; billing<span>02</span></li><li>Staff &amp; reports<span>03</span></li></ul></div>
<div className="scv"><div className="vz">
<Img src="/assets/demo/crm.jpg" alt="Demo CRM: client list" style={{ position: "absolute", left: "0", top: "50px", width: "650px", height: "auto", borderRadius: "14px", boxShadow: "0 30px 60px rgba(20,20,20,0.18)" }} />
<Img src="/assets/demo/orders.jpg" alt="Demo dashboard card: orders by channel" style={{ position: "absolute", right: "0", top: "250px", width: "236px", height: "auto", borderRadius: "14px", transform: "rotate(3deg)", boxShadow: "0 30px 60px rgba(20,20,20,0.18)" }} />
<span className="fl" style={{ left: "20px", top: "24px" }}>CRM</span>
<span className="fl" style={{ right: "30px", top: "210px", background: "#141414", color: "#fff" }}>ERP</span>
</div></div>
</div>
<div className={sc(3)}>
<div className="sct"><div className="sch">04<i></i><span className="num">08</span></div><h2>Digital marketing</h2><p>Meta ads and ChatGPT ads planned and run to reach the right people.</p><ul className="incl"><li>Ad creatives<span>01</span></li><li>Targeting<span>02</span></li><li>WhatsApp leads<span>03</span></li><li>Reports<span>04</span></li></ul></div>
<div className="scv"><div className="vz">
<div style={{ position: "absolute", left: "70px", top: "60px", width: "290px", borderRadius: "20px", background: "#ffffff", boxShadow: "0 30px 70px rgba(20,20,20,0.14)", overflow: "hidden", transform: "rotate(-3deg)" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px" }}><span style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e4dcff" }}></span><span style={{ fontSize: "13px", fontWeight: "600", lineHeight: "1.3" }}>Your business<br /><span style={{ fontWeight: "400", color: "#8a8a8a", fontSize: "12px" }}>Sponsored</span></span></div>
<Img src="/assets/instagram/get-people-talking.jpg" alt="Ad creative designed by Codifykit" style={{ width: "100%", height: "300px", objectFit: "cover", display: "block" }} />
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", fontSize: "13px", fontWeight: "600" }}>Chat with us<span style={{ background: "#141414", color: "#fff", borderRadius: "99px", padding: "8px 14px", fontSize: "12px" }}>Send message</span></div>
</div>
<div style={{ position: "absolute", left: "410px", top: "80px", width: "320px", borderRadius: "20px", background: "#ffffff", boxShadow: "0 24px 60px rgba(20,20,20,0.12)", padding: "18px", boxSizing: "border-box" }}>
<div style={{ fontSize: "12px", color: "#8a8a8a", fontWeight: "500" }}>AI chat</div>
<div style={{ marginTop: "10px", marginLeft: "auto", width: "fit-content", background: "#141414", color: "#fff", borderRadius: "16px 16px 4px 16px", padding: "10px 14px", fontSize: "13px" }}>Who can build my shop a website?</div>
<div style={{ marginTop: "10px", background: "#f4f4f4", borderRadius: "16px 16px 16px 4px", padding: "12px 14px" }}><div style={{ height: "9px", width: "200px", borderRadius: "99px", background: "#dcdcdc" }}></div><div style={{ height: "9px", width: "150px", borderRadius: "99px", background: "#dcdcdc", marginTop: "8px" }}></div>
<div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "10px", background: "#fff", borderRadius: "12px", padding: "10px" }}><span style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#d6f2e3" }}></span><span style={{ fontSize: "13px", fontWeight: "600" }}>Your business</span><span style={{ marginLeft: "auto", fontSize: "11px", color: "#136b6b", background: "#e6f7f7", borderRadius: "99px", padding: "3px 8px", fontWeight: "600" }}>Ad</span></div></div>
</div>
<div style={{ position: "absolute", left: "430px", top: "330px", width: "280px", height: "170px", borderRadius: "20px", background: "#ffffff", boxShadow: "0 24px 60px rgba(20,20,20,0.12)", padding: "16px", boxSizing: "border-box", transform: "rotate(3deg)" }}>
<div style={{ fontSize: "13px", fontWeight: "600" }}>Enquiries</div>
<svg viewBox="0 0 250 100" style={{ width: "100%", height: "110px", marginTop: "6px" }} aria-hidden="true"><path d="M4 88 C40 84 60 70 92 66 S140 50 170 34 S220 16 246 8" fill="none" stroke="#136b6b" strokeWidth="3" strokeLinecap="round" /><path d="M4 88 C40 84 60 70 92 66 S140 50 170 34 S220 16 246 8 V100 H4z" fill="#e6f7f7" /><circle cx="246" cy="8" r="5" fill="#136b6b" /></svg>
</div>
<span className="fl" style={{ left: "20px", top: "470px" }}>Meta ads</span>
<span className="fl" style={{ left: "200px", top: "500px", background: "#141414", color: "#fff" }}>ChatGPT ads</span>
</div></div>
</div>
<div className={sc(4)}>
<div className="sct"><div className="sch">05<i></i><span className="num">08</span></div><h2>Branding &amp; creative</h2><p>Logo, identity and posters, so everything you put out looks like one brand.</p><ul className="incl"><li>Logo<span>01</span></li><li>Colours &amp; type<span>02</span></li><li>Posters<span>03</span></li><li>Brand guide<span>04</span></li></ul></div>
<div className="scv"><div className="vz">
<div className="bt" style={{ left: "30px", top: "60px", width: "330px", height: "210px", background: "#ffffff" }}><Img src="/assets/brand/codifykit-logo-black.svg" alt="Codifykit logo" style={{ width: "210px", height: "auto" }} /></div>
<div className="bt" style={{ left: "380px", top: "60px", width: "170px", height: "210px", background: "#141414" }}><Img src="/assets/brand/codifykit-logo-white.svg" alt="Codifykit logo in white" style={{ width: "120px", height: "auto" }} /></div>
<div className="bt" style={{ left: "570px", top: "60px", width: "170px", height: "210px", background: "#e4dcff" }}><Img src="/assets/brand/codifykit-icon-black.svg" alt="Codifykit icon" style={{ width: "70px", height: "auto" }} /></div>
<div className="bt" style={{ left: "30px", top: "290px", width: "250px", height: "220px", background: "#ffffff", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between", padding: "22px", boxSizing: "border-box" }}><span style={{ fontSize: "12px", color: "#8a8a8a", fontWeight: "500" }}>Type</span><span style={{ font: "600 76px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>Aa <span className="it">Aa</span></span></div>
<div className="bt" style={{ left: "300px", top: "290px", width: "250px", height: "220px", background: "#ffffff", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between", padding: "22px", boxSizing: "border-box" }}><span style={{ fontSize: "12px", color: "#8a8a8a", fontWeight: "500" }}>Colours</span><span style={{ display: "grid", gridTemplateColumns: "repeat(3,54px)", gap: "10px" }}><i className="sw" style={{ background: "#141414" }}></i><i className="sw" style={{ background: "#e4dcff" }}></i><i className="sw" style={{ background: "#d6f2e3" }}></i><i className="sw" style={{ background: "#ffe1d2" }}></i><i className="sw" style={{ background: "#dcebff" }}></i><i className="sw" style={{ background: "#fff0b8" }}></i></span></div>
<div className="bt" style={{ left: "570px", top: "290px", width: "170px", height: "220px", background: "#ffe1d2", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between", padding: "22px", boxSizing: "border-box" }}><span style={{ fontSize: "12px", color: "#5f5f5f", fontWeight: "500" }}>Brand guide</span><span style={{ display: "flex", flexDirection: "column", gap: "9px", width: "100%" }}><i style={{ display: "block", height: "9px", width: "100%", borderRadius: "99px", background: "rgba(20,20,20,0.16)" }}></i><i style={{ display: "block", height: "9px", width: "78%", borderRadius: "99px", background: "rgba(20,20,20,0.16)" }}></i><i style={{ display: "block", height: "9px", width: "52%", borderRadius: "99px", background: "rgba(20,20,20,0.16)" }}></i></span></div>
</div></div>
</div>
<div className={sc(5)}>
<div className="sct"><div className="sch">06<i></i><span className="num">08</span></div><h2>Video production</h2><p>Reels and videos in English and Malayalam, from idea to final cut.</p><ul className="incl"><li>Realistic AI videos<span>01</span></li><li>Organic shoots<span>02</span></li><li>Editing<span>03</span></li></ul></div>
<div className="scv"><div className="vz">
<div className="rl" style={{ left: "50px", top: "96px", transform: "rotate(-6deg)" }}><Img src="/assets/instagram/big-things-reel.jpg" alt="Codifykit reel cover" /></div>
<div className="rl" style={{ left: "500px", top: "96px", transform: "rotate(6deg)" }}><Img src="/assets/instagram/paper-boats-reel.jpg" alt="Codifykit reel cover" /></div>
<div className="rl" style={{ left: "255px", top: "40px", width: "250px", height: "372px", zIndex: "2" }}><Img src="/assets/instagram/starting-a-business-reel.jpg" alt="Codifykit reel cover" /><span style={{ position: "absolute", left: "50%", top: "50%", width: "64px", height: "64px", margin: "-32px 0 0 -32px", borderRadius: "50%", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(20,20,20,.25)" }}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#141414" /></svg></span></div>
<div style={{ position: "absolute", left: "110px", top: "446px", width: "540px", height: "74px", borderRadius: "18px", background: "#ffffff", boxShadow: "0 20px 50px rgba(20,20,20,0.12)", padding: "14px 16px", boxSizing: "border-box", zIndex: "3" }}>
<div style={{ display: "flex", gap: "6px", height: "22px" }}><b style={{ flex: "3", borderRadius: "6px", background: "#ffd3df" }}></b><b style={{ flex: "5", borderRadius: "6px", background: "#b8325f" }}></b><b style={{ flex: "2", borderRadius: "6px", background: "#ffd3df" }}></b><b style={{ flex: "4", borderRadius: "6px", background: "#f2f2f2" }}></b></div>
<div style={{ position: "relative", marginTop: "10px", height: "4px", borderRadius: "99px", background: "#f0f0f0" }}><span style={{ position: "absolute", left: "0", top: "0", bottom: "0", width: "46%", borderRadius: "99px", background: "#141414" }}></span><span style={{ position: "absolute", left: "46%", top: "-5px", width: "14px", height: "14px", marginLeft: "-7px", borderRadius: "50%", background: "#141414" }}></span></div>
</div>
<span className="fl" style={{ left: "0", top: "50px" }}>English</span>
<span className="fl" style={{ right: "0", top: "50px", background: "#141414", color: "#fff" }}>Malayalam</span>
</div></div>
</div>
<div className={sc(6)}>
<div className="sct"><div className="sch">07<i></i><span className="num">08</span></div><h2>Social media content</h2><p>Posts planned, designed, written and published for you.</p><ul className="incl"><li>Content calendar<span>01</span></li><li>Post design<span>02</span></li><li>Captions<span>03</span></li><li>Page management<span>04</span></li></ul></div>
<div className="scv"><div className="vz">
<div className="pt" style={{ left: "30px", top: "70px", transform: "rotate(-5deg)" }}><Img src="/assets/instagram/without-marketing.jpg" alt="Instagram post designed by Codifykit" /></div>
<div className="pt" style={{ left: "510px", top: "70px", transform: "rotate(5deg)" }}><Img src="/assets/instagram/social-media-manager-genz.jpg" alt="Instagram post designed by Codifykit" /></div>
<div className="pt" style={{ left: "255px", top: "40px", width: "250px", zIndex: "2" }}><Img src="/assets/instagram/digital-that-moves-you-forward.jpg" alt="Instagram post designed by Codifykit" style={{ height: "312px" }} /><div style={{ display: "flex", gap: "12px", padding: "12px 14px 14px" }}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.600-7 10-7 10z" fill="#b8325f" /></svg><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round" /></svg><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L3 10l7 3 3 7z" fill="none" stroke="#141414" strokeWidth="1.8" strokeLinejoin="round" /></svg></div></div>
<div style={{ position: "absolute", left: "130px", top: "432px", width: "500px", borderRadius: "18px", background: "#ffffff", boxShadow: "0 20px 50px rgba(20,20,20,0.12)", padding: "14px 18px", boxSizing: "border-box", zIndex: "3" }}>
<div style={{ fontSize: "12px", color: "#8a8a8a", fontWeight: "500" }}>Content calendar</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "8px", marginTop: "10px", textAlign: "center", fontSize: "12px", fontWeight: "600" }}>
<span className="cd">M<i style={{ background: "#141414" }}></i></span><span className="cd">T<i></i></span><span className="cd">W<i style={{ background: "#b8325f" }}></i></span><span className="cd">T<i></i></span><span className="cd">F<i style={{ background: "#141414" }}></i></span><span className="cd">S<i style={{ background: "#2563c9" }}></i></span><span className="cd">S<i></i></span>
</div>
</div>
</div></div>
</div>
<div className={sc(7)}>
<div className="sct"><div className="sch">08<i></i><span className="num">08</span></div><h2>Strategy</h2><p>A clear plan before anything gets built or posted.</p><ul className="incl"><li>Goals<span>01</span></li><li>Audience<span>02</span></li><li>Channels<span>03</span></li><li>Roadmap<span>04</span></li></ul></div>
<div className="scv"><div className="vz">
<svg viewBox="0 0 760 580" style={{ position: "absolute", inset: "0", width: "760px", height: "580px" }} aria-hidden="true"><path d="M110 150 C240 60 300 250 400 190 S560 330 650 420" fill="none" stroke="#141414" strokeWidth="2.5" strokeDasharray="3 10" strokeLinecap="round" /></svg>
<div className="nd" style={{ left: "30px", top: "110px", background: "#e4dcff" }}><small>01</small>Understand</div>
<div className="nd" style={{ left: "215px", top: "190px", background: "#dcebff" }}><small>02</small>Plan</div>
<div className="nd" style={{ left: "400px", top: "270px", background: "#d6f2e3" }}><small>03</small>Build</div>
<div className="nd" style={{ left: "585px", top: "380px", background: "#141414", color: "#fff" }}><small style={{ color: "#bdbdbd" }}>04</small>Grow</div>
<div className="nt" style={{ left: "300px", top: "50px", transform: "rotate(3deg)" }}>Who is the customer?</div>
<div className="nt" style={{ left: "560px", top: "170px", transform: "rotate(-4deg)", background: "#ffe1d2" }}>What should they do next?</div>
<div className="nt" style={{ left: "90px", top: "360px", transform: "rotate(-3deg)", background: "#ffffff" }}>What do we measure?</div>
</div></div>
</div>
</div>
</section>
<section style={{ padding: "30px 0 10px", overflow: "hidden" }}>
<p style={{ margin: "0 0 22px", textAlign: "center", fontSize: "13px", color: "#8a8a8a", display: "flex", alignItems: "center", justifyContent: "center", gap: "14px" }}><span style={{ width: "60px", height: "1px", background: "#e0e0e0" }}></span>Everything a growing business needs<span style={{ width: "60px", height: "1px", background: "#e0e0e0" }}></span></p>
<div className="mq" style={{ display: "flex", gap: "56px", width: "max-content" }}>
{chips.map((c, $index) => (<Fragment key={$index}>
<span style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: "10px", font: "500 20px/1 var(--font-grotesk), sans-serif", color: "#3f3f3f" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icon}></path></svg>{c.t}</span>
</Fragment>))}
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="shd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px 60px", flexWrap: "wrap", marginBottom: "52px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em", maxWidth: "760px" }}><span className="bw">Strategy</span> <span className="bw">first,</span> <span className="bw it">then</span> <span className="bw it">we</span> <span className="bw it">build.</span></h2>
</div>
<div className="pas" style={{ display: "flex", gap: "12px", height: "440px" }}>
{steps.map((p, $index) => (
<button key={$index} type="button" className={pa === $index ? "pa on" : "pa"} aria-expanded={pa === $index} onClick={() => pickStep($index)} onFocus={() => pickStep($index)} onPointerEnter={(e) => { if (e.pointerType === "mouse") pickStep($index); }} style={{ background: p.bg, color: p.fg }}>
<span className="pan">{p.n}</span>
<span className="pav">{p.name}</span>
<span className="pab"><span style={{ fontSize: "13px", fontWeight: "500", opacity: ".65" }}>Step {$index + 1} of {steps.length}</span><b style={{ display: "block", marginTop: "10px", font: "600 clamp(30px,3vw,44px)/1.05 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{p.name}</b><span style={{ display: "block", marginTop: "12px", fontSize: "17px", lineHeight: "1.55", maxWidth: "380px", opacity: ".85" }}>{p.text}</span></span>
</button>
))}
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="shd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px 60px", flexWrap: "wrap", marginBottom: "52px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em", maxWidth: "760px" }}><span className="bw">Meet</span> <span className="bw">the</span> <span className="bw">people</span> <span className="bw it">behind</span> <span className="bw it">it.</span></h2>
<p className="sub" style={{ margin: "0", maxWidth: "400px", fontSize: "16px", lineHeight: "1.6", color: "#5f5f5f" }}>Builders first. We started by writing code for real projects, and we still do.</p>
</div>
<div className={photos ? "team" : "team teamx"} style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "22px", maxWidth: "1100px", margin: "0 auto" }}>
{team.map((t, $index) => (<Fragment key={$index}>
{!photos && <A href="/about" className="tm" data-cursor="Hi!" style={{ textDecoration: "none", color: "#141414", background: t.bg, borderRadius: "30px", padding: "30px 28px", minHeight: "180px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "26px", boxSizing: "border-box" }}>
<span style={{ fontSize: "14px", color: "#3f3f3f" }}>{t.role}</span>
<b style={{ display: "block", font: "600 clamp(30px,3vw,44px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{t.name}</b>
</A>}
{photos && <A href="/about" className="tm" data-cursor="Hi!" style={{ textDecoration: "none", color: "#141414", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
<div style={{ width: "100%", maxWidth: "300px", aspectRatio: "1", background: t.bg, borderRadius: t.shape, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{t.photo ? <Img src={t.photo} alt={t.name + ", " + t.role} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ font: "600 110px/1 var(--font-grotesk), sans-serif", color: "rgba(20,20,20,0.14)" }}>{t.ini}</span>}</div>
<div><b style={{ display: "block", fontSize: "20px", fontWeight: "600" }}>{t.name}</b><span style={{ fontSize: "14px", color: "#5f5f5f" }}>{t.role}</span></div>
</A>}
</Fragment>))}
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="two" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: "clamp(30px,5vw,70px)", alignItems: "start" }}>
<div>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em" }}><span className="bw">Build</span> <span className="bw">your</span> <span className="bw it">plan.</span></h2>
<p style={{ margin: "18px 0 26px", fontSize: "17px", lineHeight: "1.6", color: "#5f5f5f", maxWidth: "460px" }}>Tap what you need. We will plan it so every piece works together.</p>
<div className="pick" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
{plan.map((p, $index) => (<Fragment key={$index}>
{p.on && (<><button type="button" onClick={p.pick} aria-pressed="true" style={{ minHeight: "48px", padding: "0 20px", borderRadius: "999px", border: "1px solid #141414", background: "#141414", color: "#ffffff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>✓ {p.label}</button></>)}
{p.off && (<><button type="button" onClick={p.pick} aria-pressed="false" style={{ minHeight: "48px", padding: "0 20px", borderRadius: "999px", border: "1px solid #dcdcdc", background: "#ffffff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>+ {p.label}</button></>)}
</Fragment>))}
</div>
</div>
<div className="stack" style={{ minHeight: "420px", borderRadius: "24px", border: "1px solid #ececec", padding: "26px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "10px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}><b style={{ font: "600 22px var(--font-grotesk), sans-serif" }}>Your plan</b><span style={{ fontSize: "14px", color: "#5f5f5f" }}>{planCount}</span></div>
{planEmpty && (<><p style={{ margin: "auto 0", textAlign: "center", color: "#8a8a8a", fontSize: "15px" }}>Pick something on the left to start.</p></>)}
{chosen.map((c, $index) => (<Fragment key={$index}>
<div className="pcard" style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 16px", borderRadius: "16px", background: c.bg }}>
<span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "italic 400 20px var(--font-serif), serif" }}>{c.n}</span>
<span><b style={{ display: "block", fontSize: "16px", color: c.fg }}>{c.label}</b><span style={{ fontSize: "13px", color: "#3f3f3f" }}>{c.what}</span></span>
</div>
</Fragment>))}
<div style={{ marginTop: "auto" }}><A href="/contact" className="mag" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px" }}>Send us this plan<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A></div>
</div>
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="two" style={{ display: "grid", gridTemplateColumns: "minmax(0,0.8fr) minmax(0,1.2fr)", gap: "clamp(30px,5vw,80px)", alignItems: "start" }}>
<div><h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em" }}><span className="bw">Got</span> <span className="bw">questions?</span> <span className="bw">We've</span> <span className="bw">got</span> <span className="bw it">answers.</span></h2><p className="sub" style={{ margin: "18px 0 0", fontSize: "16px", lineHeight: "1.6", color: "#5f5f5f" }}>Something else? <A href="/contact">Ask us directly.</A></p></div>
<div className="fq" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{faq.map((f, $index) => (<Fragment key={$index}>
<div className="fqi" style={{ border: "1px solid #e6e6e6", borderRadius: "16px", overflow: "hidden" }}>
<button type="button" onClick={f.toggle} aria-expanded={f.open} aria-controls={"faq-a" + $index} style={{ width: "100%", minHeight: "64px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", border: "0", background: "transparent", textAlign: "left", cursor: "pointer", padding: "18px 22px", font: "500 18px/1.35 var(--font-inter), sans-serif", color: "#141414" }}>{f.q}<span className={`pl${$index}`} style={{ flex: "none", fontSize: "24px", fontWeight: "300", lineHeight: "1" }}>+</span></button>
<p className="ans" id={"faq-a" + $index} hidden={!f.open} style={{ margin: "0", padding: "0 22px 22px", fontSize: "15px", lineHeight: "1.65", color: "#5f5f5f", overflow: "hidden" }}>{f.a}</p>
</div>
</Fragment>))}
</div>
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0", paddingBottom: "clamp(90px,10vw,150px)" }}>
<div className="band" style={{ position: "relative", overflow: "hidden", borderRadius: "28px", border: "1px solid #ececec", background: "linear-gradient(100deg, #dcecff 0%, #ffffff 48%, #ece6ff 100%)", padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px)", textAlign: "center" }}>
<h2 className="hh" style={{ fontSize: "clamp(42px,6vw,92px)", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.045em", maxWidth: "1000px", margin: "0 auto" }}><span className="bw">Let's</span> <span className="bw">build</span> <span className="bw">something</span> <span className="bw it">worth</span> <span className="bw it">growing.</span></h2>
<p style={{ margin: "22px auto 0", maxWidth: "520px", fontSize: "17px", lineHeight: "1.6", color: "#3f3f3f" }}>Tell us about your business, your project or your college brief. We reply with a plan and a price.</p>
<div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", marginTop: "32px" }}><A href="/contact" className="mag" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px" }}>Start a project<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A><A href="https://wa.me/918590626562?text=Hi%20Codifykit!%20I%27d%20like%20to%20talk%20about%20a%20project." className="mag" style={{ background: "#ffffff", color: "#141414", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px", boxShadow: "inset 0 0 0 1px #dcdcdc" }}>WhatsApp us<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A></div>
</div>
</section>
<footer style={{ borderTop: "1px solid #ececec", padding: "64px clamp(18px,4vw,56px) 140px" }}>
<div className="foot" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) repeat(3, minmax(0,1fr))", gap: "40px" }}>
<div><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit" style={{ height: "26px", width: "auto" }} /><p style={{ margin: "16px 0 20px", maxWidth: "320px", fontSize: "14px", lineHeight: "1.6", color: "#5f5f5f" }}>A digital growth and creative studio. Websites, apps, systems, ads and visuals, planned together.</p>
<div style={{ display: "flex", gap: "10px" }}><A href="https://www.instagram.com/codifykit/" aria-label="Instagram" style={{ width: "40px", height: "40px", borderRadius: "50%", border: "1px solid #e0e0e0", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle></svg></A><A href="https://www.linkedin.com/company/codifykit/" aria-label="LinkedIn" style={{ width: "40px", height: "40px", borderRadius: "50%", border: "1px solid #e0e0e0", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "700 13px var(--font-inter), sans-serif", textDecoration: "none" }}>in</A><A href="https://www.youtube.com/@codifykit" aria-label="YouTube" style={{ width: "40px", height: "40px", borderRadius: "50%", border: "1px solid #e0e0e0", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#141414"></path></svg></A></div></div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}><b style={{ fontSize: "14px", marginBottom: "4px" }}>Pages</b><A href="/work" style={{ textDecoration: "none", color: "#5f5f5f" }}>Work</A><A href="/about" style={{ textDecoration: "none", color: "#5f5f5f" }}>About</A><A href="/work" style={{ textDecoration: "none", color: "#5f5f5f" }}>Reels</A><A href="/blog" style={{ textDecoration: "none", color: "#5f5f5f" }}>Blog</A><A href="/contact" style={{ textDecoration: "none", color: "#5f5f5f" }}>Contact</A><A href="/admin" rel="nofollow" style={{ textDecoration: "none", color: "#5f5f5f" }}>Admin</A></div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px", color: "#5f5f5f" }}><b style={{ fontSize: "14px", marginBottom: "4px", color: "#141414" }}>Services</b><span>Web &amp; app development</span><span>Custom CRM &amp; ERP</span><span>Social media &amp; content</span><span>Video production</span><span>Marketing &amp; ads</span><span>Branding &amp; creative</span><span>Student projects</span></div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}><b style={{ fontSize: "14px", marginBottom: "4px" }}>Contact</b><A href="mailto:codifykit@gmail.com" style={{ textDecoration: "none", color: "#5f5f5f" }}>codifykit@gmail.com</A><A href="https://wa.me/918590626562?text=Hi%20Codifykit!%20I%27d%20like%20to%20talk%20about%20a%20project." style={{ textDecoration: "none", color: "#5f5f5f" }}>+91 85906 26562</A><A href="https://www.instagram.com/codifykit/" style={{ textDecoration: "none", color: "#5f5f5f" }}>@codifykit</A></div>
</div>
<div style={{ marginTop: "50px", paddingTop: "22px", borderTop: "1px solid #ececec", display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", fontSize: "13px", color: "#8a8a8a" }}><span>© {new Date().getFullYear()} Codifykit. All rights reserved.</span><span>Let's build something worth growing.</span></div>
</footer>
<button className="top" type="button" aria-label="Back to top" style={{ position: "fixed", right: "22px", bottom: "26px", zIndex: "65", width: "46px", height: "46px", borderRadius: "14px", border: "0", background: "#141414", color: "#ffffff", fontSize: "18px", cursor: "pointer", opacity: "0", pointerEvents: "none" }}>↑</button>

</div>
    </>
  );
}
