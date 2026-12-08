import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ArticleView from "@/views/ArticleView";
import { getPosts } from "@/lib/data";
import { breadcrumbSchema, pageMeta, postFaqSchema, postImage, postSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const posts = await getPosts();
  const post = posts.find((p) => p.slug === slug);
  return post ? { post, more: posts.filter((p) => p.slug !== slug).slice(0, 3) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).slug);
  if (!d) return {};
  return pageMeta({ title: d.post.title, description: d.post.summary, path: "/blog/" + d.post.slug, type: "article", published: d.post.date, image: postImage(d.post) });
}

export default async function Page({ params }: Props) {
  const d = await load((await params).slug);
  if (!d) notFound();
  return (
    <>
      <JsonLd data={[postSchema(d.post), breadcrumbSchema([["Home", "/"], ["Blog", "/blog"], [d.post.title, "/blog/" + d.post.slug]]), ...(postFaqSchema(d.post) ? [postFaqSchema(d.post)!] : [])]} />
      <ArticleView post={d.post} more={d.more} />
    </>
  );
}
