"use client";
// Work. Ported from reference/design/Work.dc.html (filter tabs fade the cards out and in).
import { Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion, pageZoom } from "@/lib/gsap";
import { TINTS, type ComingSoon, type Project } from "@/lib/content";
import "@/styles/work.css";

type Item = { title: string; kind: string; tag: string; url?: string; host?: string; text: string; bg: string; d?: string; m?: string; soon?: boolean; app?: boolean };
const spans = ["span 7", "span 5", "span 5", "span 7", "span 6", "span 6", "span 6", "span 6"];
const hs = ["560px", "560px", "560px", "560px", "520px", "520px", "280px", "280px"];

export default function WorkView({ projects, comingSoon }: { projects: Project[]; comingSoon: ComingSoon[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [f, setF] = useState("All");
  const all: Item[] = [
    ...projects.map((p) => ({
      title: p.title, kind: p.kind, tag: p.tag, url: p.caseStudy ? "/work/" + p.slug : p.url,
      host: p.caseStudy ? "Case study →" : p.kind === "App" ? "Install page ↗" : "Live site ↗",
      text: p.workText, bg: TINTS[p.tint][0], d: p.desktop, m: p.phone,
    })),
    ...comingSoon.map((c) => ({ title: c.title, kind: "Coming soon", tag: "Coming soon", text: "Our next product. More soon.", bg: "#f4f4f4", soon: true })),
  ];
  const kinds = ["All", ...Array.from(new Set(all.map((p) => p.kind)))];
  const vis = all.filter((p) => f === "All" || p.kind === f);
  const tabs = kinds.map((l) => ({ label: l, n: String(l === "All" ? all.length : all.filter((p) => p.kind === l).length), on: l === f, off: l !== f, pick: () => pick(l) }));
  const items = all.map((p, i) => {
    const k = vis.indexOf(p), show = k >= 0;
    return { ...p, site: !p.app && !p.soon, app: !!p.app, soon: !!p.soon, real: !p.soon, disp: show ? "flex" : "none", span: f === "All" ? spans[i % spans.length] : show ? spans[k % spans.length] : "span 6", h: f === "All" ? hs[i % hs.length] : show ? hs[k % hs.length] : "480px" };
  });

  // Switching a filter: the current cards fade out, the layout changes while nothing is visible,
  // then the matching cards rise in. Clicking again mid-way simply restarts from a clean state.
  function pick(l: string) {
    if (l === f) return;
    const cards = () => Array.from(root.current?.querySelectorAll<HTMLElement>(".wk") || []);
    const wk = cards();
    if (reducedMotion() || !wk.length) { setF(l); return; }
    gsap.killTweensOf(wk);
    gsap.to(wk, {
      opacity: 0, y: 12, duration: 0.2, ease: "power2.in", overwrite: true,
      onComplete: () => {
        flushSync(() => setF(l));
        const now = cards().filter((c) => c.style.display !== "none");
        gsap.set(cards(), { clearProps: "transform,opacity" });
        gsap.fromTo(now, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.05, overwrite: true, clearProps: "transform,opacity" });
      },
    });
  }

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (!reducedMotion()) gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".sub"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 }, 0.4)
      .from(q(".tabs"), { scaleX: 0.2, opacity: 0, transformOrigin: "100% 50%", duration: 1, ease: "expo.out" }, 0.5)
      .from(q(".wk"), { y: 140, duration: 1.3, stagger: 0.08 }, 0.5);
    const b = el.querySelector(".badge"), grid = el.querySelector(".grid");
    if (!b || !grid) return;
    const bx = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), by = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
    const mv = (e: PointerEvent) => { const z = pageZoom(); bx(e.clientX / z); by(e.clientY / z); };
    const over = (e: Event) => { const card = (e.target as Element).closest(".wk[href]"); if (card) b.innerHTML = card.getAttribute("href")!.startsWith("/") ? "View<br>case study" : "Visit<br>live site"; gsap.to(b, { scale: card ? 1 : 0, duration: 0.4, ease: card ? "expo.out" : "power2.in", overwrite: "auto" }); };
    const leave = () => gsap.to(b, { scale: 0, duration: 0.3 });
    window.addEventListener("pointermove", mv); grid.addEventListener("mouseover", over); grid.addEventListener("mouseleave", leave);
    return () => { window.removeEventListener("pointermove", mv); grid.removeEventListener("mouseover", over); grid.removeEventListener("mouseleave", leave); };
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-work" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px" }}>
<div className="badge" style={{ position: "fixed", left: "0", top: "0", width: "110px", height: "110px", margin: "-55px 0 0 -55px", borderRadius: "50%", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", font: "600 14px/1.2 var(--font-inter), sans-serif", pointerEvents: "none", zIndex: "50", transform: "scale(0)" }}>View<br />case study</div>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<A href="/contact" style={{ textDecoration: "none", background: "#141414", color: "#fff", borderRadius: "999px", padding: "0 20px", minHeight: "44px", display: "inline-flex", alignItems: "center", fontWeight: "600", fontSize: "14px" }}>Start a project</A>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(60px,8vw,110px) clamp(18px,4vw,56px) 44px" }}>
<h1 className="hd" style={{ fontSize: "clamp(64px,12vw,210px)", lineHeight: "0.85", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>Selected</span> <span className="w it" style={{ display: "inline-block" }}>work</span></h1>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "24px", flexWrap: "wrap", marginTop: "36px" }}>
<p className="sub" style={{ margin: "0", maxWidth: "520px", fontSize: "18px", lineHeight: "1.6", color: "#3f3f3f" }}>Live websites and Android and iOS apps we have built. Tap any project to open it.</p>
<div className="tabs" role="tablist" aria-label="Filter projects" style={{ display: "flex", gap: "8px", flexWrap: "wrap", background: "#f2f2f2", padding: "6px", borderRadius: "999px" }}>
{tabs.map((t, $index) => (<Fragment key={$index}>
{t.on && (<><button role="tab" aria-selected="true" onClick={t.pick} style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label} <span style={{ opacity: "0.6" }}>{t.n}</span></button></>)}
{t.off && (<><button role="tab" aria-selected="false" onClick={t.pick} style={{ minHeight: "44px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label} <span style={{ opacity: "0.5" }}>{t.n}</span></button></>)}
</Fragment>))}
</div>
</div>
</section>
<section className="grid" style={{ padding: "0 clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: "36px 22px", alignItems: "start" }}>
{items.map((p, $index) => (<Fragment key={$index}>
<A href={p.url} className="wk" data-k={p.kind} style={{ gridColumn: p.span, display: p.disp, flexDirection: "column", gap: "16px", textDecoration: "none", color: "#141414" }}>
<div style={{ height: p.h, borderRadius: "32px", background: p.bg, overflow: "hidden", position: "relative" }}>
{p.site && (<><Img className="art" src={p.d} alt={`${p.title} website, home screen`} style={{ position: "absolute", left: "44px", top: "70px", width: "900px", height: "auto", borderRadius: "14px", boxShadow: "0 26px 50px rgba(20,20,20,0.14)" }} /><Img className="art2" src={p.m} alt={`${p.title} on a phone`} style={{ position: "absolute", right: "34px", top: "96px", width: "210px", height: "auto", filter: "drop-shadow(0 24px 30px rgba(20,20,20,0.22))" }} /></>)}
{p.app && (<><Img className="art" src={p.m} alt={`${p.title} app screens`} style={{ position: "absolute", left: "0", right: "0", margin: "0 auto", bottom: "0", height: "90%", width: "auto" }} /></>)}
{p.soon && (<><div style={{ position: "absolute", inset: "0", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 40px" }}><b style={{ font: "600 clamp(40px,4vw,64px)/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>{p.title}</b><span style={{ marginTop: "12px", font: "italic 400 26px var(--font-serif), serif", color: "#3f3f3f" }}>{p.text}</span></div></>)}
<span style={{ position: "absolute", top: "18px", left: "18px", background: "#ffffff", borderRadius: "999px", padding: "6px 14px", fontSize: "13px", fontWeight: "600" }}>{p.tag}</span>
</div>
{p.real && (<><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px" }}><h2 style={{ fontSize: "clamp(26px,2.4vw,36px)", fontWeight: "600" }}>{p.title}</h2><span style={{ fontSize: "13px", color: "#5f5f5f", whiteSpace: "nowrap" }}>{p.host}</span></div>
<p style={{ margin: "-8px 0 0", fontSize: "15px", lineHeight: "1.55", color: "#5f5f5f" }}>{p.text}</p></>)}
</A>
</Fragment>))}
</section>

</div>
    </>
  );
}
