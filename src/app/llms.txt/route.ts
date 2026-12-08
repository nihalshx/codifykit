// /llms.txt: a plain-text summary of the site for AI answer engines.
import { getPosts, getProjects, getTeam } from "@/lib/data";
import { HOME } from "@/lib/content";
import { SERVICES } from "@/lib/seo";
import { SITE, abs } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const [projects, posts, team] = await Promise.all([getProjects(), getPosts(), getTeam()]);
  const out = [
    "# Codifykit",
    "",
    "> " + SITE.description,
    "",
    "Codifykit started in an MCA classroom, guiding students through their college projects, and grew into a studio where tech, creative and marketing sit in one team. It works in English and Malayalam.",
    "",
    "## Services",
    ...SERVICES.map((s) => `- ${s.name}: ${s.description}`),
    "",
    "## Team",
    ...team.map((t) => `- ${t.name}, ${t.role}. ${t.bio}`),
    "",
    "## Work",
    ...projects.map((p) => `- [${p.title}](${p.caseStudy ? abs("/work/" + p.slug) : p.url}): ${p.summary}`),
    "",
    "## Frequently asked questions",
    ...HOME.faq.flatMap(([q, a]) => ["", "### " + q, a]),
    "",
    "## Pages",
    `- [Home](${abs("/")}): services, selected work, process and FAQ`,
    `- [Work](${abs("/work")}): websites and apps Codifykit has built`,
    `- [About](${abs("/about")}): the story, the founders and what the studio believes`,
    `- [Reels](${abs("/reels")}): AI videos, organic reels and posters`,
    `- [Blog](${abs("/blog")}): notes on websites, apps, ads, content and systems`,
    `- [Contact](${abs("/contact")}): start a project`,
    "",
    "## Articles",
    ...posts.map((p) => `- [${p.title}](${abs("/blog/" + p.slug)}): ${p.summary}`),
    "",
    "## Contact",
    `- Email: ${SITE.email}`,
    `- Phone and WhatsApp: ${SITE.phone}`,
    `- Instagram: ${SITE.instagram}`,
    `- LinkedIn: ${SITE.linkedin}`,
    `- YouTube: ${SITE.youtube}`,
    "",
    "Pricing: ready-made packages and custom pricing. Codifykit sends a clear quote and timeline before any work starts.",
    "",
  ].join("\n");
  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
