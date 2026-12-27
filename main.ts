// SPDX-License-Identifier: MIT
// Whitespace Squeezer for make.fun bounty
// u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.
//
// Reads the single .in file in MAKEFUN_INPUT_DIR (default /input) and
// writes the same id with .out in MAKEFUN_OUTPUT_DIR (default /output).
// Blank means space or tab only: a run inside a line becomes one space,
// a run at a line's start or end disappears, and every other byte
// (LF included) is copied unchanged. One pass over the bytes into a
// preallocated output buffer; the output is never longer than the input.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputFile = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputFile) throw new Error(`no .in file in ${inputDir}`);

const input = readFileSync(join(inputDir, inputFile));
const output = Buffer.allocUnsafe(input.length);
let written = 0;
// started: this line already has a non-blank byte, so a blank run here
// is inside the line. pending: such a run was seen and owes one space
// if (and only if) another non-blank byte follows on the same line.
let started = false;
let pending = false;

const length = input.length;
for (let i = 0; i < length; i++) {
  const byte = input[i];
  if (byte === 0x20 || byte === 0x09) {
    if (started) pending = true;
  } else if (byte === 0x0a) {
    pending = false;
    started = false;
    output[written++] = byte;
  } else {
    if (pending) {
      output[written++] = 0x20;
      pending = false;
    }
    output[written++] = byte;
    started = true;
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputFile.replace(/\.in$/, ".out")), output.subarray(0, written));
