// Password login for /admin: a hashed, signed, HTTP-only session cookie.
// If the site sits behind Cloudflare Access instead, the Access header is accepted too.
import "server-only";
import { cookies, headers } from "next/headers";
import { getEnv } from "./data";

export const COOKIE = "ck_admin";
const WEEK = 7 * 24 * 3600;
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");

async function secrets() {
  const env = (await getEnv()) as unknown as Record<string, string | undefined> | null;
  const password = env?.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "";
  const secret = env?.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || password;
  const access = (env?.ADMIN_TRUST_ACCESS || process.env.ADMIN_TRUST_ACCESS) === "1";
  return { password, secret, access };
}
async function hmac(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export async function adminConfigured() { const s = await secrets(); return !!s.password || s.access; }

export async function isAdmin(): Promise<boolean> {
  const s = await secrets();
  if (s.access && (await headers()).get("cf-access-authenticated-user-email")) return true;
  if (!s.secret) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value || "").split(".");
  if (!exp || !sig || +exp < Date.now() / 1000) return false;
  return same(sig, await hmac(s.secret, "admin." + exp));
}

export async function login(password: string): Promise<boolean> {
  const s = await secrets();
  if (!s.password) return false;
  // compare digests so the check takes the same time whatever was typed
  if (!same(await hmac(s.secret, "pw." + password), await hmac(s.secret, "pw." + s.password))) return false;
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  (await cookies()).set(COOKIE, exp + "." + (await hmac(s.secret, "admin." + exp)), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: WEEK });
  return true;
}
export async function logout() { (await cookies()).delete(COOKIE); }
