import { getEnv } from "@/lib/data";

/** Serves images and videos from the R2 bucket (binding MEDIA) with long cache headers. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (key.includes("..")) return new Response("Not found", { status: 404 });
  const env = await getEnv();
  const obj = env?.MEDIA ? await env.MEDIA.get(key).catch(() => null) : null;
  // Until R2 is filled, fall back to the copy that ships in /public/assets.
  if (!obj) return new Response(null, { status: 302, headers: { Location: "/assets/" + key } });
  const headers = new Headers({ "Cache-Control": "public, max-age=31536000, immutable", ETag: obj.httpEtag });
  if (obj.httpMetadata?.contentType) headers.set("Content-Type", obj.httpMetadata.contentType);
  return new Response(obj.body as unknown as BodyInit, { headers });
}
