import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://slotwigeon.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Calendly", "--card-selector", "article.sw-row", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/calendly", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "slot-wigeon-dir", "--brand", "SlotWigeon", "--routes", "/,/zh,/ja,/de,/compare,/compare/calendly-vs-cal-com,/budget,/budget/acuity-6-cal-vs-calendly-6-seats,/guides,/guides/scheduling-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/calendly,/tools/cal-com,/tools/acuity,/tools/savvycal"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
