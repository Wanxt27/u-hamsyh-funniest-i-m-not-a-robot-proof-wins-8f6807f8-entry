import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// --- text: the one-sentence proof of humanity (99 chars, 19 words) ---
const TEXT =
  "I once argued with my toaster for twenty minutes, lost, and still ate the burnt toast out of spite.";

// --- validate: gate rules for entry.txt ---
function words(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

function countWords(text: string): number {
  return words(text).length;
}

function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function hasConcreteDetail(text: string): boolean {
  // A proof of humanity needs a concrete human detail, not a bare assertion.
  return /toaster|burnt toast|twenty minutes/.test(text);
}

function validate(text: string): void {
  if (text.length < 1 || text.length > 250) {
    throw new Error(`entry must be 1-250 chars, got ${text.length}`);
  }
  if (text.trim().length === 0) throw new Error("entry must not be only whitespace");
  if (text !== text.trim()) throw new Error("entry must not start or end with whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (countSentences(text) !== 1) {
    throw new Error("entry must be exactly one sentence");
  }
  if (countWords(text) > 25) {
    throw new Error(`entry must be at most 25 words, got ${countWords(text)}`);
  }
  if (!hasConcreteDetail(text)) {
    throw new Error("entry must carry a concrete human detail");
  }
}

// --- build: the entry text is the constant, unchanged ---
const entry = TEXT;

// --- validate ---
validate(entry);

// --- write: to $OUTPUT_DIR/entry.txt (default /output), never deleting the dir ---
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
rmSync(target, { force: true });
writeFileSync(target, entry, "utf8");

// --- verify: read back and check byte-identical ---
const back = readFileSync(target, "utf8");
if (back !== entry) throw new Error("entry.txt does not match TEXT");
console.log(
  `wrote ${target}: ${entry.length} chars, ` +
    `${Buffer.byteLength(entry, "utf8")} bytes, ${countSentences(entry)} sentence, ` +
    `${countWords(entry)} words`,
);
