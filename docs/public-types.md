# S2 public TypeScript contract

The ESM runtime facade and its frozen policy versions are unchanged. The package's
`types` field points to `types/index.d.ts`; explicit export conditions map
root and narrow entries to their declarations. JS-only src preserves the
browser vendor source contract. No runtime dependency or generated JS is introduced.

```ts
import {analyzeSaju, type BirthInput} from 'saju-kit';
const birth = {y:2000,m:2,d:9,hh:12,mm:0} satisfies BirthInput;
const r = analyzeSaju({birth,birthBasis:'verified-chart',
  modules:['strength','usefulElement']});
const direction = r.modules.strength.result.direction; // strong | weak | null
const view = r.modules.usefulElement.result.selectionReview.conditionalInterpretation;
if (view.status === 'conditional' || view.status === 'partial') {
  console.log(view.methods.climate.baselineGroups);
}
```

Scope: calendar, basic natal/relationship, movement, representative V4
strength, V10 pattern, V1 synthesis, V4 transit and S1 module envelopes
have explicit declarations. Deep research evidence not yet stabilized is
unknown; historical research exports are retained with opaque call
signatures and unknown results, not fabricated complete schemas.
Version constants for older policies are strings. Runtime validation
remains authoritative (calendar ranges, duplicate modules, exact birth
boundary, admissible policies). No inference of final selection from types.

Literal requested modules are required in the returned type; variable
arrays are optional per key, including a tuple containing a union of
possible module names. TypeScript 5+ is needed for const generics. Dynamic
requests conservatively require the inputs for every possible requested
module. Omitted modules default to natal. No automatic birth verification.

Compile checks:
```sh
npm run check:types
node --test test/public-types.test.mjs
```
The compiler is a separately installed tool, not a runtime dependency;
run `npm exec --yes --package=typescript@5.8.3 -- tsc -p tsconfig.types.json`
if tsc is not available. The strict fixture includes positive narrowing,
negative requests and missing/unknown module access. Native export-surface
audit checks the declaration names against the actual runtime exports.
Compiler success alone does not validate nested payloads or all runtime
policies. Full regression and consumer checks remain required.

The compile-only fixture lives at `scripts/type-contract/public-contract.mts`, outside Node's default `test/` discovery. It deliberately contains invalid runtime imports and calls guarded by `@ts-expect-error`; run it only through the TypeScript compiler.
