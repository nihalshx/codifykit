import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
  ...defineCloudflareConfig({}),
  // `npm run build` runs the OpenNext build (so Cloudflare's default build command works);
  // OpenNext in turn builds Next with this command.
  buildCommand: "npx next build",
};
