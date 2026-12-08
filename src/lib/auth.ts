// Sign-in for the admin: password first, then a 6-digit code from an authenticator app.
// The session is a signed, HTTP-only cookie. The authenticator secret is stored encrypted in D1.
// If the site sits behind Cloudflare Access instead, the Access header is accepted too.
import "server-only";
import { cookies, headers } from "next/headers";
import { getEnv } from "./data";
import { base32, matchStep } from "./totp";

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

const sessionOpts = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge });
async function startSession(secret: string) {
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  const jar = await cookies();
  jar.set(COOKIE, exp + "." + (await hmac(secret, "admin." + exp)), sessionOpts(WEEK));
  jar.delete(PENDING);
}

// ---- second step: authenticator code -------------------------------------------------
const PENDING = "ck_admin_2fa";
const PENDING_TTL = 10 * 60, MAX_FAILS = 5, LOCK_SECS = 10 * 60;

async function db() { return (await getEnv())?.DB ?? null; }
async function authGet(key: string): Promise<string | null> {
  const d = await db(); if (!d) return null;
  await d.prepare("CREATE TABLE IF NOT EXISTS admin_auth (key TEXT PRIMARY KEY, value TEXT NOT NULL)").run();
  return (await d.prepare("SELECT value FROM admin_auth WHERE key=?").bind(key).first<{ value: string }>())?.value ?? null;
}
async function authSet(key: string, value: string | null) {
  const d = await db(); if (!d) return;
  if (value === null) await d.prepare("DELETE FROM admin_auth WHERE key=?").bind(key).run();
  else await d.prepare("INSERT INTO admin_auth (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(key, value).run();
}
const unhex = (h: string) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
async function aesKey(secret: string) {
  return crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("totp." + secret)), "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(secret: string, text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return hex(iv.buffer) + "." + hex(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret), enc.encode(text)));
}
async function unseal(secret: string, sealed: string): Promise<string | null> {
  try {
    const [iv, data] = sealed.split(".");
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unhex(iv) }, await aesKey(secret), unhex(data)));
  } catch { return null; }
}

/** The pending sign-in (password accepted, code not yet given), or null. */
async function pendingExp(secret: string): Promise<string | null> {
  const [exp, sig] = ((await cookies()).get(PENDING)?.value || "").split(".");
  if (!exp || !sig || +exp < Date.now() / 1000) return null;
  return same(sig, await hmac(secret, "pending." + exp)) ? exp : null;
}
/** The setup key offered to a new authenticator. Derived from the pending sign-in, so nothing is stored until a code proves it works. */
async function setupKey(secret: string, exp: string) {
  return base32(unhex(await hmac(secret, "totp-enroll." + exp)).slice(0, 20));
}

export type SignInStep = { step: "password" } | { step: "code" } | { step: "setup"; key: string };
export async function signInStep(): Promise<SignInStep> {
  const s = await secrets(); if (!s.secret) return { step: "password" };
  const exp = await pendingExp(s.secret); if (!exp) return { step: "password" };
  return (await authGet("totp")) ? { step: "code" } : { step: "setup", key: await setupKey(s.secret, exp) };
}

/** Step 1. A correct password starts a 10 minute window in which the code can be entered. */
export async function login(password: string): Promise<boolean> {
  const s = await secrets();
  if (!s.password) return false;
  // compare digests so the check takes the same time whatever was typed
  if (!same(await hmac(s.secret, "pw." + password), await hmac(s.secret, "pw." + s.password))) return false;
  if (!(await db())) { await startSession(s.secret); return true; } // no database (local preview without D1): password only
  const exp = String(Math.floor(Date.now() / 1000) + PENDING_TTL);
  (await cookies()).set(PENDING, exp + "." + (await hmac(s.secret, "pending." + exp)), sessionOpts(PENDING_TTL));
  return true;
}

/** Step 2. Checks the 6-digit code; on first use it also saves the authenticator. */
export async function verifyCode(code: string): Promise<"ok" | "bad" | "locked" | "expired"> {
  const s = await secrets(); if (!s.secret) return "expired";
  const exp = await pendingExp(s.secret); if (!exp) return "expired";
  const now = Math.floor(Date.now() / 1000);
  const [fails, until] = ((await authGet("fails")) || "0:0").split(":").map(Number);
  if (until > now) return "locked";
  const sealed = await authGet("totp");
  const key = sealed ? await unseal(s.secret, sealed) : await setupKey(s.secret, exp);
  const hit = key ? await matchStep(key, code) : null;
  const last = Number((await authGet("last_step")) || 0);
  if (hit === null || hit <= last) { // wrong, or a code that was already used
    const n = (until && until <= now ? 0 : fails) + 1;
    await authSet("fails", n >= MAX_FAILS ? `0:${now + LOCK_SECS}` : `${n}:0`);
    return n >= MAX_FAILS ? "locked" : "bad";
  }
  if (!sealed) await authSet("totp", await seal(s.secret, key!));
  await authSet("last_step", String(hit));
  await authSet("fails", null);
  await startSession(s.secret);
  return "ok";
}
export async function cancelSignIn() { (await cookies()).delete(PENDING); }
export async function logout() { const jar = await cookies(); jar.delete(COOKIE); jar.delete(PENDING); }
