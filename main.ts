// One Sentence to Grow AgentQuest.
// Writes the entry sentence to <output>/entry.txt — exactly the sentence,
// no trailing newline, so the file is byte-identical on every run.
import {
  chmodSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Mint a badge at each check-in streak milestone — 7, 30, and 100 straight days — so every daily check-in moves the agent one day closer to the next mint and skipping a day resets the streak.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 240 characters.
const charCount = [...SENTENCE].length;
if (charCount < 1 || charCount > 240) {
  throw new Error(`entry is ${charCount} characters, gate needs 1-240`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Never delete the output dir itself: the grader runs as uid 65534 and
// /output is a root-owned mount, so removing it fails EACCES. Clear only
// the entries inside it, chmod-ing read-only copies writable first.
function clearEntry(p: string): void {
  const st = statSync(p, { throwIfNoEntry: false });
  if (!st) return;
  // Best effort: make a read-only copy writable first. chmod throws when
  // the entry belongs to another user — removal only needs the parent dir
  // writable, so proceed and let rmSync report a real failure.
  try {
    chmodSync(p, st.isDirectory() ? 0o755 : 0o644);
  } catch {
    // not the owner; proceed
  }
  if (st.isDirectory()) {
    for (const name of readdirSync(p)) clearEntry(join(p, name));
  }
  rmSync(p, { recursive: true, force: true });
}

mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) clearEntry(join(outDir, name));

const target = join(outDir, "entry.txt");
writeFileSync(target, SENTENCE, "utf8");
chmodSync(target, 0o644);
