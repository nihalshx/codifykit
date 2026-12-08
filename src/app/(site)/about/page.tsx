import JsonLd from "@/components/JsonLd";
import AboutView from "@/views/AboutView";
import { getTeam, getTeamPhotos } from "@/lib/data";
import { breadcrumbSchema, orgSchema, pageMeta, webPageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";
const DESC = "Codifykit started in an MCA classroom, helping students finish their college projects. Meet founders Nihal N, Hanna and Farah, and read how it became a digital growth and creative studio.";
export const metadata = pageMeta({ title: "About: the team and story behind Codifykit", description: DESC, path: "/about" });

export default async function Page() {
  const [team, photos] = await Promise.all([getTeam(), getTeamPhotos()]);
  return (
    <>
      <JsonLd data={[webPageSchema({ type: "AboutPage", path: "/about", name: "About Codifykit", description: DESC }), orgSchema(team), breadcrumbSchema([["Home", "/"], ["About", "/about"]])]} />
      <AboutView team={team} photos={photos} />
    </>
  );
}
