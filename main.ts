// Nine seconds before the deadline — entry program (Node 22, stdlib only).
//
// The entry itself is the X post: a 24-second video about the final seconds
// before a make.fun contest locks, ending on make.fun's referral end card.
// This program does not touch the post. All it does is hand POST.json to the
// grader: copy POST.json from the repository root into /output, where the
// house reads it and then writes its own counts of the post to
// /output/post.counts.json.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POST.json');
const target = join(outDir, 'POST.json');

mkdirSync(outDir, { recursive: true });

// Refuse to hand over a malformed POST.json: the gate reads the url field,
// so validate the shape here instead of copying garbage through.
const parsed: unknown = JSON.parse(readFileSync(source, 'utf8'));
const url = (parsed as { url?: unknown } | null)?.url;
if (typeof parsed !== 'object' || parsed === null || typeof url !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\//.test(url)) {
  console.error('POST.json must be a JSON object with a string "url" field holding an X post address');
  process.exit(1);
}

copyFileSync(source, target);
console.log(`POST.json copied to ${target} (post: ${url})`);
