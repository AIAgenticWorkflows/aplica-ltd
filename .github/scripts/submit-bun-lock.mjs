// Sends the package versions pinned in bun.lock to GitHub's dependency graph.
//
// GitHub reads package.json but not bun.lock. On its own it only knows the
// packages this project names, not the versions that are installed, so its
// security alerts miss everything those packages bring in. With the full list
// submitted, Dependabot alerts cover every installed package.
//
// Usage: node .github/scripts/submit-bun-lock.mjs [--dry-run]
// --dry-run prints the snapshot to standard output and sends nothing.

import { readFileSync } from "node:fs";

const LOCKFILE = "bun.lock";
const DETECTOR_NAME = "bun-lock-submission";
const DETECTOR_VERSION = "1.0.0";
const API_VERSION = "2026-03-10";

const dryRun = process.argv.includes("--dry-run");

function fail(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

// bun.lock is JSON that allows trailing commas. Drop them, leaving strings untouched.
function stripTrailingCommas(text) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inString) {
      out += char;
      if (char === "\\") out += text[++i];
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    if (char === ",") {
      let next = i + 1;
      while (next < text.length && /\s/.test(text[next])) next++;
      if (text[next] === "}" || text[next] === "]") continue;
    }
    out += char;
  }
  return out;
}

// A lock entry is named "zod@4.6.7" or "@scope/name@1.2.3". Anything that is not a
// registry version (a workspace, a git or a file dependency) has no advisory data.
function parseSpec(spec) {
  const at = spec.lastIndexOf("@");
  if (at <= 0) return null;
  const version = spec.slice(at + 1);
  if (!/^\d+\.\d+\.\d+/.test(version)) return null;
  return { name: spec.slice(0, at), version };
}

function packageUrl({ name, version }) {
  const encodedName = name.startsWith("@")
    ? `%40${name.slice(1).split("/").map(encodeURIComponent).join("/")}`
    : encodeURIComponent(name);
  return `pkg:npm/${encodedName}@${encodeURIComponent(version)}`;
}

// A lock key is the nesting path of an entry: "a/@scope/b/c" means c inside @scope/b inside a.
function nestingPath(key) {
  const parts = key.split("/");
  const path = [];
  for (let i = 0; i < parts.length; i++) {
    path.push(parts[i].startsWith("@") ? `${parts[i]}/${parts[++i]}` : parts[i]);
  }
  return path;
}

let lock;
try {
  lock = JSON.parse(stripTrailingCommas(readFileSync(LOCKFILE, "utf8")));
} catch (error) {
  fail(`Could not read ${LOCKFILE}: ${error.message}`);
}
if (lock.lockfileVersion !== 1) {
  fail(
    `${LOCKFILE} has lockfileVersion ${lock.lockfileVersion}. This script was written for version 1 and needs checking before it is trusted with another.`,
  );
}

const entries = new Map();
let skipped = 0;
for (const [key, value] of Object.entries(lock.packages ?? {})) {
  const spec = Array.isArray(value) ? parseSpec(String(value[0])) : null;
  if (!spec) {
    skipped++;
    continue;
  }
  const meta = value.find((part) => part && typeof part === "object" && !Array.isArray(part)) ?? {};
  entries.set(key, { ...spec, meta, path: nestingPath(key), packageUrl: packageUrl(spec) });
}
if (entries.size === 0) fail(`${LOCKFILE} lists no packages.`);

// What a package at `path` gets when it asks for `dependency`: the nearest nested copy
// first, then outwards to the top level.
function resolve(path, dependency) {
  for (let depth = path.length; depth >= 0; depth--) {
    const key = [...path.slice(0, depth), dependency].join("/");
    if (entries.has(key)) return key;
  }
  return null;
}

function requiredBy(key, { peers }) {
  const { meta, path } = entries.get(key);
  const names = new Set([
    ...Object.keys(meta.dependencies ?? {}),
    ...Object.keys(meta.optionalDependencies ?? {}),
    ...(peers ? Object.keys(meta.peerDependencies ?? {}) : []),
  ]);
  return [...names].map((name) => resolve(path, name)).filter(Boolean);
}

function reachableFrom(names) {
  const seen = new Set();
  const queue = names.map((name) => resolve([], name)).filter(Boolean);
  while (queue.length > 0) {
    const key = queue.pop();
    if (seen.has(key)) continue;
    seen.add(key);
    queue.push(...requiredBy(key, { peers: true }));
  }
  return seen;
}

const project = lock.workspaces?.[""] ?? {};
const runtimeNames = Object.keys({
  ...project.dependencies,
  ...project.optionalDependencies,
  ...project.peerDependencies,
});
const developmentNames = Object.keys(project.devDependencies ?? {});
const direct = new Set(
  [...runtimeNames, ...developmentNames].map((name) => resolve([], name)).filter(Boolean),
);
const runtime = reachableFrom(runtimeNames);

// One record per package version, however many times the lockfile nests it.
const resolved = {};
for (const [key, entry] of entries) {
  const id = `${entry.name}@${entry.version}`;
  resolved[id] ??= {
    package_url: entry.packageUrl,
    relationship: "indirect",
    scope: "development",
    dependencies: [],
  };
  if (direct.has(key)) resolved[id].relationship = "direct";
  if (runtime.has(key)) resolved[id].scope = "runtime";
  for (const child of requiredBy(key, { peers: false })) {
    const childUrl = entries.get(child).packageUrl;
    if (!resolved[id].dependencies.includes(childUrl)) resolved[id].dependencies.push(childUrl);
  }
}
const records = Object.values(resolved);
for (const record of records) record.dependencies.sort();

const env = process.env;
const repositoryUrl = `${env.GITHUB_SERVER_URL ?? "https://github.com"}/${env.GITHUB_REPOSITORY ?? ""}`;
const snapshot = {
  version: 0,
  sha: env.GITHUB_SHA ?? "",
  ref: env.GITHUB_REF ?? "",
  job: {
    correlator: `${env.GITHUB_WORKFLOW ?? "local"}_${env.GITHUB_JOB ?? "local"}`,
    id: env.GITHUB_RUN_ID ?? "0",
    ...(env.GITHUB_RUN_ID
      ? { html_url: `${repositoryUrl}/actions/runs/${env.GITHUB_RUN_ID}` }
      : {}),
  },
  detector: {
    name: DETECTOR_NAME,
    version: DETECTOR_VERSION,
    url: `${repositoryUrl}/blob/main/.github/scripts/submit-bun-lock.mjs`,
  },
  scanned: new Date().toISOString(),
  manifests: {
    [LOCKFILE]: { name: LOCKFILE, file: { source_location: LOCKFILE }, resolved },
  },
};

const count = (test) => records.filter(test).length;
console.error(
  `${LOCKFILE}: ${entries.size} entries, ${records.length} package versions ` +
    `(${count((r) => r.relationship === "direct")} direct, ` +
    `${count((r) => r.scope === "runtime")} runtime, ` +
    `${count((r) => r.scope === "development")} development), ${skipped} skipped.`,
);

if (dryRun) {
  console.log(JSON.stringify(snapshot, null, 2));
  process.exit(0);
}

for (const name of ["GITHUB_TOKEN", "GITHUB_REPOSITORY", "GITHUB_SHA", "GITHUB_REF"]) {
  if (!env[name]) fail(`${name} is not set. Run this from the workflow, or pass --dry-run.`);
}

const response = await fetch(
  `${env.GITHUB_API_URL ?? "https://api.github.com"}/repos/${env.GITHUB_REPOSITORY}/dependency-graph/snapshots`,
  {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": API_VERSION,
    },
    body: JSON.stringify(snapshot),
  },
);
const body = await response.text();
if (!response.ok) fail(`GitHub refused the snapshot (HTTP ${response.status}): ${body}`);

let answer = {};
try {
  answer = JSON.parse(body);
} catch {
  fail(`GitHub sent an answer that is not JSON: ${body.slice(0, 300)}`);
}
console.error(`GitHub answered ${answer.result}: ${answer.message} (snapshot ${answer.id})`);
if (answer.result !== "SUCCESS" && answer.result !== "ACCEPTED") {
  fail(`GitHub did not accept the snapshot: ${body}`);
}
