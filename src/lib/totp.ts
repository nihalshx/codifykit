// Time-based one-time codes (RFC 6238): 6 digits, 30 second steps, HMAC-SHA1.
// This is what Google Authenticator, Microsoft Authenticator, Authy and 1Password generate.
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32(bytes: Uint8Array): string {
  let bits = 0, val = 0, out = "";
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function unbase32(s: string): Uint8Array {
  let bits = 0, val = 0; const out: number[] = [];
  for (const c of s.toUpperCase().replace(/[^A-Z2-7]/g, "")) { val = (val << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return new Uint8Array(out);
}
export const stepNow = () => Math.floor(Date.now() / 30000);

export async function codeAt(secret: string, step: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", unbase32(secret) as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new Uint8Array(8); new DataView(msg.buffer).setUint32(4, step);
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/** Returns the matching time step (this one, or one either side for clock drift), or null. */
export async function matchStep(secret: string, code: string): Promise<number | null> {
  const c = code.replace(/\D/g, ""); if (c.length !== 6) return null;
  const now = stepNow(); let hit: number | null = null;
  for (const s of [now - 1, now, now + 1]) {
    const want = await codeAt(secret, s); let d = 0;
    for (let i = 0; i < 6; i++) d |= want.charCodeAt(i) ^ c.charCodeAt(i);
    if (d === 0) hit = s;
  }
  return hit;
}
export const otpauthUrl = (secret: string, account: string, issuer: string) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
