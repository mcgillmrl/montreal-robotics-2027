import { defineConfig } from "astro/config";

// Hosting is undecided. Set SITE_URL and BASE_PATH at build time if the site
// ends up in a subfolder, e.g. BASE_PATH=/montreal-robotics-2027
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || "/",
});
