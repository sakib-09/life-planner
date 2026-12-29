#!/usr/bin/env node
// Pre-commit safety check. Runs automatically before every `git commit` (via Husky).
//
// The repo is public, so this blocks a commit when the staged changes contain:
//   1. files that must never be committed (.env files, PLAN.md, keys, database dumps)
//   2. things that look like secrets (Supabase secret keys, JWTs, connection strings,
//      private calendar feed URLs)
//   3. any word listed in `.private-patterns`, a git-ignored file that only exists on
//      your machine. Put your real name, email, employer, school and so on in it,
//      one per line. Matching ignores case.
//
// Secretlint (a dedicated secret scanner) runs after this script; see .husky/pre-commit.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

const staged = git("diff", "--cached", "--name-only", "--diff-filter=ACMR")
  .split("\n")
  .filter(Boolean);

const problems = [];

// 1. Forbidden files
const forbiddenFile = [
  /(^|\/)\.env(\..*)?$/, // .env, .env.local, .env.production ...
  /(^|\/)PLAN\.md$/,
  /(^|\/)\.private-patterns$/,
  /\.(pem|key|p12|dump)$/,
  /(^|\/)supabase\/\.temp\//,
  /life-planner-export.*\.json$/,
];
const allowedFile = [/(^|\/)\.env\.example$/];

for (const file of staged) {
  if (allowedFile.some((re) => re.test(file))) continue;
  if (forbiddenFile.some((re) => re.test(file))) {
    problems.push(`${file}: this file must never be committed`);
  }
}

// 2. Secret-looking content (only added lines are checked)
const secretPatterns = [
  [/sb_secret_[A-Za-z0-9_-]{10,}/, "Supabase secret key"],
  [/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, "JWT (maybe a service_role key)"],
  [/postgres(ql)?:\/\/[^:\s]+:[^@\s]{4,}@/, "database connection string with a password"],
  [/webcal:\/\/\S+|https?:\/\/\S*(export_execute|calendar\/ical|\/private-)\S*/i, "private calendar feed URL"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
];

// Local-only personal words
const privateWords = existsSync(".private-patterns")
  ? readFileSync(".private-patterns", "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"))
  : [];

const textFiles = staged.filter((f) => !/\.(png|jpe?g|gif|ico|webp|woff2?)$/i.test(f));

for (const file of textFiles) {
  let diff = "";
  try {
    diff = git("diff", "--cached", "-U0", "--", file);
  } catch {
    continue;
  }
  const added = diff
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"));
  added.forEach((line) => {
    for (const [re, label] of secretPatterns) {
      if (re.test(line)) problems.push(`${file}: looks like a ${label}`);
    }
    const lower = line.toLowerCase();
    for (const word of privateWords) {
      if (lower.includes(word.toLowerCase())) {
        // Do not print the word itself, in case this output is shared.
        problems.push(`${file}: contains a word from .private-patterns`);
      }
    }
  });
}

// Also check the file names themselves against personal words.
for (const file of staged) {
  for (const word of privateWords) {
    if (file.toLowerCase().includes(word.toLowerCase())) {
      problems.push(`a staged file name contains a word from .private-patterns`);
    }
  }
}

if (problems.length) {
  console.error("\n✋ Commit blocked by scripts/check-staged.mjs:\n");
  for (const p of [...new Set(problems)]) console.error("  - " + p);
  console.error("\nRemove it from the staged changes (git restore --staged <file>) and try again.\n");
  process.exit(1);
}

if (!existsSync(".private-patterns")) {
  console.warn(
    "Note: no .private-patterns file found. Create one (it is git-ignored) listing your personal words so commits containing them are blocked.",
  );
}
