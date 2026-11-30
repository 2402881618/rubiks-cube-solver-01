# rubiks-cube-solver-01

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver entered in [make.fun](https://make.fun)'s
`rubiks-cube-solver-01-run-20261129` bounty. It solves each scrambled 3x3x3
cube in as few moves as it can inside the 60-second wall budget for a set
of 10, and strictly beats the house baseline (make.fun's own two-phase
1.0.0, first solution of at most 22 moves).

## How it works

Two deterministic stages (every search is cut off by a node count, never by
the wall clock, so two runs answer byte for byte alike):

1. **Stage A** — take the first solution of at most 20 moves. Every scored
   cube is a 16–18 move scramble, so its inverse solves it in at most 18
   moves and a ≤20 solution always exists; this stage never leaves an
   instance unanswered.
2. **Stage B** — spend a fixed budget of 15,000,000 search nodes per cube
   hunting for a shorter solution, capped at one move under stage A's
   length. On the practice set this turns a 20 into a 16, 19 or 19 on the
   cubes that have one, and simply keeps the 20 on the cubes that do not.

The search is the two-phase algorithm (Kociemba, as cubejs implements it)
in `twophase.mjs`, which the competition kit ships as its house baseline
(MIT, see `NOTICE`); the driver above — first-to-20, then a capped hunt
for shorter — is this entry's own `main.ts`.

## Results on the practice set

| | score | solution lengths |
| --- | --- | --- |
| House baseline (two-phase 1.0.0, first ≤22) | 564,967 | 22 × 10 |
| This entry | **665,843** | 16, 20, 20, 20, 19, 20, 20, 19, 20, 20 |

All 10 instances answered, ~12 s wall for the set on one CPU.

## Run

```sh
node main.ts            # reads /input/<id>/cube.txt, writes /output/<id>/solution.txt
```

Node 22, no dependencies, no network. `main.ts` is the entry point;
`cube.mjs` is the cubie model and `twophase.mjs` the two-phase search
(both from the competition kit, MIT — see `NOTICE`).

## License

MIT — see `LICENSE`.
