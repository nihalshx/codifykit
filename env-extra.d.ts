// Secrets that are set on the Worker, not declared in wrangler.jsonc.
interface CloudflareEnv {
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  ADMIN_TRUST_ACCESS?: string;
}

declare module "qrcode/lib/core/qrcode.js" {
  export function create(text: string, opts?: { errorCorrectionLevel?: "L" | "M" | "Q" | "H" }): { modules: { size: number; get(row: number, col: number): number } };
}
