import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/data";
import { abs } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly", lastModified?: string, images?: string[]) => ({ url: abs(path), priority, changeFrequency, ...(lastModified ? { lastModified } : {}), ...(images?.length ? { images } : {}) });
  return [
    page("/", 1, "weekly", undefined, projects.slice(0, 6).map((p) => abs(p.desktop))),
    page("/work", 0.9, "weekly", undefined, projects.map((p) => abs(p.desktop))),
    ...projects.filter((p) => p.caseStudy).map((p) => page("/work/" + p.slug, 0.8, "monthly", undefined, [abs(p.desktop), abs(p.phone)])),
    page("/about", 0.7, "monthly"),
    page("/reels", 0.7, "weekly"),
    page("/blog", 0.8, "weekly", posts[0]?.date),
    ...posts.map((p) => page("/blog/" + p.slug, 0.6, "monthly", p.date)),
    page("/contact", 0.8, "monthly"),
  ];
}
