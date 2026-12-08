import { getEnv } from "@/lib/data";

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Keeps a copy of each contact enquiry in D1 before WhatsApp opens. Best effort. */
export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const needs = Array.isArray(b.needs) ? b.needs.filter((x) => typeof x === "string").slice(0, 12).map((x) => clip(x, 40)) : [];
    const env = await getEnv();
    if (!env?.DB) return Response.json({ ok: false, saved: false });
    await env.DB.prepare("INSERT INTO enquiries (name, contact, needs_json, timeline, budget, note) VALUES (?,?,?,?,?,?)")
      .bind(clip(b.name, 120), clip(b.contact, 160), JSON.stringify(needs), clip(b.timeline, 40), clip(b.budget, 40), clip(b.note, 2000)).run();
    return Response.json({ ok: true, saved: true });
  } catch {
    return Response.json({ ok: false, saved: false });
  }
}
