// Site-wide facts. Everything here comes from the owners (reference/BUILD-BRIEF.md §9).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://codifykit.com").replace(/\/$/, "");

export const SITE = {
  name: "Codifykit",
  tagline: "Digital growth & creative studio",
  description:
    "Codifykit is a digital growth and creative studio. One team for websites, Android and iOS apps, custom CRM and ERP, social media, AI and organic videos, Meta and ChatGPT ads, branding and student projects.",
  email: "codifykit@gmail.com",
  phone: "+91 85906 26562",
  phoneE164: "+918590626562",
  whatsappNumber: "918590626562",
  wa: "https://wa.me/918590626562?text=Hi%20Codifykit!%20I%27d%20like%20to%20talk%20about%20a%20project.",
  instagram: "https://www.instagram.com/codifykit/",
  linkedin: "https://www.linkedin.com/company/codifykit/",
  youtube: "https://www.youtube.com/@codifykit",
  languages: ["English", "Malayalam"],
} as const;

export const abs = (path: string) => (path.startsWith("http") ? path : SITE_URL + (path.startsWith("/") ? path : "/" + path));

export const fmtDate = (iso: string) =>
  new Date(iso + (iso.length === 10 ? "T00:00:00Z" : "")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
