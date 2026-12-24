// Runs Lighthouse CI the way `lhci autorun` does (collect, assert, then upload the
// reports even when an assertion fails), but without autorun's healthcheck.
//
// The healthcheck warns "GitHub token not set" whenever an upload target is
// configured. Our target is "filesystem" (reports go to .lighthouseci/ and the CI
// artifact), which never posts GitHub status checks, so a token would be unused.
// Settings come from lighthouserc.json.
import { spawnSync } from "node:child_process";

if (process.env.PUBLIC_DEPLOY_CONTEXT === "preview") {
  console.error("Lighthouse SEO checks require a production build. Unset PUBLIC_DEPLOY_CONTEXT and rebuild before running npm run lighthouse.");
  process.exit(1);
}

const lhci = (command, ...args) =>
  spawnSync("lhci", [command, ...args], { stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;

const collect = lhci("collect");
if (collect !== 0) process.exit(collect);

const assert = lhci("assert");

if (lhci("upload") !== 0) console.warn("WARNING: saving the Lighthouse reports failed.");

if (assert !== 0) {
  console.error("Lighthouse assertions failed.");
  process.exit(1);
}
