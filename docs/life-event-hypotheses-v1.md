# Life event hypotheses V1 (preview)

## Scope

Opt-in `analyzeComprehensiveChart({..., includeLifeEventHypotheses:true})`.
This enables the existing body-use temporal projection and exposes `modules.lifeEventHypotheses`.
An explicit `includeBodyUseTransition:false` is incompatible. Family projection is enabled when a kinship convention is supplied unless explicitly disabled. Legacy callers are unchanged.

The module is a request-local editorial projection, not a new native judgment, validated prediction, or source-complete classical rule. It does not use personal histories, birth-date-specific rules, event probabilities, or independent votes. Examples are alternatives, including no change. No health, death, crime, or specific loss predictions.

## Rules

- Palace branch contacts (clash, six harmony, harm, break, mutual punishment, wonjin): year = family/background; month = career/social setting; day = daily life; hour = projects/plans. These modern domain associations are editorial conventions. A contact is not an effective transformation.
- Major contact plus literal relevant arrival: month + officer gives career role alternatives; day + matching spouse stem/ten-god from the explicitly selected kinship convention gives relationship alternatives; year/day + resource gives residence/contract alternatives. No inferred spouse role without a convention. Each alternative preserves all required transit layers.
- New native route witnesses: selected existing labels map to examples of career, learning, wealth, contract or coordination topics. The original route retains the actual conditions, adversity and recovery evidence; no direction is selected.
- Multiple palace contacts in one layer are co-occurrence only, not causal evidence or a joint event.

## Contract

Each frame retains the sampled target, available layers, evidence JSON pointers and witness sets, candidates and co-occurrence. All outcome/direction/link fields are null. The scope is the finest required layer (day/month evidence is not annual evidence). Partial data restricts available palaces and layers. Provisional charts yield no candidates. Missing temporal data yields unavailable status. Reference pointers address the original comprehensive response. Do not equate the number of pointers with likelihood.

## Validation

Synthetic property-style checks cover all four palaces and six supported contact types, missing data, scope boundaries, preserved input, reference closure and non-certification. Generality here means deterministic cross-chart applicability, not empirical predictive validity. Real event prediction would require prospectively collected consented outcomes, preregistered event taxonomy, temporal holdout and baseline comparisons.


## V2/V3: source and outcome review (additive)

The public V1 envelope version and existing event candidate IDs are retained. The additional `reviewVersion: source-outcome-review-v3-preview` identifies the new fields.

Each candidate has `sourceReview` with IDs into the response-local `sources` catalog. The texts are contextual classical principles, not direct evidence of a specific modern event. All event examples, including employment, residence and contracts, remain modern editorial extensions. No exact classical event attribution is asserted.

Primary text references (online editions, not a complete critical collation):

- [子平真詮・論宮分用神配六親](https://www.donglishuzhai.net/chapter/3736.html): palace/kinship roles must be read with the chart's favorable and adverse context.
- [子平真詮・論用神成敗救應](https://www.donglishuzhai.net/chapter/3722.html): distinguish formation, damage, conditions and recovery; a local relationship is insufficient.
- [子平真詮・論行運](https://www.donglishuzhai.net/chapter/3738.html): read arrivals in the context of the original chart.
- [子平真詮・論刑沖會合解法](https://www.donglishuzhai.net/chapter/3720.html): review conflicting and resolving contacts together.

Each frame adds `mechanismReview` with original new route witnesses (single and joint) and existing route changes. The review preserves the native candidate ID, rule ID, witness ID, kind, status, source, conditions, signal directions and required transit layers. Only explicitly mapped native rule IDs generate new topical alternatives; unknown rules remain review-only. Legacy label-based V1 candidates are kept for compatibility without duplicating a mapped witness.

Existing changes distinguish support/recovery candidates, pressure/injury candidates, mixed candidates and unresolved signals. New routes distinguish structural support/damage/recovery, not proven effective action. These are **mechanism directions**, not event predictions or generic luck scores. A damage route may be conditional on whether the target function is needed.

Natal route linkage requires exact candidate/rule/witness/threat identity. Recovery references link only to damage with the exact candidate and threat rule/witness identity. Every row retains its own layer scope; a reference to another row does not elevate its temporal scope or confirm joint operation. No label-based joins, majority votes, or inference from an absent path. All actual effect and selection fields remain null.

Validation: the existing five isolated projector cases plus source-catalog closure, mixed-direction and cross-candidate threat isolation, unmapped and unavailable cases. Real-chart integration, broad regression and empirical event validation are separate tasks.

## V4: movement purpose review

Classical contextual source: [三命通會・卷三・論驛馬](https://zh.wikisource.org/zh-hant/三命通會/卷三). The text discusses official appointment and relocation in relation to fortune periods and the horse, subject to other conditions. The modern year/day-basis horse assignment is inherited from the existing shinsal rules; it is not attributed wholesale to that passage. No destination, country, travel distance, transport mode, probability, or actual event is inferred.

The response adds `movementVersion: movement-purpose-v4-preview` and frame-level `movementReview`. A sampled transit branch matching a native horse target is distinct from a clash or six-harmony contact to an actual observed natal horse palace. Year/day bases remain separate witnesses under one physical hit, not votes. Missing rule or layer data is unavailable/partial, not a negative finding. The exact source pointers are retained.

Modern purpose screens require a major contact to a relevant palace and a relevant ten-god arrival in the same transit layer as the horse hit. A natal-horse contact requires the same palace. Career uses month + officer; economic uses month/hour + wealth; learning uses month/hour + resource; residence uses year/day + resource. These are contextual hypotheses, not classical necessary/sufficient rules. Horse alone yields only a generic movement alternative. Relevant native mechanism rows are linked as same-layer context; they do not prove causation or select an outcome. All actual movement, purpose, destination and effect fields remain null. Finer layer evidence cannot become a coarser claim.

Three additional isolated test cases cover basis deduplication, exact observed palace binding, scope separation, unavailable inputs and no destination inference. The test fixture is a synthetic projection contract, not empirical prediction evidence.
