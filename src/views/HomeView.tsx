"use client";
// Home. Markup and motion are ported from reference/design/Main.dc.html.
import { Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, ScrollTrigger, useGSAP, reducedMotion, pageScrolls, pageZoom } from "@/lib/gsap";
import { HOME, TINTS, type ComingSoon, type IgPost, type Post, type Project, type TeamMember } from "@/lib/content";
import { fmtDate } from "@/lib/site";
import "@/styles/main.css";

const T = TINTS;
const I = {
  web: "M3 5h18v12H3zM3 9h18M8 21h8M12 17v4", app: "M7 2h10v20H7zM11 18h2", crm: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 17h6M17 14v6",
  social: "M4 4h16v16H4zM12 8a4 4 0 100 8 4 4 0 000-8", video: "M3 6h12v12H3zM15 10l6-3v10l-6-3", ads: "M3 17l6-6 4 4 8-8M15 7h6v6",
  brand: "M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 004-4c0-4.5-4-8-9-8z", student: "M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5",
};
const chipList: [string, string][] = [["Websites", I.web], ["Android & iOS apps", I.app], ["CRM & ERP", I.crm], ["Social media", I.social], ["AI videos", I.video], ["Meta & ChatGPT ads", I.ads], ["Branding", I.brand], ["Student projects", I.student]];
const SERVICE_LOOK: [string, readonly [string, string]][] = [[I.web, T.lilac], [I.crm, T.sky], [I.social, T.peach], [I.video, T.mint], [I.ads, T.pink], [I.brand, T.teal], [I.student, T.grey]];
const PLAN_TINT = [T.lilac, T.mint, T.peach, T.sky, T.pink, T.teal, T.lilac, T.mint];
const SHAPES: Record<string, string> = { "rounded-square": "48px", arch: "50% 50% 28px 28px", circle: "50%" };
const SOON_DOT = ["#5b3fd0", "#17734a"];
const hostOf = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

let preloaderSeen = false;

type Props = { projects: Project[]; comingSoon: ComingSoon[]; ig: IgPost[]; team: TeamMember[]; photos: boolean; latest: Post[] };

export default function HomeView({ projects, comingSoon, ig, team: teamList, photos, latest }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<string[]>(["Website", "Meta & ChatGPT ads"]);
  const [fo, setFo] = useState(0);
  const [showPre] = useState(() => !preloaderSeen);

  const PROJECTS = projects.map((p) => ({ title: p.title, url: p.url, host: p.kind === "App" ? "Install page" : "Live site", t1: p.tags[0] || p.tag, t2: p.tags[1] || p.kind, desc: p.summary, bg: T[p.tint][0], d: p.desktop, m: p.phone }));
  const chips = chipList.concat(chipList).map(([t, icon]) => ({ t, icon }));
  const stats = HOME.stats.map(([v, k]) => ({ v, k }));
  const services = HOME.services.map(([name, text], i) => ({ name, text, icon: SERVICE_LOOK[i % 7][0], bg: SERVICE_LOOK[i % 7][1][0], fg: SERVICE_LOOK[i % 7][1][1] }));
  const work = PROJECTS, phones = PROJECTS;
  const heroP = PROJECTS.map((x, i) => ({ ...x, i: String(i), op: i ? "0" : "1", vis: (i ? "hidden" : "visible") as "hidden" | "visible", tb: i ? "#f2f2f2" : "#141414", tc: i ? "#141414" : "#ffffff", host: hostOf(x.url) }));
  const heroCap = PROJECTS[0]?.desc || "";
  const igBg = [T.lilac[0], T.sky[0], T.peach[0]];
  const igposts = ig.map((p, i) => ({ place: p.date ? fmtDate(p.date) : "Instagram", link: p.url, img: p.image, alt: p.alt, cap: p.caption, bg: igBg[i % 3] }));
  const steps = HOME.process.map(([n, name, text]) => ({ n, name, text }));
  const team = teamList.map((t) => ({ name: t.name, role: t.role, ini: t.initial, bg: t.tint, shape: SHAPES[t.shape] || "50%", photo: t.photo }));
  const planList = HOME.planBuilder.map(([label, what], i) => [label, what, PLAN_TINT[i % 8]] as const);
  const plan = planList.map(([label]) => ({ label, on: sel.includes(label), off: !sel.includes(label), pick: () => togglePlan(label) }));
  const chosen = planList.filter((x) => sel.includes(x[0])).map(([label, what, t], i) => ({ label, what, bg: t[0], fg: t[1], n: String(i + 1) }));
  const planEmpty = sel.length === 0, planCount = sel.length + (sel.length === 1 ? " service" : " services");
  const postLook = [T.lilac, T.mint, T.sky];
  const posts = latest.map((b, i) => ({ tag: b.category, date: fmtDate(b.date), title: b.title, href: "/blog/" + b.slug, read: b.read, cover: b.cover || "", bg: postLook[i % 3][0], fg: postLook[i % 3][1] }));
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

    // Showcase stage: one project at a time, auto-advancing every 5 s.
    const slides = q(".sl"), tabs = q(".ht"), stg = one(".stg"), cap = one(".hcap");
    if (slides.length && stg) {
      const descs = heroP.map((p) => p.desc);
      let cur = 0, timer: gsap.core.Tween | null = null, paused = false;
      const run = () => {
        if (still) return;
        const bar = tabs[cur] && tabs[cur].querySelector(".hbar");
        if (timer) timer.kill();
        gsap.set(q(".hbar"), { scaleX: 0 });
        if (bar) timer = gsap.to(bar, { scaleX: 1, duration: 5, ease: "none", delay: 2.6, onComplete: () => go((cur + 1) % slides.length) });
        if (paused && timer) timer.pause();
      };
      const go = (n: number) => {
        if (n === cur) return;
        const out = slides[cur], inn = slides[n], k = still ? 0 : 1;
        gsap.to(out, { autoAlpha: 0, duration: 0.5 * k, ease: "power2.out" });
        gsap.fromTo(out.querySelector(".sbw"), { y: 0 }, { y: -30 * k, duration: 0.5 * k, ease: "power2.in" });
        gsap.set(inn, { autoAlpha: 1 });
        gsap.fromTo(inn.querySelector(".sbw"), { y: 90 * k, opacity: 1 - k, filter: k ? "blur(8px)" : "blur(0px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.1 * k, ease: "expo.out", delay: 0.15 * k });
        gsap.fromTo(inn.querySelector(".sph"), { y: 160 * k }, { y: 0, duration: 1.2 * k, ease: "expo.out", delay: 0.25 * k });
        gsap.to(stg, { backgroundColor: inn.getAttribute("data-bg") || "#fff0e8", duration: 0.8 * k, ease: "power2.out" });
        tabs.forEach((t, i) => { gsap.to(t, { backgroundColor: i === n ? "#141414" : "#f2f2f2", color: i === n ? "#ffffff" : "#141414", duration: 0.35 * k }); t.setAttribute("aria-selected", i === n ? "true" : "false"); t.tabIndex = i === n ? 0 : -1; });
        gsap.set(q(".hbar"), { background: "#141414" });
        if (tabs[n]) gsap.set(tabs[n].querySelector(".hbar"), { background: "#ffffff" });
        if (cap) { gsap.fromTo(cap, { opacity: 1 - k, y: 8 * k }, { opacity: 1, y: 0, duration: 0.6 * k, ease: "expo.out" }); cap.textContent = descs[n] || ""; }
        cur = n; run();
      };
      if (tabs[0]) { gsap.set(tabs[0], { color: "#ffffff" }); gsap.set(tabs[0].querySelector(".hbar"), { background: "#ffffff" }); }
      tabs.forEach((t, k) => {
        on(t, "click", () => go(k));
        on(t, "keydown", ((e: KeyboardEvent) => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          e.preventDefault(); const n = (cur + d + tabs.length) % tabs.length; go(n); tabs[n].focus();
        }) as EventListener);
      });
      on(stg, "mouseenter", () => { paused = true; if (timer) timer.pause(); });
      on(stg, "mouseleave", () => { paused = false; if (timer) timer.resume(); });
      offs.push(() => { if (timer) timer.kill(); });
      run();
    }

    const top = one(".top");
    on(top, "click", () => window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }));
    ScrollTrigger.create({ start: 900, onToggle: (s) => gsap.to(top, { opacity: s.isActive ? 1 : 0, pointerEvents: s.isActive ? "auto" : "none", duration: 0.3 }) });

    // "Made for the phone" row: drifts sideways on its own in an endless loop. It pauses under the
    // pointer or a finger, and the arrows nudge it one card at a time.
    const track = one(".rtrack"), cards = q(".reel");
    if (track && cards.length) {
      const st = { off: 0 }; let setW = 0, hold = false, seen = false;
      const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth + 18);
      if (!still) {
        const clones = cards.map((c) => { const k = c.cloneNode(true) as HTMLElement; k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; track.appendChild(k); return k; });
        offs.push(() => clones.forEach((k) => k.remove()));
      }
      const measure = () => { setW = still ? 0 : step() * cards.length; };
      measure(); on(window, "resize", measure);
      const setX = gsap.quickSetter(track, "x", "px");
      const draw = () => setX(setW ? -(((st.off % setW) + setW) % setW) : -Math.max(0, Math.min(st.off, step() * (cards.length - 1))));
      const tick = (_t: number, dt: number) => { if (setW && seen && !hold && !gsap.isTweening(st)) st.off += dt * 0.045; draw(); };
      gsap.ticker.add(tick); offs.push(() => gsap.ticker.remove(tick));
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(track); offs.push(() => io.disconnect());
      on(track, "pointerenter", () => { hold = true; }); on(track, "pointerleave", () => { hold = false; });
      on(track, "focusin", () => { hold = true; }); on(track, "focusout", () => { hold = false; });
      const nudge = (d: number) => { const to = Math.round(st.off / step() + d) * step(); gsap.to(st, { off: setW ? to : Math.max(0, Math.min(to, step() * (cards.length - 1))), duration: still ? 0 : 0.9, ease: "expo.out", overwrite: true }); };
      on(one(".rp"), "click", () => nudge(-1)); on(one(".rn"), "click", () => nudge(1));
    }
    // On phones the Instagram strip is a swipe row: it also moves on by itself every few seconds.
    const strip = one(".igrid");
    if (strip && !still) {
      let wait = 0;
      const touch = () => { wait = Date.now() + 6000; };
      on(strip, "pointerdown", touch); on(strip, "touchstart", touch); on(strip, "wheel", touch);
      const timer = window.setInterval(() => {
        if (strip.scrollWidth <= strip.clientWidth + 10 || Date.now() < wait) return;
        const r = strip.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
        const card = strip.firstElementChild as HTMLElement | null, w = card ? card.offsetWidth + 20 : strip.clientWidth;
        const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 10;
        strip.scrollTo({ left: end ? 0 : strip.scrollLeft + w, behavior: "smooth" });
      }, 3200);
      offs.push(() => window.clearInterval(timer));
    }

    if (still) { if (pre) pre.style.display = "none"; return () => offs.forEach((f) => f()); }

    const scrolls = pageScrolls();
    const preN = one(".pre-n"), cnt = { v: 0 };
    if (pre) {
      gsap.fromTo(q(".pre-cat"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
      gsap.timeline().to(cnt, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { if (preN) preN.textContent = String(Math.round(cnt.v)); } })
        .to(pre, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }).set(pre, { display: "none" });
    }
    const blurIn = (words: gsap.TweenTarget, vars: gsap.TweenVars) => gsap.from(words, { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07, ...vars });
    const reveal = (targets: string, trig: string, vars?: gsap.TweenVars) => {
      const t = q(targets); if (!t.length) return;
      if (scrolls) gsap.from(t, { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, ...vars, scrollTrigger: { trigger: one(trig), start: "top 86%" } });
      else gsap.from(t, { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.05, delay: 2.4, ...vars });
    };
    const d = hadPre ? 2.1 : 0.1;
    blurIn(q(".hero .hh .bw"), { delay: d });
    gsap.from(q(".hdr"), { y: -30, opacity: 0, duration: 1, ease: "expo.out", delay: d });
    gsap.from(q(".hk, .hp, .hb"), { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1, delay: d + 0.4 });
    gsap.from(q(".stg"), { clipPath: "inset(14% 10% 0% 10% round 32px)", duration: 1.5, ease: "expo.inOut", delay: d + 0.5 });
    gsap.from(q('.sl[data-i="0"] .sbw'), { y: 120, duration: 1.4, ease: "expo.out", delay: d + 0.9 });
    gsap.from(q('.sl[data-i="0"] .sph'), { y: 200, duration: 1.4, ease: "expo.out", delay: d + 1.05 });
    gsap.from(q(".ht"), { y: 16, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: d + 1.1 });
    gsap.to(q(".glow"), { x: (i) => (i ? -80 : 90), y: (i) => (i ? 60 : -40), scale: 1.12, duration: 7, yoyo: true, repeat: -1, ease: "sine.inOut" });
    gsap.to(q(".mq"), { xPercent: -50, duration: 40, repeat: -1, ease: "none" });
    gsap.to(q(".pulse"), { opacity: 0.3, duration: 0.9, yoyo: true, repeat: -1, ease: "sine.inOut" });
    q(".hh").forEach((h) => { if (h.closest(".hero")) return; const w = h.querySelectorAll(".bw"); if (scrolls) blurIn(w, { scrollTrigger: { trigger: h, start: "top 85%" } }); else blurIn(w, { delay: 2.3 }); });
    q(".sub").forEach((s) => { if (scrolls) gsap.from(s, { y: 20, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 86%" } }); else gsap.from(s, { y: 20, opacity: 0, duration: 1, ease: "expo.out", delay: 2.4 }); });
    reveal(".pills > *", ".pills", { y: 16 });
    reveal(".tile", ".tiles");
    reveal(".ctabar", ".ctabar");
    reveal(".wc", ".wgrid", { y: 60 });
    reveal(".sn", ".soon", { y: 30 });
    reveal(".reel", ".rtrack", { x: 60, y: 0 });
    reveal(".ig", ".igrid");
    reveal(".step", ".step");
    reveal(".tm", ".team");
    reveal(".pick > *", ".pick", { y: 14 });
    reveal(".stack", ".stack");
    reveal(".post", ".post");
    reveal(".fqi", ".fq", { y: 20 });
    reveal(".band", ".band", { y: 60 });
    if (scrolls) gsap.fromTo(q(".route"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: one(".route"), start: "top 85%", end: "top 40%", scrub: 1 } });
    else gsap.fromTo(q(".route"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, delay: 2.4, ease: "power3.inOut" });
    const counts = q(".count");
    const runCount = () => counts.forEach((c) => { const to = +(c.getAttribute("data-to") || 0), o = { v: 0 }; gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => { c.textContent = String(Math.round(o.v)); } }); });
    if (scrolls && counts.length) ScrollTrigger.create({ trigger: one(".stats"), start: "top 85%", once: true, onEnter: runCount });
    else { const t = setTimeout(runCount, 2400); offs.push(() => clearTimeout(t)); }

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

  return (
    <>
<div ref={root} className="pg pg-main" style={{ position: "relative", background: "#ffffff" }}>
{showPre && <div className="pre" style={{ position: "fixed", inset: "0", zIndex: "200", background: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "18px" }}>
<svg className="pre-cat" viewBox="0 0 100 52" style={{ width: "160px", height: "84px", overflow: "visible" }} aria-hidden="true"><path d="M23 24 L26 1 L42 12 Z" fill="#141414"></path><path d="M77 24 L74 1 L58 12 Z" fill="#141414"></path><path d="M0 52 C12 52 16 47 18 39 L18 31 C18 17 30 9 50 9 C70 9 82 17 82 31 L82 39 C84 47 88 52 100 52 Z" fill="#141414"></path><rect x="29" y="17" width="42" height="23" rx="11.5" fill="#ffffff"></rect><g className="pre-eyes"><rect x="38" y="22.5" width="6.5" height="12" rx="3.25" fill="#141414"></rect><rect x="55.5" y="22.5" width="6.5" height="12" rx="3.25" fill="#141414"></rect></g></svg>
<b className="pre-n" style={{ font: "600 56px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>0</b>
</div>}
<div className="cur hide-sm" style={{ position: "fixed", left: "0", top: "0", width: "10px", height: "10px", margin: "-5px 0 0 -5px", borderRadius: "50%", background: "#141414", pointerEvents: "none", zIndex: "150" }}></div>
<div className="curl hide-sm" style={{ position: "fixed", left: "0", top: "0", minWidth: "80px", height: "80px", margin: "-40px 0 0 -40px", borderRadius: "999px", background: "#141414", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 14px", boxSizing: "border-box", font: "600 14px var(--font-inter), sans-serif", pointerEvents: "none", zIndex: "151", transform: "scale(0)" }}>View</div>
<header className="hdr" style={{ position: "absolute", top: "0", left: "0", right: "0", zIndex: "20", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px clamp(18px,4vw,56px)" }}>
<Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit" style={{ height: "26px", width: "auto" }} />
<div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", fontWeight: "500" }}>
<span className="hide-sm" style={{ display: "flex", alignItems: "center", gap: "8px", border: "1px solid #e6e6e6", borderRadius: "999px", padding: "8px 14px", background: "rgba(255,255,255,0.7)" }}><span className="pulse" style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#2fbf71" }}></span>Taking new projects</span>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 18px", minHeight: "42px", display: "inline-flex", alignItems: "center", fontWeight: "600" }}>Start a project</A>
</div>
</header>
<section className="hero" style={{ position: "relative", padding: "180px clamp(18px,4vw,56px) 70px", overflow: "hidden", textAlign: "center" }}>
<div className="glow" style={{ position: "absolute", width: "640px", height: "640px", borderRadius: "50%", background: "#cfe5ff", left: "-220px", top: "40px", filter: "blur(90px)", opacity: "0.75" }}></div>
<div className="glow" style={{ position: "absolute", width: "600px", height: "600px", borderRadius: "50%", background: "#e4dcff", right: "-200px", top: "120px", filter: "blur(90px)", opacity: "0.75" }}></div>
<div style={{ position: "relative", maxWidth: "1080px", margin: "0 auto" }}>
<p className="hk" style={{ margin: "0 0 26px", display: "inline-flex", gap: "10px", alignItems: "center", fontSize: "14px", color: "#3f3f3f", background: "rgba(255,255,255,0.75)", border: "1px solid #e6e6e6", borderRadius: "999px", padding: "7px 16px" }}>Digital growth &amp; creative studio</p>
<h1 className="hh" style={{ fontSize: "clamp(50px,7.6vw,118px)", lineHeight: "0.98", fontWeight: "600", letterSpacing: "-0.045em" }}><span className="bw">Websites,</span> <span className="bw">apps</span> <span className="bw">&amp;</span> <span className="bw">visuals</span> <span className="bw">that</span> <span className="bw">help</span> <span className="bw">you</span> <span className="bw it">grow.</span></h1>
<p className="hp" style={{ margin: "28px auto 0", maxWidth: "580px", fontSize: "clamp(17px,1.4vw,19px)", lineHeight: "1.6", color: "#3f3f3f" }}>One team for your website, app, systems, ads, videos and design. Planned together, so everything works together.</p>
<div className="hb" style={{ display: "flex", gap: "12px", justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginTop: "34px" }}>
<A href="/contact" className="mag" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px" }}>Start a project<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A>
<span style={{ display: "inline-flex", alignItems: "center", gap: "12px", marginLeft: "10px" }}>
<span style={{ display: "flex" }}><span style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#e4dcff", border: "2px solid #fff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 14px var(--font-grotesk), sans-serif" }}>N</span><span style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#ffe1d2", border: "2px solid #fff", marginLeft: "-10px", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 14px var(--font-grotesk), sans-serif" }}>H</span><span style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#d6f2e3", border: "2px solid #fff", marginLeft: "-10px", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 14px var(--font-grotesk), sans-serif" }}>F</span></span>
<span style={{ fontSize: "13px", color: "#5f5f5f", textAlign: "left", lineHeight: "1.35" }}>Built by founders<br />who still write code</span>
</span>
</div>
</div>
<div className="stw" style={{ position: "relative", marginTop: "72px", textAlign: "left" }}>
<div className="stg" id="stage-panel" role="tabpanel" aria-label="Project preview" style={{ position: "relative", height: "640px", borderRadius: "32px", background: "#fff0e8", overflow: "hidden" }}>
{heroP.map((s, $index) => (<Fragment key={$index}>
<A href={s.url} className="sl" data-i={s.i} data-bg={s.bg} data-cursor="Visit" aria-label={`Open ${s.title}`} style={{ position: "absolute", inset: "0", display: "block", opacity: s.op, visibility: s.vis }}>
<div className="sbw" style={{ position: "absolute", left: "6%", top: "64px", width: "66%", borderRadius: "14px", background: "#ffffff", boxShadow: "0 30px 70px rgba(20,20,20,0.14)", overflow: "hidden" }}>
<div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 14px", borderBottom: "1px solid #f0f0f0" }}><span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e3e3e3" }}></span><span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e3e3e3" }}></span><span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e3e3e3" }}></span><span style={{ margin: "0 auto", fontSize: "12px", color: "#5f5f5f", background: "#f4f4f4", borderRadius: "999px", padding: "4px 14px" }}>{s.host}</span></div>
<Img src={s.d} priority={s.i === "0"} alt={`${s.title} website on desktop`} style={{ width: "100%", height: "auto", display: "block" }} />
</div>
<Img className="sph" src={s.m} priority={s.i === "0"} alt={`${s.title} on a phone`} style={{ position: "absolute", right: "7%", top: "44px", height: "580px", width: "auto", filter: "drop-shadow(0 30px 40px rgba(20,20,20,0.22))" }} />
</A>
</Fragment>))}
</div>
<div className="hrow" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", marginTop: "22px", flexWrap: "wrap" }}>
<div className="htabs" role="tablist" aria-label="Projects" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
{heroP.map((s, $index) => (<Fragment key={$index}>
<button className="ht" type="button" data-i={s.i} role="tab" aria-selected={s.i === "0"} aria-controls="stage-panel" tabIndex={s.i === "0" ? 0 : -1} style={{ position: "relative", minHeight: "44px", padding: "0 16px", borderRadius: "999px", border: "0", background: s.tb, color: s.tc, font: "600 14px var(--font-inter), sans-serif", cursor: "pointer", overflow: "hidden" }}>{s.title}<span className="hbar" style={{ position: "absolute", left: "16px", right: "16px", bottom: "7px", height: "2px", borderRadius: "1px", background: "#141414", transform: "scaleX(0)", transformOrigin: "left" }}></span></button>
</Fragment>))}
</div>
<p className="hcap" style={{ margin: "0", maxWidth: "440px", fontSize: "14px", lineHeight: "1.5", color: "#5f5f5f" }}>{heroCap}</p>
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
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0", textAlign: "center" }}>
<h2 className="hh" style={{ fontSize: "clamp(30px,3.6vw,52px)", lineHeight: "1.1", fontWeight: "500", letterSpacing: "-0.03em", maxWidth: "1000px", margin: "0 auto" }}><span className="bw">Websites,</span> <span className="bw">apps</span> <span className="bw">and</span> <span className="bw">content</span> <span className="bw">that</span> <span className="bw it">actually</span> <span className="bw it">work,</span> <span className="bw it">built</span> <span className="bw it">with</span> <span className="bw it">intention.</span></h2>
<div className="pills" style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", marginTop: "30px" }}>
<span style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f1edff", color: "#5b3fd0", borderRadius: "999px", padding: "9px 18px", font: "italic 400 22px var(--font-serif), serif" }}>◇ Strategy</span>
<span style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#e8f3ff", color: "#2563c9", borderRadius: "999px", padding: "9px 18px", font: "italic 400 22px var(--font-serif), serif" }}>◇ Design</span>
<span style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#e8f8ef", color: "#17734a", borderRadius: "999px", padding: "9px 18px", font: "italic 400 22px var(--font-serif), serif" }}>◇ Code</span>
<span style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#ffeef3", color: "#b8325f", borderRadius: "999px", padding: "9px 18px", font: "italic 400 22px var(--font-serif), serif" }}>◇ Growth</span>
</div>
<div className="stats" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", maxWidth: "1000px", margin: "60px auto 0" }}>
{stats.map((s, $index) => (<Fragment key={$index}>
<div style={{ padding: "10px 20px" }}><b className="count" data-to={s.v} style={{ display: "block", font: "600 clamp(52px,6vw,84px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.05em" }}>{s.v}</b><span style={{ display: "block", marginTop: "10px", fontSize: "14px", color: "#5f5f5f" }}>{s.k}</span></div>
</Fragment>))}
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="shd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px 60px", flexWrap: "wrap", marginBottom: "52px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em", maxWidth: "760px" }}><span className="bw">One</span> <span className="bw">team,</span> <span className="bw it">the</span> <span className="bw it">whole</span> <span className="bw it">job.</span></h2>
<p className="sub" style={{ margin: "0", maxWidth: "400px", fontSize: "16px", lineHeight: "1.6", color: "#5f5f5f" }}>Website, app, systems, ads, video and design, without five different vendors.</p>
</div>
<div className="tiles" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: "14px" }}>
{services.map((s, $index) => (<Fragment key={$index}>
<div className="tile" style={{ background: s.bg, borderRadius: "20px", padding: "22px", minHeight: "190px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: s.fg }}>
<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={s.fg} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={s.icon}></path></svg>
<div><h3 style={{ fontSize: "21px", fontWeight: "600", lineHeight: "1.15", letterSpacing: "-0.02em", color: s.fg }}>{s.name}</h3><p style={{ margin: "8px 0 0", fontSize: "14px", lineHeight: "1.5", color: "#3f3f3f" }}>{s.text}</p></div>
</div>
</Fragment>))}
<A href="/contact" className="tile" style={{ background: "#141414", borderRadius: "20px", padding: "22px", minHeight: "190px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#ffffff", textDecoration: "none" }}><span style={{ fontSize: "14px", color: "#bdbdbd" }}>Not sure what you need?</span><span style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "12px" }}><b style={{ font: "600 22px/1.15 var(--font-grotesk), sans-serif" }}>Tell us the goal. We'll plan the rest.</b><span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#ffffff", color: "#141414", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></span></A>
</div>
<div className="ctabar" style={{ marginTop: "14px", background: "#141414", color: "#ffffff", borderRadius: "20px", padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
<b style={{ font: "600 20px/1.3 var(--font-grotesk), sans-serif" }}>See our work in action.<br /><span style={{ fontWeight: "400", color: "#bdbdbd" }}>Start your project with us.</span></b>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}><A href="/work" className="mag" style={{ background: "#ffffff", color: "#141414", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px", boxShadow: "inset 0 0 0 1px #dcdcdc" }}>See our work<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A><A href="/contact" className="mag" style={{ background: "#ffffff", color: "#141414", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px", boxShadow: "inset 0 0 0 1px #dcdcdc" }}>Start a project<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A></div>
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="shd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px 60px", flexWrap: "wrap", marginBottom: "52px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em", maxWidth: "760px" }}><span className="bw">Work</span> <span className="bw">we're</span> <span className="bw it">proud</span> <span className="bw it">of.</span></h2>
<p className="sub" style={{ margin: "0", maxWidth: "400px", fontSize: "16px", lineHeight: "1.6", color: "#5f5f5f" }}>Live websites and apps we have built. Tap any project to open it.</p>
</div>
<div className="wgrid two" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "48px 22px" }}>
{work.map((w, $index) => (<Fragment key={$index}>
<A href={w.url} className="wc" data-cursor="Visit" style={{ textDecoration: "none", color: "#141414", display: "flex", flexDirection: "column", gap: "14px" }}>
<div className="wimg" style={{ height: "460px", borderRadius: "24px", background: w.bg, overflow: "hidden", position: "relative" }}>
<Img className="wd" src={w.d} alt={`${w.title} website on a laptop screen`} style={{ position: "absolute", left: "40px", top: "44px", width: "760px", height: "auto", borderRadius: "12px", boxShadow: "0 24px 50px rgba(20,20,20,0.14)" }} />
<Img className="wm" src={w.m} alt={`${w.title} on a phone`} style={{ position: "absolute", right: "30px", top: "70px", width: "190px", height: "auto", filter: "drop-shadow(0 24px 30px rgba(20,20,20,0.22))" }} />
</div>
<span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}><h3 style={{ fontSize: "24px", fontWeight: "600", letterSpacing: "-0.02em" }}>{w.title}</h3><span style={{ fontSize: "13px", color: "#5f5f5f", whiteSpace: "nowrap" }}>{w.host} ↗</span></span>
<p style={{ margin: "-6px 0 0", fontSize: "15px", lineHeight: "1.55", color: "#5f5f5f", maxWidth: "560px" }}>{w.desc}</p>
<span style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={{ fontSize: "13px", border: "1px solid #e0e0e0", borderRadius: "999px", padding: "4px 12px", color: "#3f3f3f" }}>{w.t1}</span><span style={{ fontSize: "13px", border: "1px solid #e0e0e0", borderRadius: "999px", padding: "4px 12px", color: "#3f3f3f" }}>{w.t2}</span></span>
</A>
</Fragment>))}
</div>
<div className="soon two" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: "22px", marginTop: "56px" }}>
{comingSoon.map((c, $index) => (<Fragment key={$index}><div className="sn" style={{ borderRadius: "24px", background: "#f6f6f6", padding: "30px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", position: "relative", overflow: "hidden" }}>
<span><span style={{ fontSize: "13px", color: "#5f5f5f" }}>Our next product</span><b style={{ display: "block", marginTop: "6px", font: "600 30px/1.1 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em" }}>{c.title}</b><span style={{ display: "block", marginTop: "6px", font: "italic 400 22px var(--font-serif), serif", color: "#3f3f3f" }}>{c.line}</span></span>
<span style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "600", background: "#ffffff", borderRadius: "999px", padding: "8px 14px", boxShadow: "inset 0 0 0 1px #e0e0e0" }}><span className="pulse" style={{ width: "8px", height: "8px", borderRadius: "50%", background: SOON_DOT[$index % 2] }}></span>Coming soon</span>
</div></Fragment>))}
</div>
<div style={{ textAlign: "center", marginTop: "48px" }}><A href="/work" className="mag" style={{ background: "#ffffff", color: "#141414", textDecoration: "none", borderRadius: "999px", padding: "6px 6px 6px 22px", minHeight: "48px", boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: "14px", fontWeight: "600", fontSize: "15px", boxShadow: "inset 0 0 0 1px #dcdcdc" }}>See all projects<span style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>↗</span></A></div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0", paddingLeft: "0", paddingRight: "0", overflow: "hidden" }}>
<div style={{ padding: "0 clamp(18px,4vw,56px)", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "44px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em" }}><span className="bw">Made</span> <span className="bw">for</span> <span className="bw it">the</span> <span className="bw it">phone.</span></h2>
<div style={{ display: "flex", gap: "10px" }}><button className="rp" aria-label="Previous reel" style={{ width: "50px", height: "50px", borderRadius: "50%", border: "1px solid #dcdcdc", background: "#fff", fontSize: "18px", cursor: "pointer" }}>←</button><button className="rn" aria-label="Next reel" style={{ width: "50px", height: "50px", borderRadius: "50%", border: "0", background: "#141414", color: "#fff", fontSize: "18px", cursor: "pointer" }}>→</button></div>
</div>
<div className="rtrack" style={{ display: "flex", gap: "18px", padding: "0 clamp(18px,4vw,56px)", width: "max-content" }}>
{phones.map((r, $index) => (<Fragment key={$index}>
<A href={r.url} className="reel" data-cursor="Visit" style={{ flex: "none", width: "250px", textDecoration: "none", color: "#141414", display: "flex", flexDirection: "column", gap: "12px" }}>
<span style={{ display: "flex", justifyContent: "center", borderRadius: "26px", background: r.bg, padding: "26px 0 0", overflow: "hidden", height: "440px", boxSizing: "border-box" }}><Img src={r.m} alt={`${r.title} on a phone`} style={{ width: "78%", height: "auto", display: "block", alignSelf: "flex-start", filter: "drop-shadow(0 18px 24px rgba(20,20,20,0.18))" }} /></span>
<span><b style={{ display: "block", fontSize: "16px" }}>{r.title}</b><span style={{ fontSize: "13px", color: "#5f5f5f" }}>{r.t1}</span></span>
</A>
</Fragment>))}
</div>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "44px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em" }}><span className="bw">On</span> <span className="bw it">Instagram.</span></h2>
<A href="https://www.instagram.com/codifykit/" style={{ fontWeight: "600", textDecoration: "none", borderBottom: "1.5px solid #141414", paddingBottom: "3px" }}>Follow @codifykit ↗</A>
</div>
<div className="igrid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "20px" }}>
{igposts.map((p, $index) => (<Fragment key={$index}>
<A href={p.link} className="ig" data-cursor="Open" style={{ border: "1px solid #dbdbdb", borderRadius: "12px", background: "#ffffff", overflow: "hidden", display: "flex", flexDirection: "column", textDecoration: "none", color: "#141414" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 14px" }}><span style={{ width: "34px", height: "34px", borderRadius: "50%", border: "1px solid #dbdbdb", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Img src="/assets/brand/codifykit-icon-black.svg" alt="" style={{ width: "16px", height: "16px" }} /></span><span style={{ flex: "1", minWidth: "0" }}><b style={{ display: "block", fontSize: "14px" }}>codifykit</b><span style={{ fontSize: "12px", color: "#737373" }}>{p.place}</span></span><span style={{ fontSize: "13px", fontWeight: "600", border: "1px solid #dbdbdb", borderRadius: "8px", padding: "6px 12px" }}>View profile</span></div>
<div style={{ aspectRatio: "4/5", background: p.bg, overflow: "hidden" }}><Img className="igi" src={p.img} alt={p.alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div>
<div style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: "8px" }}><span style={{ fontSize: "14px", fontWeight: "600", color: "#0a66c2" }}>View more on Instagram</span><span style={{ fontSize: "14px", lineHeight: "1.45" }}><b>codifykit</b> {p.cap}</span></div>
</A>
</Fragment>))}
</div>
<p style={{ margin: "16px 0 0", fontSize: "13px", color: "#8a8a8a" }}>Latest posts from @codifykit.</p>
</section>
<section style={{ padding: "clamp(90px,10vw,150px) clamp(18px,4vw,56px) 0" }}>
<div className="shd" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px 60px", flexWrap: "wrap", marginBottom: "52px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em", maxWidth: "760px" }}><span className="bw">Strategy</span> <span className="bw">first,</span> <span className="bw it">then</span> <span className="bw it">we</span> <span className="bw it">build.</span></h2>
</div>
<div style={{ height: "1px", background: "#ececec", position: "relative", marginBottom: "30px" }} className="hide-sm"><div className="route" style={{ position: "absolute", inset: "0", background: "#141414", transformOrigin: "0 50%" }}></div></div>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: "16px" }}>
{steps.map((p, $index) => (<Fragment key={$index}>
<div className="step" style={{ border: "1px solid #ececec", borderRadius: "20px", padding: "22px", display: "flex", flexDirection: "column", gap: "40px" }}>
<span style={{ font: "italic 400 34px/1 var(--font-serif), serif", color: "#8a8a8a" }}>{p.n}</span>
<div><h3 style={{ fontSize: "24px", fontWeight: "600", letterSpacing: "-0.02em" }}>{p.name}</h3><p style={{ margin: "8px 0 0", fontSize: "14px", lineHeight: "1.5", color: "#5f5f5f" }}>{p.text}</p></div>
</div>
</Fragment>))}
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
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "44px" }}>
<h2 className="hh" style={{ fontSize: "clamp(40px,5vw,76px)", lineHeight: "1.02", fontWeight: "600", letterSpacing: "-0.035em" }}><span className="bw">Notes</span> <span className="bw">on</span> <span className="bw it">growing</span> <span className="bw it">online.</span></h2>
<A href="/blog" style={{ fontWeight: "600", textDecoration: "none", borderBottom: "1.5px solid #141414", paddingBottom: "3px" }}>All articles →</A>
</div>
<div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "22px" }}>
{posts.map((b, $index) => (<Fragment key={$index}>
<A href={b.href} className="post" style={{ textDecoration: "none", color: "#141414", display: "flex", flexDirection: "column", gap: "14px" }}>
<div style={{ aspectRatio: "4/3", borderRadius: "22px", background: b.bg, position: "relative", overflow: "hidden", display: "flex", alignItems: "flex-end", padding: "24px", boxSizing: "border-box" }}><span style={{ font: "italic 400 48px/1 var(--font-serif), serif", color: b.fg }}>{b.tag}</span>{b.cover && <Img src={b.cover} alt={b.title} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} />}</div>
<span style={{ fontSize: "14px", color: "#5f5f5f" }}>{b.date} · {b.read} min read</span>
<h3 style={{ fontSize: "23px", lineHeight: "1.2", fontWeight: "600", letterSpacing: "-0.02em" }}>{b.title}</h3>
</A>
</Fragment>))}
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
<div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14px" }}><b style={{ fontSize: "14px", marginBottom: "4px" }}>Pages</b><A href="/work" style={{ textDecoration: "none", color: "#5f5f5f" }}>Work</A><A href="/about" style={{ textDecoration: "none", color: "#5f5f5f" }}>About</A><A href="/reels" style={{ textDecoration: "none", color: "#5f5f5f" }}>Reels</A><A href="/blog" style={{ textDecoration: "none", color: "#5f5f5f" }}>Blog</A><A href="/contact" style={{ textDecoration: "none", color: "#5f5f5f" }}>Contact</A><A href="/admin" rel="nofollow" style={{ textDecoration: "none", color: "#5f5f5f" }}>Admin</A></div>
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
