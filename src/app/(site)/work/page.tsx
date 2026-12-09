import JsonLd from "@/components/JsonLd";
import WorkView from "@/views/WorkView";
import { getComingSoon, getProjects, getSocial } from "@/lib/data";
import { breadcrumbSchema, pageMeta, projectListSchema, webPageSchema } from "@/lib/seo";
import { abs } from "@/lib/site";

export const dynamic = "force-dynamic";
const DESC = "Selected work by Codifykit: live websites and Android and iOS apps we have designed and built, including a dental group site in English and Arabic and our own sales app, plus our reels and posters.";
export const metadata = pageMeta({ title: "Work: websites, apps, reels and posters we have made", description: DESC, path: "/work", image: "/assets/projects/smile-dental-desktop.jpg" });

export default async function Page() {
  const [projects, comingSoon, { reels }] = await Promise.all([getProjects(), getComingSoon(), getSocial()]);
  const reelList = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Reels and posters by Codifykit",
    itemListElement: reels.map((r, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": r.type === "Poster" ? "ImageObject" : "VideoObject", name: r.title, description: r.alt, url: r.url, ...(r.type === "Poster" ? { contentUrl: abs(r.image) } : { thumbnailUrl: abs(r.image) }) } })),
  };
  return (
    <>
      <JsonLd data={[webPageSchema({ type: "CollectionPage", path: "/work", name: "Selected work", description: DESC }), projectListSchema(projects), reelList, breadcrumbSchema([["Home", "/"], ["Work", "/work"]])]} />
      <WorkView projects={projects} comingSoon={comingSoon} reels={reels} />
    </>
  );
}
