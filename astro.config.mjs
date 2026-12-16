import { defineConfig } from "astro/config";

// SITE_URL and BASE_PATH are set in .github/workflows/deploy.yml, because the
// published site lives in a subfolder. Locally it runs at the root.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || "/",
});
