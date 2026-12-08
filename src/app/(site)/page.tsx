import JsonLd from "@/components/JsonLd";
import HomeView from "@/views/HomeView";
import { getComingSoon, getPosts, getProjects, getSocial, getTeam, getTeamPhotos } from "@/lib/data";
import { faqSchema, pageMeta, projectListSchema, webPageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Codifykit | Websites, apps and visuals that help you grow";
const DESC = "One team for your website, Android and iOS app, CRM and ERP, ads, videos and design. Codifykit is a digital growth and creative studio that plans it all together.";
export const metadata = pageMeta({ title: TITLE, description: DESC, path: "/", absoluteTitle: true });

export default async function Page() {
  const [projects, comingSoon, social, team, posts, photos] = await Promise.all([getProjects(), getComingSoon(), getSocial(), getTeam(), getPosts(), getTeamPhotos()]);
  const home = projects.filter((p) => p.onHome);
  return (
    <>
      <JsonLd data={[webPageSchema({ path: "/", name: TITLE, description: DESC }), faqSchema(), projectListSchema(home)]} />
      <HomeView projects={home} comingSoon={comingSoon} ig={social.home} team={team} photos={photos} latest={posts.slice(0, 3)} />
    </>
  );
}
