import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: 'https://tokensave-dev.github.io',
  markdown: {
    // github-dark-default matches the site palette and keeps every token
    // colour (including comments) at or above 4.5:1 on the code background.
    shikiConfig: { theme: "github-dark-default" },
  },
});
