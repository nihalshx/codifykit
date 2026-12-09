"use client";
// Contact. Ported from reference/design/Contact.dc.html: a 3-step form that opens WhatsApp prefilled.
import { Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import A from "@/components/A";
import Img from "@/components/Img";
import { gsap, useGSAP, reducedMotion } from "@/lib/gsap";
import { CONTACT_FORM } from "@/lib/content";
import { SITE } from "@/lib/site";
import "@/styles/contact.css";

const REACH = [
  { k: "Email", v: SITE.email, href: "mailto:" + SITE.email, bg: "#e7e1ff", icon: "M3 6h18v12H3zM3 7l9 6 9-6" },
  { k: "Phone & WhatsApp", v: SITE.phone, href: SITE.wa, bg: "#c9f2dc", icon: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" },
];
const SOCIAL = [
  { k: "Instagram", v: "@codifykit", href: SITE.instagram, bg: "#ffd6e3", icon: "M4 4h16v16H4zM12 8a4 4 0 100 8 4 4 0 000-8M17 7h.01" },
  { k: "LinkedIn", v: "company/codifykit", href: SITE.linkedin, bg: "#d6ebff", icon: "M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4M11 9h4v2c1-1.5 2.5-2 4-2 2 0 3 1.5 3 4v7h-4v-6c0-1.5-.5-2-1.5-2S15 13 15 14v6h-4z" },
  { k: "YouTube", v: "@codifykit", href: SITE.youtube, bg: "#ffdcc8", icon: "M3 7c0-1.5 1-2.5 2.5-2.5h13C20 4.5 21 5.5 21 7v10c0 1.5-1 2.5-2.5 2.5h-13C4 19.5 3 18.5 3 17zM10 9l5 3-5 3z" },
];
const STEPS = ["What you need", "When and budget", "About you"];

export default function ContactView() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [need, setNeed] = useState<string[]>(["Website"]);
  const [time, setTime] = useState("This month");
  const [budget, setBudget] = useState("Not sure yet");
  const [form, setForm] = useState({ name: "", contact: "", note: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const f = { name: form.name.trim(), contact: form.contact.trim(), note: form.note.trim() };
  const msg = ["Hi Codifykit!" + (f.name ? " I am " + f.name + "." : ""), "I need: " + need.join(", ") + ".", "Timeline: " + time + ".", "Budget: " + budget + ".", f.note ? "Details: " + f.note : "", f.contact ? "Reply to: " + f.contact : ""].filter(Boolean).join("\n");
  const waLink = "https://wa.me/" + SITE.whatsappNumber + "?text=" + encodeURIComponent(msg);
  const mailLink = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("New project enquiry") + "&body=" + encodeURIComponent(msg);

  const reach = REACH, social = SOCIAL;
  const steps = STEPS.map((label, k) => { const on = step === k + 1, past = step > k + 1; return { n: past ? "✓" : String(k + 1), label, on, bg: on ? "#ffffff" : "#262626", fg: on ? "#141414" : past ? "#ffffff" : "#9a9a9a", nb: on ? "#141414" : past ? "#c9f2dc" : "#3a3a3a", nf: on ? "#ffffff" : past ? "#141414" : "#c9c9c9" }; });
  const showPv = step < 3;
  const s1 = step === 1, s2 = step === 2, s3 = step === 3, s4 = step === 4;
  const needs = CONTACT_FORM.needs.map((l) => ({ label: l, on: need.includes(l), off: !need.includes(l), pick: () => setNeed(need.includes(l) ? need.filter((x) => x !== l) : need.concat(l)) }));
  const times = CONTACT_FORM.timelines.map((l) => ({ label: l, on: time === l, off: time !== l, pick: () => setTime(l) }));
  const budgets = CONTACT_FORM.budgets.map((l) => ({ label: l, on: budget === l, off: budget !== l, pick: () => setBudget(l) }));
  const backVis = step > 1 && step < 4 ? ("visible" as const) : ("hidden" as const);
  const nextLabel = step === 3 ? "Send on WhatsApp →" : step === 4 ? "Start over" : "Next →";
  const $ = (s: string) => Array.from(root.current?.querySelectorAll<HTMLElement>(s) || []);

  function go(n: number) {
    const dir = n > step ? 1 : -1;
    if (reducedMotion()) { setStep(n); return; }
    gsap.to($(".stepc"), { x: -60 * dir, opacity: 0, duration: 0.22, ease: "power2.in", onComplete: () => {
      flushSync(() => setStep(n));
      gsap.fromTo($(".stepc"), { x: 60 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "expo.out" });
      gsap.from($(".stepc button"), { y: 16, opacity: 0, duration: 0.6, ease: "expo.out", stagger: 0.03 });
      if (n === 4) gsap.from($(".done > *"), { y: 30, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 });
    } });
  }
  function send() {
    window.open(waLink, "_blank", "noopener");
    // Keep a copy of the enquiry (D1 `enquiries`). Never blocks WhatsApp from opening.
    fetch("/api/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, needs: need, timeline: time, budget }), keepalive: true }).catch(() => {});
    go(4);
  }
  const back = () => go(step - 1);
  const next = () => (step === 3 ? send() : go(step === 4 ? 1 : step + 1));

  useGSAP(() => {
    const el = root.current!;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    el.classList.add("ready");
    if (reducedMotion()) return;
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(q(".hd .w"), { opacity: 0, filter: "blur(14px)", y: 18, duration: 1.1, ease: "power3.out", stagger: 0.07 })
      .from(q(".sub"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: 1 }, 0.4)
      .from(q(".card"), { y: 160, opacity: 0, duration: 1.3 }, 0.3)
      .from(q(".rr, .rs"), { y: 80, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, clearProps: "transform,opacity" }, 0.5)
      .from(q(".sg button"), { y: 20, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0.9);
    gsap.to(q(".pulse"), { scale: 1.7, opacity: 0.4, duration: 0.9, yoyo: true, repeat: -1 });
  }, { scope: root });

  return (
    <>
<div ref={root} className="pgroot pg-contact" style={{ position: "relative", isolation: "isolate", overflowX: "clip", paddingBottom: "150px", overflow: "hidden" }}>
<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px clamp(18px,4vw,56px)" }}>
<A href="/"><Img src="/assets/brand/codifykit-logo-black.svg" priority alt="Codifykit home" style={{ height: "28px", width: "auto" }} /></A>
<span style={{ display: "flex", alignItems: "center", gap: "8px", background: "#f2f2f2", borderRadius: "999px", padding: "8px 14px", fontSize: "14px" }}><span className="pulse" style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#2fbf71" }}></span>We usually reply within a day</span>
</header>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", left: "-220px", top: "-160px", width: "620px", height: "620px", borderRadius: "50%", background: "#cfe5ff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<div aria-hidden="true" className="pglow" style={{ position: "absolute", right: "-200px", top: "-60px", width: "560px", height: "560px", borderRadius: "50%", background: "#e4dcff", filter: "blur(90px)", opacity: "0.65", zIndex: "-1", pointerEvents: "none" }}></div>
<section style={{ padding: "clamp(40px,5vw,80px) clamp(18px,4vw,56px) clamp(30px,4vw,50px)", display: "flex", justifyContent: "space-between", alignItems: "end", gap: "30px", flexWrap: "wrap" }}>
<h1 className="hd" style={{ fontSize: "clamp(50px,8.6vw,150px)", lineHeight: "0.88", fontWeight: "600" }}><span className="w" style={{ display: "inline-block" }}>Let's</span> <span className="w" style={{ display: "inline-block" }}>build</span> <span className="w" style={{ display: "inline-block" }}>something</span> <span className="w" style={{ display: "inline-block" }}>worth</span> <span className="w it" style={{ display: "inline-block" }}>growing.</span></h1>
<p className="sub" style={{ margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#3f3f3f", maxWidth: "380px" }}>Tell us about your business, your project or your college brief. We reply with a plan and a price.</p>
</section>
<section className="cg" style={{ padding: "0 clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "18px", alignItems: "start" }}>
<div className="card" style={{ position: "relative", borderRadius: "36px", background: "#141414", color: "#ffffff", padding: "clamp(22px,3vw,44px)" }}>
<div className="stt" style={{ display: "flex", gap: "6px", marginBottom: "30px", flexWrap: "wrap" }}>
{steps.map((d, $index) => (<Fragment key={$index}>
<span aria-current={d.on ? "step" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: "8px", borderRadius: "999px", padding: "6px 14px 6px 6px", fontSize: "14px", fontWeight: "600", background: d.bg, color: d.fg, transition: "background 0.4s, color 0.4s" }}><span style={{ width: "28px", height: "28px", borderRadius: "50%", background: d.nb, color: d.nf, display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 13px var(--font-grotesk), sans-serif" }}>{d.n}</span>{d.label}</span>
</Fragment>))}
</div>
<div className="stepc" aria-live="polite">
{s1 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700" }}>What do you need?</h2>
<p style={{ margin: "8px 0 20px", color: "#b5b5b5", fontSize: "15px" }}>Pick as many as you like.</p>
<div className="sg" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
{needs.map((n, $index) => (<Fragment key={$index}>
{n.on && (<><button type="button" onClick={n.pick} aria-pressed="true" style={{ minHeight: "52px", padding: "0 20px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 16px var(--font-inter), sans-serif", cursor: "pointer" }}>✓ {n.label}</button></>)}
{n.off && (<><button type="button" onClick={n.pick} aria-pressed="false" style={{ minHeight: "52px", padding: "0 20px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 16px var(--font-inter), sans-serif", cursor: "pointer" }}>{n.label}</button></>)}
</Fragment>))}
</div>
</>)}
{s2 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700" }}>When and how much?</h2>
<p style={{ margin: "8px 0 18px", color: "#b5b5b5", fontSize: "15px" }}>A rough idea helps us suggest the right package.</p>
<span style={{ fontSize: "14px", fontWeight: "600", color: "#b5b5b5" }}>Timeline</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "10px 0 22px" }}>
{times.map((t, $index) => (<Fragment key={$index}>
{t.on && (<><button type="button" onClick={t.pick} aria-pressed="true" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
{t.off && (<><button type="button" onClick={t.pick} aria-pressed="false" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
</Fragment>))}
</div>
<span style={{ fontSize: "14px", fontWeight: "600", color: "#b5b5b5" }}>Budget</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
{budgets.map((b, $index) => (<Fragment key={$index}>
{b.on && (<><button type="button" onClick={b.pick} aria-pressed="true" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{b.label}</button></>)}
{b.off && (<><button type="button" onClick={b.pick} aria-pressed="false" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{b.label}</button></>)}
</Fragment>))}
</div>
</>)}
{s3 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700", marginBottom: "18px" }}>Last bit: who are you?</h2>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>Your name<input className="fi fn" name="name" autoComplete="name" value={form.name} onChange={set("name")} placeholder="Full name" /></label>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>WhatsApp or email<input className="fi fc" name="contact" value={form.contact} onChange={set("contact")} placeholder="So we can reply" /></label>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>Anything else?<textarea className="fi fx" name="note" rows={3} value={form.note} onChange={set("note")} placeholder="Goals, links, your college brief"></textarea></label>
</div>
</>)}
{s4 && (<>
<div className="done" style={{ minHeight: "330px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "14px" }}>
<span style={{ width: "72px", height: "72px", borderRadius: "50%", background: "#c9f2dc", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span>
<h2 style={{ fontSize: "38px", fontWeight: "700" }}>WhatsApp is open.</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#c9c9c9" }}>Your message is already written there. Press send and we will reply with a plan and a price.</p>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}><A href={waLink} target="_blank" rel="noopener" style={{ minHeight: "50px", padding: "0 22px", borderRadius: "999px", background: "#25d366", color: "#ffffff", textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center" }}>Open WhatsApp again</A><A href={mailLink} style={{ minHeight: "50px", padding: "0 22px", borderRadius: "999px", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#ffffff", textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center" }}>Send by email instead</A></div>
</div>
</>)}
</div>
{showPv && (<><div className="pv" style={{ marginTop: "28px", display: "flex", flexDirection: "column", gap: "8px" }}><span style={{ fontSize: "13px", color: "#b5b5b5" }}>Your WhatsApp message so far</span><div style={{ alignSelf: "flex-start", maxWidth: "100%", boxSizing: "border-box", background: "#dcf8c6", color: "#141414", borderRadius: "6px 18px 18px 18px", padding: "12px 16px", fontSize: "14px", lineHeight: "1.55", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{msg}</div></div></>)}
<div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
<button type="button" onClick={back} style={{ minHeight: "54px", padding: "0 22px", borderRadius: "999px", border: "1.5px solid rgba(255,255,255,0.5)", background: "transparent", color: "#ffffff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer", visibility: backVis }}>← Back</button>
<button type="button" className="nb" onClick={next} style={{ minHeight: "54px", padding: "0 26px", borderRadius: "999px", border: "0", background: "#fff27a", color: "#141414", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>{nextLabel}</button>
</div>
</div>
<div className="side" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{reach.map((r, $index) => (<Fragment key={$index}>
<A href={r.href} className="rr" style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "30px", minHeight: "170px", boxSizing: "border-box", padding: "20px", borderRadius: "30px", background: r.bg, textDecoration: "none", color: "#141414" }}>
<span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={r.icon}></path></svg></span><span className="go" aria-hidden="true" style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#141414", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>↗</span></span>
<span><span style={{ display: "block", fontSize: "14px", color: "#2f2f2f" }}>{r.k}</span><b style={{ display: "block", font: "600 clamp(22px,2.2vw,32px)/1.1 var(--font-grotesk), sans-serif", letterSpacing: "-0.03em", overflowWrap: "anywhere" }}>{r.v}</b></span>
</A>
</Fragment>))}
<div className="socs" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
{social.map((r, $index) => (<Fragment key={$index}>
<A href={r.href} className="rs" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "22px", minHeight: "130px", boxSizing: "border-box", padding: "16px", borderRadius: "24px", background: "#f4f4f4", textDecoration: "none", color: "#141414" }}>
<span style={{ width: "40px", height: "40px", borderRadius: "50%", background: r.bg, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={r.icon}></path></svg></span>
<span><span style={{ display: "block", fontSize: "13px", color: "#5f5f5f" }}>{r.k}</span><b style={{ fontSize: "15px", fontWeight: "600", overflowWrap: "anywhere" }}>{r.v}</b></span>
</A>
</Fragment>))}
</div>
</div>
</section>
<section className="cg" style={{ padding: "0 clamp(18px,4vw,56px)", display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: "18px", alignItems: "start" }}>
<div className="card" style={{ position: "relative", borderRadius: "36px", background: "#141414", color: "#ffffff", padding: "clamp(22px,3vw,44px)" }}>
<div className="stt" style={{ display: "flex", gap: "6px", marginBottom: "30px", flexWrap: "wrap" }}>
{steps.map((d, $index) => (<Fragment key={$index}>
<span aria-current={d.on ? "step" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: "8px", borderRadius: "999px", padding: "6px 14px 6px 6px", fontSize: "14px", fontWeight: "600", background: d.bg, color: d.fg, transition: "background 0.4s, color 0.4s" }}><span style={{ width: "28px", height: "28px", borderRadius: "50%", background: d.nb, color: d.nf, display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 13px var(--font-grotesk), sans-serif" }}>{d.n}</span>{d.label}</span>
</Fragment>))}
</div>
<div className="stepc" aria-live="polite">
{s1 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700" }}>What do you need?</h2>
<p style={{ margin: "8px 0 20px", color: "#b5b5b5", fontSize: "15px" }}>Pick as many as you like.</p>
<div className="sg" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
{needs.map((n, $index) => (<Fragment key={$index}>
{n.on && (<><button type="button" onClick={n.pick} aria-pressed="true" style={{ minHeight: "52px", padding: "0 20px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 16px var(--font-inter), sans-serif", cursor: "pointer" }}>✓ {n.label}</button></>)}
{n.off && (<><button type="button" onClick={n.pick} aria-pressed="false" style={{ minHeight: "52px", padding: "0 20px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 16px var(--font-inter), sans-serif", cursor: "pointer" }}>{n.label}</button></>)}
</Fragment>))}
</div>
</>)}
{s2 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700" }}>When and how much?</h2>
<p style={{ margin: "8px 0 18px", color: "#b5b5b5", fontSize: "15px" }}>A rough idea helps us suggest the right package.</p>
<span style={{ fontSize: "14px", fontWeight: "600", color: "#b5b5b5" }}>Timeline</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "10px 0 22px" }}>
{times.map((t, $index) => (<Fragment key={$index}>
{t.on && (<><button type="button" onClick={t.pick} aria-pressed="true" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
{t.off && (<><button type="button" onClick={t.pick} aria-pressed="false" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{t.label}</button></>)}
</Fragment>))}
</div>
<span style={{ fontSize: "14px", fontWeight: "600", color: "#b5b5b5" }}>Budget</span>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
{budgets.map((b, $index) => (<Fragment key={$index}>
{b.on && (<><button type="button" onClick={b.pick} aria-pressed="true" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "#ffffff", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#141414", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{b.label}</button></>)}
{b.off && (<><button type="button" onClick={b.pick} aria-pressed="false" style={{ minHeight: "46px", padding: "0 18px", borderRadius: "999px", border: "0", background: "transparent", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.28)", color: "#ffffff", font: "600 14px var(--font-inter), sans-serif", cursor: "pointer" }}>{b.label}</button></>)}
</Fragment>))}
</div>
</>)}
{s3 && (<>
<h2 style={{ fontSize: "32px", fontWeight: "700", marginBottom: "18px" }}>Last bit: who are you?</h2>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>Your name<input className="fi fn" name="name" autoComplete="name" value={form.name} onChange={set("name")} placeholder="Full name" /></label>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>WhatsApp or email<input className="fi fc" name="contact" value={form.contact} onChange={set("contact")} placeholder="So we can reply" /></label>
<label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", fontWeight: "600" }}>Anything else?<textarea className="fi fx" name="note" rows={3} value={form.note} onChange={set("note")} placeholder="Goals, links, your college brief"></textarea></label>
</div>
</>)}
{s4 && (<>
<div className="done" style={{ minHeight: "330px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "14px" }}>
<span style={{ width: "72px", height: "72px", borderRadius: "50%", background: "#c9f2dc", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span>
<h2 style={{ fontSize: "38px", fontWeight: "700" }}>WhatsApp is open.</h2>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#c9c9c9" }}>Your message is already written there. Press send and we will reply with a plan and a price.</p>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}><A href={waLink} target="_blank" rel="noopener" style={{ minHeight: "50px", padding: "0 22px", borderRadius: "999px", background: "#25d366", color: "#ffffff", textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center" }}>Open WhatsApp again</A><A href={mailLink} style={{ minHeight: "50px", padding: "0 22px", borderRadius: "999px", boxShadow: "inset 0 0 0 1.5px #ffffff", color: "#ffffff", textDecoration: "none", fontWeight: "600", fontSize: "15px", display: "inline-flex", alignItems: "center" }}>Send by email instead</A></div>
</div>
</>)}
</div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginTop: "28px" }}>
<button type="button" onClick={back} style={{ minHeight: "54px", padding: "0 22px", borderRadius: "999px", border: "1.5px solid #141414", background: "transparent", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer", visibility: backVis }}>← Back</button>
<button type="button" className="nb" onClick={next} style={{ minHeight: "54px", padding: "0 26px", borderRadius: "999px", border: "0", background: "#141414", color: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>{nextLabel}</button>
</div>
</div>
</section>

</div>
    </>
  );
}
