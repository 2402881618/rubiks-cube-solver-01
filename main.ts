// A Rubik's Cube solver for make.fun's rubiks-cube-solver-01.
//
// Strategy (two stages, both deterministic: every search is cut off by a
// node count, never by the wall clock, so two runs answer byte for byte
// alike):
//
//   Stage A -- take the first solution of at most 20 moves. Every scored
//   cube is a 16-18 move scramble, so its inverse solves it in at most 18
//   moves and a <=20 solution always exists; this stage never leaves an
//   instance unanswered. The house baseline stops at its first solution of
//   at most 22 moves, so this stage alone already scores above it.
//
//   Stage B -- spend a fixed node budget (15M nodes) looking for a shorter
//   solution, capped at one move under stage A's length. On the practice
//   set this turns a 20 into a 16, 19 or 19 on the cubes that have one, and
//   simply keeps the 20 on the cubes that do not.
//
// The search itself is the two-phase algorithm (Kociemba, as cubejs
// implements it) in twophase.mjs, which the competition kit ships as its
// house baseline (MIT, see NOTICE): the tables and the search are the
// kit's, the driver above -- first-to-20, then a capped hunt for shorter
// -- is this entry's. Runs as node /bot/main.ts on Node 22, reads
// /input/<id>/cube.txt, writes /output/<id>/solution.txt.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Stage A: the longest solution stage A accepts. */
const FIRST_MAX = 20;
/** Stage B: nodes spent per cube hunting for a shorter solution. */
const IMPROVE_NODES = 15_000_000;
/** A solution at or under par (14 at least) already earns full points. */
const PAR_FLOOR = 14;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best = solve(cube, { maxLength: FIRST_MAX, first: true }).moves;
  if (best === null) {
    // Unreachable in practice (the inverse scramble is at most 18 moves),
    // but never leave an instance unanswered: fall back to the baseline's
    // own bound.
    best = solve(cube, { maxLength: 22, first: true }).moves;
  }
  if (best !== null && best.length > PAR_FLOOR) {
    const shorter = solve(cube, { maxLength: best.length - 1, first: true, nodes: IMPROVE_NODES }).moves;
    if (shorter !== null) best = shorter;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (best ?? []).map(moveName).join(' ') + '\n');
}
