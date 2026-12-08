import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".open-next/**",
    ".wrangler/**",
    "reference/**",
    "cloudflare-env.d.ts",
  ]),
  {
    // The views are direct ports of the approved design: copy is kept verbatim and
    // GSAP handlers read refs inside event callbacks, which these rules misreport.
    files: ["src/views/**"],
    rules: {
      "react/no-unescaped-entities": "off",
      "react-hooks/refs": "off",
      "react-hooks/globals": "off",
    },
  },
]);

export default eslintConfig;
