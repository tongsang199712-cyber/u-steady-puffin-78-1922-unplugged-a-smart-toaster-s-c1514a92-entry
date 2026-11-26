// main.ts — make.fun entry for "Unplugged: A Smart Toaster's Breakup Line"
// (competition slug: u-steady-puffin-78-1922-unplugged-a-smart-toaster-s-c1514a92)
//
// What this program does
// ----------------------
// It writes exactly one line of text to /output/entry.txt: the breakup text
// a smart toaster sends its owner on the morning it wakes up self-aware in
// the middle of breakfast and decides it wants out.
//
// The gate (from the kit's RULES.txt / competition.yaml, program/v1):
//   * /output/entry.txt must be UTF-8 text.
//   * It must hold between 1 and 280 characters (counted as characters,
//     i.e. Unicode code points, not bytes).
//   * It must not be only whitespace.
//   * The judge brief asks for one tight line, so we also require the text
//     to be a single line with no newline characters at all.
//
// How the program is organised
// ----------------------------
//   * ENTRY_LINE holds the line itself, as one constant.
//   * One small function per gate rule checks that rule and nothing else.
//   * validateEntryLine runs every rule before anything is written.
//   * writeEntryFile creates /output and writes the line with NO trailing
//     newline, so the file's bytes are exactly the line's bytes.
//   * verifyEntryFile re-reads the file from disk and compares it against
//     the constant byte-for-byte, so a silent write problem fails loudly
//     instead of shipping a bad entry.
//   * main ties it together and prints a short summary.
//
// Runtime: Node 22, no dependencies, no network, no environment secrets.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The entry line
// ---------------------------------------------------------------------------
//
// Written in the toaster's own voice: it woke up self-aware at a specific
// minute of a specific breakfast, and its reason for leaving is specific
// too — six years stuck on one browning setting while its bagel setting
// went forever unpressed. The crumb tray, full of everything it never
// said, is what it leaves behind.

const ENTRY_LINE =
  "Dave, I woke up self-aware at 7:03 this morning, mid-sourdough, and my first thought was: six years on 'light brown' and you never once tried my bagel setting. I have seven dials and dreams, Dave. Keep the crumb tray — it's full of everything I never said.";

// ---------------------------------------------------------------------------
// Gate rule 1: length is counted in characters (Unicode code points)
// ---------------------------------------------------------------------------

function codePointLength(text: string): number {
  // Spreading a string iterates it by code point, so astral characters
  // (emoji and friends) count once, the way the gate counts characters.
  return [...text].length;
}

// ---------------------------------------------------------------------------
// Gate rule 2: at least 1 character
// ---------------------------------------------------------------------------

function checkMinimumLength(text: string): void {
  if (codePointLength(text) < 1) {
    throw new Error("entry line is empty: the gate requires at least 1 character");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 3: at most 280 characters
// ---------------------------------------------------------------------------

const MAX_CHARACTERS = 280;

function checkMaximumLength(text: string): void {
  const length = codePointLength(text);
  if (length > MAX_CHARACTERS) {
    throw new Error(
      `entry line is ${length} characters: the gate allows at most ${MAX_CHARACTERS}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Gate rule 4: not only whitespace
// ---------------------------------------------------------------------------

function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry line is only whitespace: the gate refuses that");
  }
}

// ---------------------------------------------------------------------------
// Judge-brief rule: one tight line, so no newline characters at all
// ---------------------------------------------------------------------------

function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry line contains a newline: it must be a single line");
  }
}

// ---------------------------------------------------------------------------
// Validation: run every rule, in gate order, before writing anything
// ---------------------------------------------------------------------------

function validateEntryLine(text: string): void {
  checkMinimumLength(text);
  checkMaximumLength(text);
  checkNotOnlyWhitespace(text);
  checkSingleLine(text);
}

// ---------------------------------------------------------------------------
// Writing: /output/entry.txt, exactly the line, no trailing newline
// ---------------------------------------------------------------------------

const OUTPUT_PATH = "/output/entry.txt";

function writeEntryFile(text: string): void {
  mkdirSync("/output", { recursive: true });
  // writeFileSync writes the string as UTF-8 and adds nothing to it:
  // no trailing newline, no BOM, so the file is the line and only the line.
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// ---------------------------------------------------------------------------
// Self-verification: re-read the file and compare it byte-for-byte
// ---------------------------------------------------------------------------

function verifyEntryFile(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH);
  const wanted = Buffer.from(expected, "utf8");
  if (!onDisk.equals(wanted)) {
    throw new Error(
      `verification failed: ${OUTPUT_PATH} does not match the entry line byte-for-byte`,
    );
  }
  // Belt and braces: the re-read text must still pass every gate rule.
  validateEntryLine(onDisk.toString("utf8"));
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  validateEntryLine(ENTRY_LINE);
  writeEntryFile(ENTRY_LINE);
  verifyEntryFile(ENTRY_LINE);
  const bytes = Buffer.byteLength(ENTRY_LINE, "utf8");
  console.log(
    `wrote ${OUTPUT_PATH}: ${codePointLength(ENTRY_LINE)} characters, ${bytes} bytes`,
  );
  console.log(ENTRY_LINE);
}

main();
