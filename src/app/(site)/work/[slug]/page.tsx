import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProjectView from "@/views/ProjectView";
import { getProjects } from "@/lib/data";
import { breadcrumbSchema, caseStudySchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const projects = await getProjects();
  const i = projects.findIndex((p) => p.slug === slug && p.caseStudy);
  if (i < 0) return null;
  const n = projects[(i + 1) % projects.length];
  return { project: projects[i], next: { title: n.title, href: n.caseStudy ? "/work/" + n.slug : n.url } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).slug);
  if (!d) return {};
  const p = d.project;
  return pageMeta({ title: `${p.title} case study: ${p.tag}`, description: p.caseStudy!.lead, path: "/work/" + p.slug, image: p.desktop, type: "article" });
}

export default async function Page({ params }: Props) {
  const d = await load((await params).slug);
  if (!d) notFound();
  return (
    <>
      <JsonLd data={[caseStudySchema(d.project), breadcrumbSchema([["Home", "/"], ["Work", "/work"], [d.project.title, "/work/" + d.project.slug]])]} />
      <ProjectView project={d.project} next={d.next} />
    </>
  );
}
