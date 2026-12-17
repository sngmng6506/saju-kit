# V20 — Three-layer interpretation delivery

`analyzeInterpretationLayers(input)` returns `{brief,plan,layers}`. The comprehensive API accepts `includeInterpretationLayers:true`, enabling V17 and its dependencies. Explicitly disabling a dependency is rejected. Default output and native judgments are unchanged.

## Layers

- **core**: natal foundation, native preferred classification, alternative hypotheses, formation conditions, strength/useful methods, joint and directional tension.
- **distinctive**: surface ten-god patterns, generalized hour uniqueness, and named observations with concrete visible evidence. A named catalog status or hidden-only functional match alone cannot promote a feature. Required atom witnesses must be visible stem/branch slots. The named label and classical attribution permission are preserved separately. Modern/editorial names cannot be retroactively attributed to a classical text. No named feature confirms formation or actual outcome.
- **extended**: latent hidden-stem structures, conditional temporal evidence, relative body views and symbolic auxiliary context. Required temporal/latent coverage is retained even in concise mode.

Every V17 claim belongs to exactly one layer. Feature IDs are editorial observations, never strength scores or independent evidence; the brief pointers refer to the V16 packet. `nativePointer`, when present, addresses the full comprehensive source only. V16's bounded named catalog may omit entries; `sourceCoverage.namedCatalogOmitted` records that limitation.

## Profiles

The three profiles are presentation suggestions rather than a hard word/token limit:

| Profile | Required | Suggested optional |
| --- | --- | --- |
| concise | All V17 required claims and all featured structures (including their parent claim) | None |
| standard (default) | Same as concise | Optional core and distinctive claims, body view, target-specific touqing |
| extended | Same as concise | All remaining V17 claims |

The omitted optional claim IDs are explicit. Omission from a profile is not evidence absence, and a short text may still need to be long enough to retain all required material. Restricted input has only the neutral chart/scope claims and no featured structures; an unknown hour is not a negative hour-uniqueness conclusion.

## Structured coverage check

```js
import {analyzeInterpretationLayers, validateLayeredInterpretationDraft} from 'saju-kit/service';

const packet = analyzeInterpretationLayers(input);
const profile = packet.layers.deliveryProfiles.find(p => p.id === 'concise');
// Example of declaration shape, not LLM-generated prose:
const declarations = {
  profileId: profile.id,
  claims: packet.plan.claims
    .filter(c => profile.requiredClaimIds.includes(c.id))
    .map(c => ({claimId:c.id, modality:c.modality, briefPointers:c.briefPointers})),
  features: packet.layers.featuredStructures
    .map(f => ({featureId:f.id, modality:f.modality, briefPointer:f.briefPointer}))
};
const review = validateLayeredInterpretationDraft(packet, declarations);
```

Use the trusted packet returned by the engine. The validator reuses V17 claim checks and additionally rejects missing parent claims/features, unknown/duplicate feature IDs, mismatched modality or pointer. It does not verify that free text actually reflects the declarations. No new literature judgment is introduced; V16/V17 source restrictions remain intact. No empirical validation or external model invocation is implied.
