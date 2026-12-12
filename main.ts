// Entry program for the boost-x-daily-20261212-2000 bounty on make.fun.
//
// The entry itself lives on X: up to four quote posts from @hazelwrenghxg, each
// answering a different recent @makefunai post, each carrying a play code, and
// each answered post liked by the same account. This repository only hands the
// house the addresses of those posts, in POSTS.json beside this file.
// This version parses POSTS.json first and checks every address with the URL
// parser: https, an x.com or twitter.com host, and a /<handle>/status/<id>
// path. The shipped placeholder is allowed through so a local dry run works
// before the real posts exist.
//
// Run it the way the grader does, from the repository root:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POSTS.json');
const MAX_POSTS = 4;

function fail(message: string): never {
  console.error(`boost entry: ${message}`);
  process.exit(1);
}

function checkAddress(raw: string, index: number): void {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    fail(`posts[${index}] is not a URL: ${raw}`);
  }
  if (url.protocol !== 'https:') fail(`posts[${index}] is not https: ${raw}`);
  const host = url.hostname.replace(/^(www|mobile)\./, '');
  if (host !== 'x.com' && host !== 'twitter.com') fail(`posts[${index}] is not on x.com: ${raw}`);
  const parts = url.pathname.split('/').filter((piece) => piece.length > 0);
  if (parts.length !== 3 || parts[1] !== 'status') fail(`posts[${index}] lacks /<handle>/status/<id>: ${raw}`);
  if (!/^[0-9]+$/.test(parts[2]) && parts[2] !== '<id>') fail(`posts[${index}] ends in a non-numeric id: ${raw}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  fail(`cannot read or parse ${source}: ${(err as Error).message}`);
}
const list = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(list) || list.length === 0) fail('POSTS.json needs a non-empty "posts" array');
if (list.length > MAX_POSTS) fail(`POSTS.json lists ${list.length} posts, over the ${MAX_POSTS} allowed`);
list.forEach((entry, index) => {
  if (typeof entry !== 'string') fail(`posts[${index}] is not a string`);
  checkAddress(entry, index);
});

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, 'POSTS.json'));
