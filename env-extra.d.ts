// Secrets that are set on the Worker, not declared in wrangler.jsonc.
interface CloudflareEnv {
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  ADMIN_TRUST_ACCESS?: string;
}
