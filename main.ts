// Balanced brackets checker for make.fun.
//
// For each input line, print "true" if its brackets (), [] and {} are
// balanced and properly nested, otherwise "false". Only those six ASCII
// characters count, wherever they stand; every other byte is ignored.
// A line ends at an LF byte (0x0A) and nowhere else, so the scan works on
// raw bytes: multi-byte UTF-8 sequences never contain bytes below 0x80,
// hence no bracket or LF can hide inside another character, and control
// characters such as VT, FF, NUL or U+2028 stay inside their line.
//
// Grader mode (no arguments): read the only .in file in /input (or in
// $MAKEFUN_INPUT_DIR when grade-local hands over local directories) and
// write /output/<same id>.out. With arguments: node main.ts in [out].

import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';

const LF = 0x0a;
const OPEN_PAREN = 0x28; // (
const CLOSE_PAREN = 0x29; // )
const OPEN_BRACKET = 0x5b; // [
const CLOSE_BRACKET = 0x5d; // ]
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

function solve(buf: Buffer): string {
  const out: string[] = [];
  // Stack of the closing byte each open bracket expects. An explicit array
  // (not recursion) so nests tens of thousands deep cannot overflow.
  const stack: number[] = [];
  let balanced = true;

  for (let i = 0; i < buf.length; i++) {
    const b: number = buf[i];
    if (b === LF) {
      out.push(balanced && stack.length === 0 ? 'true\n' : 'false\n');
      stack.length = 0;
      balanced = true;
    } else if (!balanced) {
      // Already unbalanced: nothing later on this line can repair it.
      continue;
    } else if (b === OPEN_PAREN) {
      stack.push(CLOSE_PAREN);
    } else if (b === OPEN_BRACKET) {
      stack.push(CLOSE_BRACKET);
    } else if (b === OPEN_BRACE) {
      stack.push(CLOSE_BRACE);
    } else if (b === CLOSE_PAREN || b === CLOSE_BRACKET || b === CLOSE_BRACE) {
      if (stack.length === 0 || stack[stack.length - 1] !== b) {
        balanced = false;
        stack.length = 0;
      } else {
        stack.pop();
      }
    }
    // Every other byte is ignored entirely.
  }

  // The brief guarantees a trailing LF, so normally nothing is pending.
  // If a final unterminated line ever appears, answer for it too rather
  // than dropping it.
  if (buf.length > 0 && buf[buf.length - 1] !== LF) {
    out.push(balanced && stack.length === 0 ? 'true\n' : 'false\n');
  }

  return out.join('');
}

const args: string[] = process.argv.slice(2);
if (args.length === 0) {
  const inputDir: string = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const names: string[] = readdirSync(inputDir).filter((n: string) =>
    n.endsWith('.in'),
  );
  if (names.length !== 1) {
    throw new Error(
      'expected exactly one .in file in ' + inputDir + ', found ' + names.length,
    );
  }
  const id: string = names[0].slice(0, -3);
  const result: string = solve(readFileSync(inputDir + '/' + names[0]));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputDir + '/' + id + '.out', result);
} else {
  const result: string = solve(readFileSync(args[0]));
  if (args[1]) writeFileSync(args[1], result);
  else process.stdout.write(result);
}
