"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The design only uses scroll triggers when the page actually scrolls. */
export const pageScrolls = () => document.documentElement.scrollHeight > window.innerHeight + 120;

export { gsap, ScrollTrigger, Flip, useGSAP };
