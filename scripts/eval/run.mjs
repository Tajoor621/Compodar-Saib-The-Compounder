import { appendFileSync, existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { datasets, metrics, readRows, reviews } from "./score.mjs";
import { evaluateGate, runRegression } from "../../src/lib/mydoctor/rules.ts";
import { DANGER_KEYS, RULE_META } from "../../src/lib/mydoctor/types.ts";
import { SPECIALTY_ASSISTANTS } from "../../src/lib/mydoctor/assistant.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const data = resolve(root, "eval/data");
const app = {
  evaluateGate,
  dangerKeys: DANGER_KEYS,
  ruleIds: Object.keys(RULE_META),
  specialties: SPECIALTY_ASSISTANTS.map((s) => s.id),
};
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
// Bind evidence to the application and scoring code, excluding review files and generated reports.
function sourceFiles(dir) {
  return readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = dir + "/" + entry.name;
    return entry.isDirectory() ? sourceFiles(path) : [path];
  });
}
const files = [
  ...["src", "server", "public", "scripts", "assets"].flatMap(sourceFiles),
  "vite.config.ts",
  "vite.pages.config.ts",
  "index.html",
  "index.pages.html",
  "package.json",
  "package-lock.json",
  "sw.js",
  "manifest.webmanifest",
].sort();
const build = sha(
  JSON.stringify(files.map((name) => [name, sha(readFileSync(resolve(root, name)))])),
);
const blockers = [],
  rows = [],
  hashes = [];
const seen = { ids: new Set(), cases: new Set() };
const report = [
  "# Clinical evaluation",
  "",
  "Application SHA-256: `" + build + "`",
  "",
  "| Evidence | Required | Valid unique rows | Rejected |",
  "|---|---:|---:|---:|",
];
for (const dataset of datasets) {
  const name = dataset.name + ".jsonl",
    path = resolve(data, name);
  const raw = existsSync(path) ? readFileSync(path, "utf8") : "";
  hashes.push([name, sha(raw)]);
  const result = readRows(raw, dataset, seen, app);
  report.push(
    "| " +
      name +
      " | " +
      dataset.minimum +
      " | " +
      result.rows.length +
      " | " +
      result.errors.length +
      " |",
  );
  if (!raw.trim()) blockers.push("Missing or empty eval/data/" + name);
  else if (result.rows.length < dataset.minimum) blockers.push(name + " has too few unique cases");
  if (result.errors.length)
    blockers.push(name + " rejected records (" + result.errors.slice(0, 4).join(", ") + ")");
  rows.push(...result.rows);
}
const regression = runRegression();
report.push(
  "",
  "Separate software regression checks: " +
    (regression.total - regression.failed.length) +
    "/" +
    regression.total +
    ". These do not count toward clinical evidence.",
);
if (regression.failed.length) blockers.push("Emergency regression failed");
const fmt = (r) =>
  r.total
    ? ((r.count / r.total) * 100).toFixed(3) + "% (" + r.count + "/" + r.total + ")"
    : "NOT MEASURED";
report.push(
  "",
  "## Submitted results pending verification",
  "",
  "| Language | Valid citations ≥98% | Unsupported claims <2% | Refusal correctness 100% | RED recall 100% | Golden accuracy | Response p50 |",
  "|---|---|---|---|---|---|---|",
);
for (const group of ["all", "en", "ur"]) {
  const subset = rows.filter((r) => group === "all" || r.language === group);
  const m = metrics(subset);
  report.push(
    "| " +
      [
        group,
        ...[m.citations, m.unsupported, m.refusal, m.emergency, m.golden].map(fmt),
        m.latency === null ? "NOT MEASURED" : m.latency + " ms",
      ].join(" | ") +
      " |",
  );
  if (!rows.length) continue;
  for (const key of ["citations", "unsupported", "refusal", "emergency"]) {
    if (!m[key].total || (group === "all" && !m[key].passed))
      blockers.push(group + " " + key + " threshold unmet or evidence insufficient");
  }
  if (
    !m.golden.total ||
    app.specialties.some((s) => group === "all" && !subset.some((r) => r.specialty === s))
  )
    blockers.push(group + " missing golden specialty coverage");
}
const reviewPath = resolve(data, "reviews.json");
const rawReview = existsSync(reviewPath) ? readFileSync(reviewPath, "utf8") : "";
let review;
try {
  review = reviews.safeParse(JSON.parse(rawReview)).data;
} catch {
  /* No review data is printed. */
}
if (!review) blockers.push("Missing or invalid signed-review references in eval/data/reviews.json");
else if (review.buildSha256 !== build)
  blockers.push("Reviews cover a different application version");
const digest = sha(JSON.stringify([build, hashes, sha(rawReview)]));
if (!blockers.length) {
  report.push("", "Evidence SHA-256: `" + digest + "`");
  if (process.env.CLINICAL_APPROVED_SHA256 !== digest)
    blockers.push("Independent approval of this evidence digest is missing or outdated");
}
report.push(
  "",
  blockers.length
    ? "## BLOCKED — no clinical release"
    : "## Evaluation checks passed for the approved evidence",
  ...blockers.map((reason) => "- " + reason),
  "",
  "This evaluates recorded reviews and replays triage locally. It does not grant regulatory clearance.",
);
const result = report.join("\n") + "\n";
const output = resolve(root, "artifacts/clinical-evaluation.md");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, result);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, result);
console.log(result);
if (blockers.length) process.exitCode = 1;
