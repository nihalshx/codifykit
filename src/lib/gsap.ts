"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The design only uses scroll triggers when the page actually scrolls. */
export const pageScrolls = () => document.documentElement.scrollHeight > window.innerHeight + 120;

/** The site is drawn at a CSS zoom on desktop (see globals.css). Pointer coordinates are in real pixels, so divide by this before writing them into styles. */
export const pageZoom = () => { const z = parseFloat(getComputedStyle(document.documentElement).zoom); return z > 0 ? z : 1; };

export { gsap, ScrollTrigger, Flip, useGSAP };
