import JsonLd from "@/components/JsonLd";
import BlogView from "@/views/BlogView";
import { getPosts } from "@/lib/data";
import { blogSchema, breadcrumbSchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
const DESC = "Plain-spoken notes on websites, apps, ads, content and systems for growing businesses, from the Codifykit team.";
export const metadata = pageMeta({ title: "Blog: notes on growing online", description: DESC, path: "/blog" });

export default async function Page() {
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={[blogSchema(posts), breadcrumbSchema([["Home", "/"], ["Blog", "/blog"]])]} />
      <BlogView posts={posts} />
    </>
  );
}
