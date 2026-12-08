// Uploads everything in public/assets/{projects,instagram} to the R2 bucket, using the keys the seed uses.
// Usage: npm run media:upload            (remote bucket)
//        npm run media:upload -- --local (local dev bucket)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const local = process.argv.includes("--local");
const root = new URL("../public/assets/", import.meta.url).pathname;
for (const dir of ["projects", "instagram"]) {
  for (const f of fs.readdirSync(path.join(root, dir))) {
    const key = `codifykit-media/${dir}/${f}`;
    console.log("put", key);
    execFileSync("npx", ["wrangler", "r2", "object", "put", key, "--file", path.join(root, dir, f), local ? "--local" : "--remote"], { stdio: "inherit" });
  }
}
