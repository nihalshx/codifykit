"use client";
// Kit, the cat dock. A straight port of reference/design/Dock.dc.html:
// one SVG path for the pill and the cat's head, driven by a soft spring in gsap.ticker.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { DOCK } from "@/lib/content";
import { SITE } from "@/lib/site";

const LINKS: [string, string][] = [["Home", "/"], ["Work", "/work"], ["About", "/about"], ["Reels", "/reels"], ["Blog", "/blog"], ["Contact", "/contact"]];
const SAY = DOCK.lines as Record<string, string>;
const isActive = (href: string, path: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export default function Dock() {
  const path = usePathname() || "/";
  const wrap = useRef<HTMLDivElement>(null);
  const goHome = useRef<() => void>(() => {});

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
    const dock = $<HTMLElement>(".ck-dock"), shape = $<SVGPathElement>(".ck-shape"), face = $<SVGGElement>(".ck-face"), tail = $<SVGPathElement>(".ck-tail");
    const head = $<HTMLButtonElement>(".ck-head"), bub = $<HTMLElement>(".ck-bub"), txt = $<HTMLElement>(".ck-txt");
    const links = Array.from(dock.querySelectorAll<HTMLAnchorElement>(".ck-link"));
    const homeOf = () => dock.querySelector<HTMLAnchorElement>(".ck-active") || links[0];
    const TOP = 50, HW = 34, FIL = 16, BASE_HT = 11;
    const centerOf = (a: HTMLElement) => a.offsetLeft + a.offsetWidth / 2;
    // physics state: the head follows its target like a soft spring
    const s = { x: centerOf(homeOf()), v: 0, tx: centerOf(homeOf()), ht: BASE_HT, dir: 1, tailK: 0.35, wag: 0 };
    let W = dock.offsetWidth, H = dock.offsetHeight;
    let target: HTMLElement = homeOf(), hovering = false;
    const timers: { h?: ReturnType<typeof setTimeout>; b?: ReturnType<typeof setTimeout> } = {};
    const draw = () => {
      const r = H / 2, y0 = TOP, y1 = TOP + H;
      const speed = Math.abs(s.v);
      const w = HW + Math.min(9, speed / 70);
      const lean = Math.max(-8, Math.min(8, s.v / 70));
      const lim = r + w + FIL;
      const cx = Math.max(lim, Math.min(W - lim, s.x));
      const HT = s.ht, R = Math.min(w, 26), L = cx - w, Rt = cx + w;
      shape.setAttribute("d", `M ${r} ${y1} A ${r} ${r} 0 0 1 ${r} ${y0} L ${L - FIL} ${y0} C ${L - FIL * 0.35} ${y0} ${L} ${y0 - 2} ${L} ${y0 - FIL} L ${L + lean * 0.4} ${HT + R} C ${L + lean * 0.4} ${HT + R * 0.45} ${L + R * 0.45 + lean} ${HT} ${L + R + lean} ${HT} L ${Rt - R + lean} ${HT} C ${Rt - R * 0.45 + lean} ${HT} ${Rt + lean * 0.4} ${HT + R * 0.45} ${Rt + lean * 0.4} ${HT + R} L ${Rt} ${y0 - FIL} C ${Rt} ${y0 - 2} ${Rt + FIL * 0.35} ${y0} ${Rt + FIL} ${y0} L ${W - r} ${y0} A ${r} ${r} 0 0 1 ${W - r} ${y1} Z`);
      face.setAttribute("transform", `translate(${cx + lean * 0.8} ${HT - BASE_HT})`);
      // tail grows out behind the head while it runs, curls up when resting
      const k = s.tailK, back = -s.dir, bx = cx + back * (w - 4), by = y0 - 4;
      const len = 14 + 26 * k, lift = 10 + 18 * (1 - k) + Math.sin(s.wag) * (3 + 4 * k);
      tail.setAttribute("d", `M ${bx} ${by} C ${bx + back * len * 0.6} ${by + 2} ${bx + back * len} ${by - lift * 0.4} ${bx + back * len * 0.9} ${by - lift}`);
      tail.setAttribute("opacity", k > 0.02 ? "1" : "0");
      head.style.left = cx + "px";
      bub.style.left = cx + "px";
    };
    draw();
    const settle = () => { W = dock.offsetWidth; H = dock.offsetHeight; s.tx = centerOf(target); s.x = s.tx; s.v = 0; draw(); };
    window.addEventListener("resize", settle);
    if (document.fonts?.ready) document.fonts.ready.then(settle);
    // when the route changes, the cat runs to the new page's link
    goHome.current = () => { if (!hovering) { target = homeOf(); s.tx = centerOf(target); } };

    const still = reducedMotion();
    const pups = Array.from(face.querySelectorAll(".ck-pup")), eyes = face.querySelector(".ck-eyes"), happy = face.querySelector(".ck-happy");
    const px = pups.map((p) => gsap.quickTo(p, "x", { duration: 0.25, ease: "power3" })), py = pups.map((p) => gsap.quickTo(p, "y", { duration: 0.25, ease: "power3" }));
    const look = (dx: number, dy: number) => { px.forEach((f) => f(Math.max(-5, Math.min(5, dx)))); py.forEach((f) => f(Math.max(-2.5, Math.min(2.5, dy)))); };
    let ptr: { x: number; y: number } | null = null, happyOn = false;
    const setHappy = (on: boolean) => { if (on === happyOn) return; happyOn = on; gsap.to(eyes, { opacity: on ? 0 : 1, duration: 0.15, overwrite: "auto" }); gsap.to(happy, { opacity: on ? 1 : 0, duration: 0.15, overwrite: "auto" }); };
    const say = (t: string | null, ms?: number) => {
      if (!t) return; txt.textContent = t; clearTimeout(timers.h);
      gsap.to(bub, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out", overwrite: "auto" });
      timers.h = setTimeout(() => gsap.to(bub, { opacity: 0, y: 6, scale: 0.9, duration: 0.25, ease: "power2.in", overwrite: "auto" }), ms || 1800);
    };
    const hush = () => { clearTimeout(timers.h); gsap.to(bub, { opacity: 0, y: 6, scale: 0.9, duration: 0.2, overwrite: "auto" }); };
    gsap.set(bub, { xPercent: -50, y: 6, scale: 0.9, transformOrigin: "50% 100%" });
    // one ticker drives everything, so fast hovering never restarts or jumps
    const tick = (_time: number, dt: number) => {
      const t = Math.min(dt, 40) / 1000;
      if (still) { s.x = s.tx; s.v = 0; } else {
        const a = (s.tx - s.x) * 120 - s.v * 22;
        s.v += a * t; s.x += s.v * t;
      }
      if (Math.abs(s.v) > 30) s.dir = Math.sign(s.v);
      const want = Math.min(1, 0.35 + Math.abs(s.v) / 450);
      s.tailK += (want - s.tailK) * Math.min(1, t * 8);
      s.wag += t * (3 + Math.abs(s.v) / 60);
      if (Math.abs(s.v) > 40) look(s.dir * 5, -0.5);
      else if (ptr) { const r = face.getBoundingClientRect(), dx = ptr.x - (r.left + r.width / 2), dy = ptr.y - (r.top + r.height * 0.6), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220); look((dx / d) * 5 * k, (dy / d) * 2.5 * k); }
      draw();
    };
    gsap.ticker.add(tick);
    const plain = (a: HTMLElement) => !a.classList.contains("ck-active") && !a.classList.contains("ck-talk");
    const offs: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => { el.addEventListener(ev, fn as EventListener); offs.push(() => el.removeEventListener(ev, fn as EventListener)); };
    links.forEach((a) => {
      on(a, "mouseenter", () => { hovering = true; target = a; s.tx = centerOf(a); setHappy(true); say(a.getAttribute("data-say"), 1600); if (plain(a)) a.style.color = "#ffffff"; });
      on(a, "mouseleave", () => { if (plain(a)) a.style.color = "#9a9a9a"; });
      on(a, "focus", () => { target = a; s.tx = centerOf(a); });
    });
    on(dock, "mouseleave", () => { hovering = false; target = homeOf(); s.tx = centerOf(target); setHappy(false); hush(); });
    const lines = DOCK.clickLines;
    let li = 0;
    on(head, "click", () => {
      say(lines[li % lines.length], 2400); li++;
      setHappy(true);
      gsap.timeline({ onComplete: () => setHappy(false) }).to(s, { ht: 2, duration: 0.16, ease: "power2.out" }).to(s, { ht: BASE_HT, duration: 0.6, ease: "elastic.out(1,0.45)" });
    });
    on(window, "pointermove", (e) => { ptr = { x: e.clientX, y: e.clientY }; });
    const cleanup = () => { offs.forEach((f) => f()); window.removeEventListener("resize", settle); gsap.ticker.remove(tick); clearTimeout(timers.h); clearTimeout(timers.b); gsap.killTweensOf([dock, s, bub, eyes, happy]); };
    if (still) return cleanup;
    gsap.fromTo(dock, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", delay: 0.3 });
    gsap.fromTo(s, { ht: TOP - 6 }, { ht: BASE_HT, duration: 0.9, ease: "expo.out", delay: 0.9 });
    const idle = () => {
      if (Math.abs(s.v) < 5 && !happyOn) {
        const p = Math.random();
        if (p < 0.6) gsap.fromTo(eyes, { scaleY: 1 }, { scaleY: 0.1, svgOrigin: "0 25", duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" });
        else if (p < 0.85) gsap.timeline().to(root.querySelector(".ck-earl"), { rotate: -10, svgOrigin: "-20 14", duration: 0.12 }).to(root.querySelector(".ck-earl"), { rotate: 0, duration: 0.45, ease: "power3.out" });
        else { ptr = null; gsap.timeline().call(() => look(-5, 0)).call(() => look(5, 0), undefined, 0.8).call(() => look(0, 0), undefined, 1.6); }
      }
      timers.b = setTimeout(idle, 2400 + Math.random() * 2600);
    };
    timers.b = setTimeout(idle, 2600);
    return cleanup;
  }, []);

  useEffect(() => { goHome.current(); }, [path]);

  return (
    <div className="ck-wrap" ref={wrap}>
      <a className="ck-wa" href={SITE.wa} target="_blank" rel="noopener" aria-label="Chat with Codifykit on WhatsApp">
        <span className="ck-wa-i"><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8a9.2 9.2 0 00-7.9 13.9L2.9 21.2l4.6-1.2A9.2 9.2 0 1012 2.8z" fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinejoin="round" /><path d="M8.6 7.6c.3-.4.7-.4 1-.3l.9 2c.1.3 0 .6-.2.8l-.6.7c.6 1.3 1.7 2.4 3 3l.7-.6c.2-.2.5-.3.8-.2l2 .9c.3.1.4.6.2 1-.5.9-1.4 1.4-2.4 1.2-3.2-.6-5.6-3-6.2-6.2-.1-.9.2-1.7.8-2.3z" fill="#ffffff" /></svg></span>
        <span className="ck-wa-t">Chat on WhatsApp</span>
      </a>
      <nav className="ck-dock" aria-label="Main">
        <span className="ck-sh" aria-hidden="true" />
        <svg className="ck-bg" aria-hidden="true">
          <path className="ck-tail" d="" fill="none" stroke="#141414" strokeWidth="7" strokeLinecap="round" />
          <path className="ck-shape" d="" fill="#141414" />
          <g className="ck-face">
            <path className="ck-earl" d="M-31 26 C-31 8 -27 -4 -23 -8 C-21 -10 -19 -9 -17 -6 L-6 16 Z" fill="#141414" />
            <path className="ck-earr" d="M31 26 C31 8 27 -4 23 -8 C21 -10 19 -9 17 -6 L6 16 Z" fill="#141414" />
            <rect x="-24" y="13" width="48" height="24" rx="12" fill="#ffffff" />
            <g className="ck-eyes"><rect className="ck-pup" x="-12" y="17.5" width="7" height="15" rx="3.5" fill="#141414" /><rect className="ck-pup" x="5" y="17.5" width="7" height="15" rx="3.5" fill="#141414" /></g>
            <path className="ck-happy" d="M-13 28 q4.5 -7 9 0 M4 28 q4.5 -7 9 0" fill="none" stroke="#141414" strokeWidth="3.2" strokeLinecap="round" opacity="0" />
          </g>
        </svg>
        <button className="ck-head" type="button" aria-label="Say hi to the cat" />
        <div className="ck-bub" role="status" aria-live="polite"><span className="ck-txt">Hi!</span><span className="ck-bub-a" /></div>
        {LINKS.map(([label, href]) => {
          const on = isActive(href, path);
          return <Link key={href} className={"ck-link" + (on ? " ck-active" : "")} href={href} data-say={SAY[label]} aria-current={on ? "page" : undefined} style={{ color: on ? "#ffffff" : "#9a9a9a" }}>{label}</Link>;
        })}
        <Link className="ck-link ck-talk" href="/contact" data-say={SAY["Let's talk"]}>Let&apos;s talk</Link>
      </nav>
    </div>
  );
}
