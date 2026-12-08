import JsonLd from "@/components/JsonLd";
import ReelsView from "@/views/ReelsView";
import { getSocial } from "@/lib/data";
import { breadcrumbSchema, pageMeta, webPageSchema } from "@/lib/seo";
import { abs } from "@/lib/site";

export const dynamic = "force-dynamic";
const DESC = "Reels, videos and posters by Codifykit: realistic AI videos, organic reels and edits for brands and creators, in English and Malayalam.";

export async function generateMetadata() {
  const { reels } = await getSocial();
  return pageMeta({ title: "Reels and videos: AI videos, organic reels and posters", description: DESC, path: "/reels", image: reels[0]?.image });
}

export default async function Page() {
  const { reels } = await getSocial();
  const list = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Reels and posters by Codifykit",
    itemListElement: reels.map((r, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": r.type === "Reel" ? "VideoObject" : "ImageObject", name: r.title, description: r.alt, url: r.url, ...(r.type === "Reel" ? { thumbnailUrl: abs(r.image) } : { contentUrl: abs(r.image) }) } })),
  };
  return (
    <>
      <JsonLd data={[webPageSchema({ type: "CollectionPage", path: "/reels", name: "Reels and videos", description: DESC }), list, breadcrumbSchema([["Home", "/"], ["Reels", "/reels"]])]} />
      <ReelsView reels={reels} />
    </>
  );
}
