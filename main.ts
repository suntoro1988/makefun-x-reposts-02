// Entry program for make.fun's "makefun-x-reposts-02" bounty (Node 22, no dependencies).
//
// The entry itself is a handful of quote posts on X, written by hand from one account,
// each answering a different post of @makefunai. This program only hands their list to
// the grader: it reads POSTS.json from the repository root and writes the same bytes to
// the output folder. No network, no clock, no randomness, so two runs match byte for byte.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const repoDir: string = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(repoDir, 'POSTS.json');
const target = join(outDir, 'POSTS.json');

// The output folder may be a bind mount in the grader: create it if missing, never remove it.
mkdirSync(outDir, { recursive: true });

// A post address as the bounty accepts it: x.com or twitter.com, a handle, /status/, digits.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+$/;
const MAX_POSTS = 15;

function fail(reason: string): never {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

let bytes: Buffer;
try {
  bytes = readFileSync(source);
} catch (err) {
  fail(`cannot read ${source} (${(err as Error).message})`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(bytes.toString('utf8'));
} catch {
  fail('not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail('expected {"posts": [...]}');
if (posts.length < 1 || posts.length > MAX_POSTS) fail(`needs 1 to ${MAX_POSTS} posts, found ${posts.length}`);
posts.forEach((p, i) => {
  if (typeof p !== 'string' || !POST_URL.test(p)) fail(`item ${i + 1} is not an X post address`);
});

// Copy the original bytes unchanged; the grader reads this file, the house reads the posts.
writeFileSync(target, bytes);
