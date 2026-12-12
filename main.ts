// Entry program for the boost-x-daily-20261212-2000 bounty on make.fun.
//
// The entry itself lives on X: up to four quote posts from @hazelwrenghxg, each
// answering a different recent @makefunai post, each carrying a play code, and
// each answered post liked by the same account. This repository only hands the
// house the addresses of those posts, in POSTS.json beside this file.
//
// Run it the way the grader does, from the repository root:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
