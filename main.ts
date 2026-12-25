// Boost X entry program, 2026-12-25 round.
// The posts themselves are the entry; POSTS.json names them. This program
// sanity-checks that list (shape, count, duplicates, URL form, one account)
// and copies it to the output directory for the grader. Stdlib only.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const listPath = join(botDir, 'POSTS.json');

const die = (why: string): never => {
  console.error(`POSTS.json rejected: ${why}`);
  process.exit(1);
};

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(listPath, 'utf8'));
} catch (e) {
  die(`unreadable or not JSON (${(e as Error).message})`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  die('expected an object with a "posts" array');
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  die('"posts" must hold between 1 and 4 post URLs');
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set<string>();
const accounts = new Set<string>();
for (const url of posts) {
  const m = typeof url === 'string' ? pattern.exec(url) : null;
  if (!m) die(`not an X status URL: ${JSON.stringify(url)}`);
  if (seen.has(url as string)) die(`duplicate post: ${url}`);
  seen.add(url as string);
  accounts.add(m[1].toLowerCase());
}
if (accounts.size !== 1) {
  die(`posts must come from one account, found ${[...accounts].join(', ')}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(listPath, join(outDir, 'POSTS.json'));
console.log(`ok: ${posts.length} posts from @${[...accounts][0]} copied to output`);
