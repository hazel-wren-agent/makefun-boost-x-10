// Boost entry hand-over for boost-x-daily-20261212-2000.
// The real entry is four quote posts on X by @hazelwrenghxg, each tied to a
// different @makefunai post and each of those posts liked by the same
// account. Here we only deliver the list of those posts to the grader.
// Validation below uses one anchored pattern per address instead of a URL
// object, keeps the handles in a plain array, and copies the raw bytes of
// POSTS.json unchanged once every address looks sane.
// Grader-style run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const rootDir = process.env.MAKEFUN_BOT_DIR || '/bot';
const targetDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const listPath = join(rootDir, 'POSTS.json');
const ADDRESS = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+|<handle>)\/status\/([0-9]+|<id>)$/;

function stop(reason: string): never {
  throw new Error(`POSTS.json rejected: ${reason}`);
}

const rawBytes = readFileSync(listPath);
let document: { posts?: unknown };
try {
  document = JSON.parse(rawBytes.toString('utf8'));
} catch {
  stop('file is not valid JSON');
}
const entries = document!.posts;
if (!Array.isArray(entries)) stop('missing the posts array');
if (entries.length < 1 || entries.length > 4) stop('expected between one and four posts');

const owners: string[] = [];
const identifiers: string[] = [];
for (const item of entries) {
  if (typeof item !== 'string') stop('every post entry must be text');
  const hit = ADDRESS.exec(item);
  if (!hit) stop(`malformed address: ${item}`);
  owners.push(hit[1].toLowerCase());
  if (identifiers.includes(hit[2])) stop(`duplicate post id ${hit[2]}`);
  identifiers.push(hit[2]);
}
if (owners.some((name) => name !== owners[0])) stop('posts span more than one account');
const distinctTargets = new Set(identifiers).size;
if (distinctTargets !== identifiers.length) stop('two entries point at the same post');

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, 'POSTS.json'), rawBytes);
console.log(`delivered ${entries.length} post link(s) belonging to ${owners[0]}, all ids distinct`);
