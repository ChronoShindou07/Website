// Stops the build if anything that looks like a password, API key or
// token is in the project. Runs automatically before every build
// (locally and on GitHub), so a leaked key never reaches the live site.
//
// Run it yourself any time with:  npm run check-secrets

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const skipDirs = new Set(['node_modules', 'dist', '.git']);
const skipFiles = new Set(['package-lock.json', 'check-secrets.mjs']);
const textExt = /\.(js|jsx|mjs|cjs|ts|tsx|json|html|css|md|txt|yml|yaml|svg|env|cfg|ini|toml)$/i;

const patterns = [
  ['Google / Firebase API key', /AIza[0-9A-Za-z_-]{35}/],
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['OpenAI-style key', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Password in code', /\bpass(word|wd)?\s*[:=]\s*['"][^'"]{4,}['"]/i],
];

// Files that should never be in a public website project at all.
const forbiddenName = /^(\.env.*|.*\.env(\.txt)?|.*\.(pem|key|p12|pfx)|id_rsa.*|credentials.*\.json|serviceAccount.*\.json)$/i;

const problems = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const rel = relative(root, path);
    const info = statSync(path);
    if (info.isDirectory()) {
      if (!skipDirs.has(name)) walk(path);
      continue;
    }
    if (forbiddenName.test(name) && name !== '.env.example') {
      problems.push(`${rel}: this kind of file should never be in a public repo. Delete it.`);
      continue;
    }
    if (skipFiles.has(basename(path)) || !textExt.test(name) || info.size > 2_000_000) continue;
    const lines = readFileSync(path, 'utf8').split('\n');
    lines.forEach((line, i) => {
      for (const [label, re] of patterns) {
        if (re.test(line)) problems.push(`${rel}:${i + 1}: looks like a ${label}`);
      }
    });
  }
}

walk(root);

if (problems.length) {
  console.error('\nSecret check FAILED. Remove these before publishing:\n');
  for (const p of problems) console.error('  - ' + p);
  console.error('\nIf a real key was ever pushed to GitHub, also cancel (revoke) it with the service that issued it.\n');
  process.exit(1);
}
console.log('Secret check passed: no keys, tokens or passwords found.');
