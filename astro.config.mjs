import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://tokensave.dev",
  integrations: [sitemap()],
  // The documentation moved to the standalone tokensave-docs site; keep the
  // old /docs/* URLs working for existing links and search results.
  redirects: {
    "/docs/": "https://docs.tokensave.dev/",
    "/docs/getting-started/installation/": "https://docs.tokensave.dev/getting-started/installation/",
    "/docs/guides/indexing/": "https://docs.tokensave.dev/guides/indexing/",
    "/docs/guides/configuration/": "https://docs.tokensave.dev/guides/configuration/",
    "/docs/guides/languages/": "https://docs.tokensave.dev/guides/languages/",
    "/docs/guides/privacy/": "https://docs.tokensave.dev/guides/privacy/",
    "/docs/guides/multi-branch/": "https://docs.tokensave.dev/guides/multi-branch/",
    "/docs/guides/troubleshooting/": "https://docs.tokensave.dev/guides/troubleshooting/",
    "/docs/integrations/agents/": "https://docs.tokensave.dev/integrations/agents/",
    "/docs/integrations/plugins/": "https://docs.tokensave.dev/integrations/plugins/",
    "/docs/reference/cli/": "https://docs.tokensave.dev/reference/cli/",
    "/docs/reference/mcp/": "https://docs.tokensave.dev/reference/mcp/",
    "/docs/reference/okf/": "https://docs.tokensave.dev/reference/okf/",
    "/docs/architecture/core/": "https://docs.tokensave.dev/architecture/core/",
    "/docs/troubleshooting/faq/": "https://docs.tokensave.dev/troubleshooting/faq/",
  },
  markdown: {
    // github-dark-default matches the site palette and keeps every token
    // colour (including comments) at or above 4.5:1 on the code background.
    shikiConfig: { theme: "github-dark-default" },
  },
});
