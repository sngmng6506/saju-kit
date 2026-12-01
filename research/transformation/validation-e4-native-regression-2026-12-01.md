# E4-3 — native research regression

## Reproducible execution
Local Git checkout still fails DNS resolution. Added a research-branch-only push workflow with manual dispatch, read-only contents permissions, checkout without persisted credentials, and Node.js 22.16.0. It runs the real Node runner:

```sh
node --test research/transformation/*.test.mjs
```

## Verified GitHub Actions runs
| Checkout commit | Run | Result |
|---|---|---|
| e2a70953571a6c425176e39d9b50a7713d4e2b1c | [46575827201](https://github.com/sngmng6506/saju-kit/actions/runs/46575827201) | 542/542 passed; 2248.067 ms |
| 843c44a86f52d3c7da612e138bd53faeecb337e6 | [46575971819](https://github.com/sngmng6506/saju-kit/actions/runs/46575971819) | 584/602 passed, 18 failed |
| b97445bf155cb954646ed731ff0db048da76370a | [46576057825](https://github.com/sngmng6506/saju-kit/actions/runs/46576057825) | 602/602 passed; 9414.103 ms |

Job logs confirm exact final checkout commit, 602 pass, zero fail/cancel/skip/todo, and all 60 new native matrix cases passed. The failed run had 18 identical assertion errors: when the number of routes is zero the test expression n*(n-1)/2 returns negative zero, while the actual array length is positive zero. Node strict equality distinguishes the two. Corrected only the expected pair count; no engine logic or model contract was relaxed.

## Added matrix
Five stem configurations x six branch contexts x complete/partial hour:
- two visible mediation helpers
- visible protection
- competing stem combination
- single visible element
- mixed generation/control

Each invokes the integrated transformation review with actual native observation and diagnostic owners (no mocked evaluator), verifies dependency coverage and route references, and checks authority remains unresolved. These are synthetic individually valid stem/branch pairs, not verified calendrical birth dates or classical outcome labels.

## Boundaries
Research test glob only; repository-wide npm test, consumer verification, empirical/classical efficacy validation, quantitative resource capacity, actual effects and transformation classification remain outside this verified run. Workflow remains on research branch, and main/public API are unchanged. Next: E5 compound action scenarios; preserve this native regression as a gate. The documentation-only commit after the verified checkout is not counted as an additional completed run.
