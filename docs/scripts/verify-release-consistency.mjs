import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const docs = fileURLToPath(new URL("../", import.meta.url));
const repo = join(docs, "..");
const release = JSON.parse(readFileSync(join(docs, "data/pandb-release.json"), "utf8"));
const size = (asset) => (asset.bytes / 1048576).toFixed(2);
const read = (p) => readFileSync(join(repo, p), "utf8");
const downloadBase = `https://github.com/ActiveInAI/PanDB/releases/download/${release.tag}/`;
for (const asset of [release.runtime, release.frontend, release.installer]) {
  assert.equal(asset.url, downloadBase + asset.name);
  assert.ok(Number.isSafeInteger(asset.bytes) && asset.bytes > 0);
}
assert.equal(release.checksumsUrl, downloadBase + "SHA256SUMS.txt");
assert.equal(release.verificationUrl, downloadBase + "BUILD-VERIFICATION.md");
for (const path of ["README.md", "README.zh-CN.md", "docs/content/docs/getting-started.mdx", "docs/content/docs/getting-started.cn.mdx"]) {
  const body = read(path);
  for (const asset of [release.runtime, release.frontend, release.installer]) {
    assert.ok(body.includes(asset.url), path + ": release asset URL");
    assert.ok(body.includes(size(asset) + " MiB"), path + ": measured size");
  }
  assert.ok(body.includes("./start.sh"), path + ": verified launcher");
  assert.ok(body.includes(release.checksumsUrl), path + ": checksum link");
}
const pages = readdirSync(join(docs, "content/docs")).filter((x) => x.endsWith(".mdx")).map((x) => "docs/content/docs/" + x);
for (const path of ["README.md", "README.zh-CN.md", "README.pl-PL.md", ...pages, "docs/app/[lang]/page.tsx", "docs/app/[lang]/layout.tsx", "docs/components/landing/LandingFooter.tsx", "docs/lib/llms.ts"]) {
  assert.doesNotMatch(read(path), /(?:^|[^\d])(?:20|25)\s*(?:MB|MiB)\b|dl\.dbxio\.com\/releases\/latest|github\.com\/t8y2\/dbx\/releases|image:\s*t8y2\/dbx:latest/i, path);
}
assert.doesNotMatch(read("docs/app/[lang]/page.tsx"), /fetchLatestReleaseInfo|<InstallTabs|testimonialsTitle|sponsorItems/);
assert.doesNotMatch(read("docs/app/[lang]/changelog/page.tsx"), /loadChangelogBootstrap|ChangelogRuntime/);
console.log(`Release consistency verified: ${pages.length} localized docs plus README, live download entry, changelog and metadata; measured runtime ${size(release.runtime)} MiB, frontend ${size(release.frontend)} MiB.`);
