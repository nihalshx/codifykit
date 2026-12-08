import JsonLd from "@/components/JsonLd";
import WorkView from "@/views/WorkView";
import { getComingSoon, getProjects } from "@/lib/data";
import { breadcrumbSchema, pageMeta, projectListSchema, webPageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";
const DESC = "Selected work by Codifykit: live websites and Android and iOS apps we have designed and built, including a dental group site in English and Arabic and our own sales app.";
export const metadata = pageMeta({ title: "Work: websites and apps we have built", description: DESC, path: "/work", image: "/assets/projects/smile-dental-desktop.jpg" });

export default async function Page() {
  const [projects, comingSoon] = await Promise.all([getProjects(), getComingSoon()]);
  return (
    <>
      <JsonLd data={[webPageSchema({ type: "CollectionPage", path: "/work", name: "Selected work", description: DESC }), projectListSchema(projects), breadcrumbSchema([["Home", "/"], ["Work", "/work"]])]} />
      <WorkView projects={projects} comingSoon={comingSoon} />
    </>
  );
}
