import { isAdmin } from "@/lib/auth";
import { getEnv } from "@/lib/data";
import { slugify } from "@/lib/content";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/svg+xml": "svg", "video/mp4": "mp4" };

/** Uploads one file to R2 and returns its key. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in." }, { status: 401 });
  const env = await getEnv();
  if (!env?.MEDIA) return Response.json({ error: "R2 storage is not connected." }, { status: 503 });
  const form = await req.formData();
  const file = form.get("file");
  const folder = slugify(String(form.get("folder") || "uploads")) || "uploads";
  if (!(file instanceof File)) return Response.json({ error: "No file." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: "Use JPG, PNG, WebP, SVG or MP4." }, { status: 415 });
  if (file.size > 60 * 1024 * 1024) return Response.json({ error: "File is larger than 60 MB." }, { status: 413 });
  const suffix = String(form.get("suffix") || "").replace(/[^a-z]/g, "");
  const key = `${folder}/${slugify(String(form.get("name") || file.name.replace(/\.[^.]+$/, ""))) || "file"}-${Date.now().toString(36)}${suffix ? "-" + suffix : ""}.${ext}`;
  await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return Response.json({ key });
}
