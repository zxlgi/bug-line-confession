// Self-Incriminating Bug Lines — make.fun one-line bounty entry
//
// The whole joke has to survive in a single line, so this script does
// three small jobs and nothing else:
//   1. hold the confirmed line as one exact string,
//   2. check it against the bounty's formatting rules, and
//   3. write it (plus one trailing newline) to the output directory.
//
// No dependencies: Node's built-in fs and path modules are enough,
// which keeps the run fast and the result easy to reproduce anywhere.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. The comedy is in the structure: it opens like a
// serious bug report, then every clause after "right after" quietly
// transfers the blame back onto the reporter. By the end, the app has
// done exactly what it was told to do — twice confirmed — and the
// "bug" is really just regret with a timestamp.
//
// Do not reword this. The repetition of "the only copy of my file" is
// deliberate: the first mention raises the stakes, the second proves
// the dialog warned about precisely those stakes.
const ENTRY =
  "Bug: the app deleted the only copy of my file right after I clicked 'Delete' on the dialog asking if I was sure I wanted to delete the only copy of my file.";

// Bounty limits for this round: a single line, at most 200 characters.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;

/**
 * Validate the entry line and throw a readable error if it breaks a rule.
 *
 * Failing loudly here is better than writing a subtly malformed file:
 * a stray newline or a double space could get the submission rejected
 * by an automated checker before a human ever reads the joke.
 */
function validateEntry(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry must be a single line with no line breaks.");
  }

  if (line.length < MIN_LENGTH || line.length > MAX_LENGTH) {
    throw new Error(
      `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters; got ${line.length}.`,
    );
  }

  // Padding at either end would count toward the character limit and
  // can confuse checkers that compare the file against the line, so
  // reject it instead of silently trimming — a silent trim would hide
  // the fact that the source string is not what we think it is.
  if (line !== line.trim()) {
    throw new Error("Entry must not have leading or trailing whitespace.");
  }

  // A double space is almost always a typing slip, and in a 200
  // character joke every character is spoken for. Tabs get the same
  // treatment: the line is plain prose, so single spaces only.
  if (/ {2,}/.test(line) || line.includes("\t")) {
    throw new Error("Entry must use single spaces only, with no tabs.");
  }

  // Curly quotes and other non-ASCII punctuation can render oddly in
  // some checkers and terminals. The confirmed line is plain ASCII,
  // and keeping it that way makes the byte count equal the character
  // count, which keeps every length check in agreement.
  if (!/^[\x20-\x7E]+$/.test(line)) {
    throw new Error("Entry must contain printable ASCII characters only.");
  }
}

function main(): void {
  validateEntry(ENTRY);

  // make.fun provides MAKEFUN_OUTPUT_DIR when it runs the entry; the
  // /output fallback matches the platform's conventional mount point,
  // and a local test can override the variable to point anywhere.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  // recursive: true makes this a no-op when the directory already
  // exists, so re-runs never fail on a pre-created output folder.
  mkdirSync(outputDir, { recursive: true });

  const outputPath = join(outputDir, "entry.txt");

  // Exactly one trailing newline: friendly to text tools and checkers
  // that expect a terminated line, without adding a blank second line.
  writeFileSync(outputPath, ENTRY + "\n", "utf8");

  console.log(`Entry written to ${outputPath}`);
  console.log(`Length: ${ENTRY.length}/${MAX_LENGTH} characters`);
  console.log(ENTRY);
}

main();
