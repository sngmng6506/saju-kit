# E3-2b — common action element context

Extracted the existing element/actor/edge validation from recipient-context into action-element-context. Both generation and control projections reuse one immutable observation per element. The legacy recipient entry reexports the shared implementation. Native control possible/invariant/direct/residual screens are copied without promotion to resistance, injury or actual control. Missing edges, jointly omitted edges, malformed direction, partial scope and promoted effects are rejected. Natal diagnostics now produce a control resistance baseline with no assumed premises and bind it to candidate control edges.

## Verified
Fixed commit 3a128b651f8c1cecb1cc98fe403c2da45294365a. 14 original source/test modules fetched by the GitHub connector, executed using V8 with a lightweight static import/reexport loader and synchronous assertion adapter; no mock native source policy. 61/61 tests passed: 15 shared context, 20 legacy recipient context, 26 control resistance. New module blob 2582828747d28c837206ba97e6ffc98160468ede; test blob 7c41b720a9f4345a4ba4ae739312374eeacb004b.

```sh
node --test research/transformation/action-element-context.test.mjs research/transformation/recipient-context.test.mjs research/transformation/control-resistance-scenario.test.mjs
```

The new suite uses constructed observation fixtures and the actual source clause evaluator. The natal integration assertions added in 31cd35d were not executed; this is not a full Node regression. The native observation owner remains trusted; the new projection validates structure, not independently proving every native observation. Actual resistance, weakness, injury, relief and control remain unconfirmed. Next: separately model source operation and adverse source conditions, without treating a target resistance clause as reversal of the directed control edge. Main/public API unchanged.
