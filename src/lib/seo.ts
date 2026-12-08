import type { Metadata } from "next";
import { HOME, STATIC_POSTS, type Post, type Project, type TeamMember } from "./content";
import { SITE, SITE_URL, abs } from "./site";

export const OG_IMAGE = "/og.jpg";

/** Per-page metadata: title, description, canonical URL, Open Graph and Twitter card. */
export function pageMeta(o: { title: string; description: string; path: string; image?: string; type?: "website" | "article"; published?: string; absoluteTitle?: boolean }): Metadata {
  const image = abs(o.image || OG_IMAGE);
  const title = o.absoluteTitle ? { absolute: o.title } : o.title;
  const ogTitle = o.absoluteTitle ? o.title : `${o.title} | ${SITE.name}`;
  return {
    title,
    description: o.description,
    alternates: { canonical: o.path },
    openGraph: {
      title: ogTitle, description: o.description, url: abs(o.path), siteName: SITE.name, locale: "en_IN",
      type: o.type || "website", images: [{ url: image, alt: ogTitle }],
      ...(o.type === "article" && o.published ? { publishedTime: o.published, authors: [SITE.name] } : {}),
    },
    twitter: { card: "summary_large_image", title: ogTitle, description: o.description, images: [image] },
  };
}

const ORG_ID = SITE_URL + "/#organization";
const SITE_ID = SITE_URL + "/#website";

export const SERVICES: { name: string; description: string }[] = [
  { name: "Website development", description: "Fast, mobile-first websites and landing pages built to turn visitors into enquiries." },
  { name: "Android and iOS app development", description: "Android and iOS apps from one codebase, mostly built in Flutter." },
  { name: "Custom CRM and ERP", description: "Systems built around your workflow so customers, sales and daily operations sit in one place." },
  { name: "Social media and content", description: "Planning, writing, designing and managing social media accounts." },
  { name: "Video production", description: "Realistic AI videos, organic reels and editing, in English and Malayalam." },
  { name: "Digital marketing and ads", description: "Strategy, Meta ads and ChatGPT ads focused on leads." },
  { name: "Branding and creative", description: "Logos, brand identity, posters and product creatives." },
  { name: "Student project guidance", description: "Guidance for mini and main college projects, from the first idea to the final demo." },
];

/** Organization, on every page. No address, ratings or numbers the owners have not given us. */
export function orgSchema(team?: TeamMember[]) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: SITE.name,
    alternateName: "CodifyKit",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: abs("/assets/brand/codifykit-logo-black.svg") },
    image: abs(OG_IMAGE),
    slogan: "Let's build something worth growing.",
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phoneE164,
    knowsLanguage: ["en", "ml"],
    sameAs: [SITE.instagram, SITE.linkedin, SITE.youtube],
    contactPoint: [{ "@type": "ContactPoint", contactType: "sales", telephone: SITE.phoneE164, email: SITE.email, availableLanguage: ["English", "Malayalam"], url: abs("/contact") }],
    knowsAbout: SERVICES.map((s) => s.name),
    hasOfferCatalog: {
      "@type": "OfferCatalog", name: "Codifykit services",
      itemListElement: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.description, provider: { "@id": ORG_ID } } })),
    },
    ...(team?.length ? { founder: team.filter((t) => /founder/i.test(t.role)).map(personSchema), employee: team.filter((t) => !/founder/i.test(t.role)).map(personSchema) } : {}),
  };
}
export const personSchema = (t: TeamMember) => ({
  "@type": "Person", name: t.name, jobTitle: t.role, description: t.bio, worksFor: { "@id": ORG_ID },
  ...(t.photo ? { image: abs(t.photo) } : {}), ...(t.linkedin ? { sameAs: [t.linkedin] } : {}),
});
export const websiteSchema = () => ({
  "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_ID, url: SITE_URL, name: SITE.name,
  description: SITE.description, inLanguage: "en", publisher: { "@id": ORG_ID },
});
export const breadcrumbSchema = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
export const faqSchema = (faq: [string, string][] = HOME.faq) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
export const webPageSchema = (o: { type?: string; path: string; name: string; description: string }) => ({
  "@context": "https://schema.org", "@type": o.type || "WebPage", "@id": abs(o.path) + "#webpage", url: abs(o.path), name: o.name,
  description: o.description, inLanguage: "en", isPartOf: { "@id": SITE_ID }, about: { "@id": ORG_ID },
});
export const projectListSchema = (projects: Project[]) => ({
  "@context": "https://schema.org", "@type": "ItemList", name: "Selected work by Codifykit",
  itemListElement: projects.map((p, i) => ({
    "@type": "ListItem", position: i + 1,
    item: { "@type": "CreativeWork", name: p.title, description: p.summary, url: p.caseStudy ? abs("/work/" + p.slug) : p.url, image: abs(p.desktop), creator: { "@id": ORG_ID } },
  })),
});
export const caseStudySchema = (p: Project) => ({
  "@context": "https://schema.org", "@type": "CreativeWork", "@id": abs("/work/" + p.slug) + "#case-study",
  name: p.title + " case study", headline: p.title, description: p.caseStudy?.lead || p.summary, url: abs("/work/" + p.slug),
  image: [abs(p.desktop), abs(p.phone)], creator: { "@id": ORG_ID }, genre: p.kind, ...(p.url ? { sameAs: p.url } : {}),
});
// Share picture for an article: its own cover, else the card drawn for it in public/og, else the site card.
const OG_CARDS = new Set(STATIC_POSTS.map((p) => p.slug));
export const postImage = (p: Post) => p.cover || (OG_CARDS.has(p.slug) ? `/og/${p.slug}.jpg` : OG_IMAGE);
// Sections whose heading is a question double as FAQ entries for answer engines.
export const postFaqSchema = (p: Post) => {
  const qa = p.parts.filter((s) => s.h.trim().endsWith("?"));
  return qa.length < 2 ? null : { "@context": "https://schema.org", "@type": "FAQPage", "@id": abs("/blog/" + p.slug) + "#faq", mainEntity: qa.map((s) => ({ "@type": "Question", name: s.h, acceptedAnswer: { "@type": "Answer", text: s.p } })) };
};
export const postSchema = (p: Post) => ({
  "@context": "https://schema.org", "@type": "BlogPosting", "@id": abs("/blog/" + p.slug) + "#article",
  mainEntityOfPage: abs("/blog/" + p.slug), headline: p.title, description: p.summary, articleSection: p.category,
  datePublished: p.date, dateModified: p.date, inLanguage: "en", image: abs(postImage(p)),
  author: { "@type": "Organization", "@id": ORG_ID, name: SITE.name, url: SITE_URL }, publisher: { "@id": ORG_ID },
  wordCount: [p.lead, ...p.parts.map((s) => s.h + " " + s.p), p.quote].join(" ").split(/\s+/).length,
  articleBody: [p.lead, ...p.parts.map((s) => s.h + ". " + s.p)].join("\n\n"),
});
export const blogSchema = (posts: Post[]) => ({
  "@context": "https://schema.org", "@type": "Blog", "@id": abs("/blog") + "#blog", url: abs("/blog"), name: "The Codifykit blog",
  description: "Plain-spoken notes on websites, apps, ads, content and systems for growing businesses.", publisher: { "@id": ORG_ID },
  blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: abs("/blog/" + p.slug), datePublished: p.date, description: p.summary })),
});
