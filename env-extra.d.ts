// Bindings and secrets that are not declared in wrangler.jsonc.
// MEDIA is optional until R2 is enabled on the account and the binding is switched on.
interface CloudflareEnv {
  MEDIA?: R2Bucket;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  ADMIN_TRUST_ACCESS?: string;
}
