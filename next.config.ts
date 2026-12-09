import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The owner admin lives on its own subdomain: admin.<site domain>.
const SITE_HOST = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://codifykit.in").host.replace(/^www\./, "");
const ADMIN_HOST = "admin." + SITE_HOST;
const onAdmin = [{ type: "host" as const, value: ADMIN_HOST }];
const onSite = [{ type: "host" as const, value: `(?:www\\.)?${SITE_HOST.replace(/\./g, "\\.")}` }];

const nextConfig: NextConfig = {
  // Images are pre-sized in /public/assets and R2, so no optimizer binding is needed on Workers.
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/:path*", has: onAdmin, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    return [
      // On the admin subdomain the admin is the home page, and nothing else is served there.
      { source: "/admin", has: onAdmin, destination: "/", permanent: false },
      { source: "/:path((?!admin|api|_next|assets|media|icon|apple-icon|favicon).+)", has: onAdmin, destination: `https://${SITE_HOST}/:path`, permanent: false },
      // On the public site, /admin sends the owner to the admin subdomain.
      { source: "/admin", has: onSite, destination: `https://${ADMIN_HOST}/`, permanent: false },
      // Reels now live on the work page. Listed after the admin-host rules, which match first on that host.
      { source: "/reels", destination: "/work", permanent: true },
    ];
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", has: onAdmin, destination: "/admin" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;

// Gives `next dev` the local D1 and R2 bindings from wrangler.jsonc.
initOpenNextCloudflareForDev();
