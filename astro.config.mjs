import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://tokensave.dev",
  output: "static",
  integrations: [sitemap()],
  redirects: {
    "/docs": "https://docs.tokensave.dev/",
    "/docs/installation": "https://docs.tokensave.dev/getting-started/installation/",
    "/docs/configuration": "https://docs.tokensave.dev/guides/configuration/",
    "/docs/cli": "https://docs.tokensave.dev/reference/cli/",
    "/docs/mcp": "https://docs.tokensave.dev/reference/mcp/",
    "/docs/agents": "https://docs.tokensave.dev/guides/agent-integrations/",
    "/docs/plugins": "https://docs.tokensave.dev/guides/plugins/",
    "/docs/troubleshooting": "https://docs.tokensave.dev/guides/troubleshooting/",
  },
});
