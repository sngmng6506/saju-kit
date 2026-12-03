# S0 — source provenance and release readiness

Reviewed 2026-11-30 against frozen descriptive engine
`bbc6d4fae918e2717c19a384465c39d7be555957`. This is an engineering evidence inventory, not legal
clearance. The package remains private; no owner license is granted here.

| Material | Exact repository evidence | External source / status |
| --- | --- | --- |
| Solar-term table, 1899–2101 | src/data/solar-terms.js; scripts/build-calendar-data.mjs | manseryeok 2.0.0, with lunar-javascript minute correction according to generator comments. Pinned upstream generator and lockfile identify lunar-javascript 1.7.7; exact historical generation not independently reproduced. See S0 lineage follow-up. |
| Lunar month table | src/data/lunar-months.js; same generator | manseryeok 2.0.0; its pinned README distinguishes KASI lunar API data through 2049 from astronomical computation (6tail) in 2050–2100. Official API catalog lists no restriction on permitted use. Confirm extraction/coverage and downstream terms; see exact-package follow-up below. |
| Build-only package | package-lock.json | manseryeok 2.0.0; MIT metadata; pinned npm integrity below. No runtime dependency. |
| KASI reference fixtures | test/fixtures/kasi-solar-terms.json; kasi-lunar.json | Almanac cross-checks for selected years/dates, not an exhaustive independent calendar validation; exact almanac/fixture reuse terms still need review. Fixtures are not included by the package files allowlist. |
| Traditional rule tables and research fixtures | NATAL_METHOD.md, MOVE_RULES.md, domain catalogs, per-rule source references | Distinguish traditional factual correspondences from modern translations, annotations, editions, copied tables and curated datasets. References do not grant permission. Review text/data lineage before distribution. |
| Project code | package.json private:true; root LICENSE, LICENSE.md and NOTICE not found at review | Owner must choose terms and confirm ownership. Do not assume MIT for saju-kit from upstream metadata. |

External evidence checked:
- [manseryeok upstream README](https://github.com/yhj1024/manseryeok): MIT designation, KASI lunar source.
- [Pinned package](https://www.npmjs.com/package/manseryeok/v/2.0.0), [archive](https://registry.npmjs.org/manseryeok/-/manseryeok-2.0.0.tgz).
- [lunar-javascript upstream LICENSE](https://github.com/6tail/lunar-javascript/blob/master/LICENSE): MIT; current upstream is not proof of the incorporated version.
- [KASI lunar API](https://www.data.go.kr/data/15012679/openapi.do), [official machine-readable catalog](https://www.data.go.kr/catalog/15012679/openapi.json): permitted-use restriction listed as none. This does not by itself clear unrelated almanacs, third-party source code or editions.
- [KASI almanac reference](https://astro.kasi.re.kr/kor/life/post/almanac?search_year=2027).

Pinned archive integrity from package-lock.json:
`sha512-h4YeuKP+vsAa01K72v/H+5MwxEZd1Sv7H2hC8YU7r05JjNaCDvVhGaIot0zxrktyZVU6SGN5Ed9d1coTWW8rpQ==`.
Initial archive fetch failed DNS. Subsequent isolated CI obtained the exact
archive notice and reproduced the generated tables (see follow-up below). Do not
invent a copyright holder/date or treat links as a substitute for required
license notices. Before commercial/browser redistribution: retrieve exact
upstream notices and revision lineage, resolve data/fixture/modern-text
terms, obtain owner approval for project licensing, package applicable
notices with each distribution (including browser vendor copies), inspect
npm pack contents. No npm publish, source license change or consumer deploy
is authorized by this review.

## Frozen validation receipts

The intended frozen revision has 181 native test files and 47 full-profile
jobs. The user reported all checks passed; the original historical raw summary
and consumer PASS lines have not been supplied. Independent replay evidence
is now available (see F4 follow-up below). Earlier failures and
infrastructure fixes are retained as history, not counted as final receipts.

If already available, reuse the original files. Otherwise reproduce on a
clean detached checkout of the frozen SHA; retain outside that checkout:

```powershell
git worktree add --detach ../saju-frozen bbc6d4fae918e2717c19a384465c39d7be555957
Set-Location ../saju-frozen
npm run validate:pattern-outcome -- ../saju-final-validation
npm run verify:consumers -- friends ../saju-friends-f4 HEAD | Tee-Object ../friends-final.log
npm run verify:consumers -- rent ../rent-or-buy-kr-f4 HEAD | Tee-Object ../rent-final.log
```

Use the receipt inspector from the updated main checkout (not the frozen
checkout where the inspector did not yet exist):
```sh
node scripts/verify-frozen-release.mjs ../saju-final-validation/summary.json ../friends-final.log ../rent-final.log
```

Checks exact frozen SHA, full profile, both clean states, unique native
file count, all 47 distinct job names and successful process exits, and
both consumer identities/scope. It does not independently rerun, authenticate
or prove the contents of a supplied receipt; retain the original logs and
compare actual consumer revisions with the intended snapshots. It cannot
grant decision authority or license clearance.

## Next baseline

S1–S5 are additive library engineering and neutral observational scope:
facade/result contract, types/docs, month/day transits, traditional
shinsal observations, measured performance. Keep frozen release branch
and prior APIs intact. No categorical strength/pattern/useful-element
promotion or special formations in this extension. The S0 engineering
inventory is complete; raw receipt collection and rights clearance
remain explicit outstanding release prerequisites.

## S0 exact-package reproduction (2026-12-03)

Candidate `6e8ab106812a9af04cb3ac41134601ab1344f1d1`.
[CI run 47004555561](https://github.com/sngmng6506/saju-kit/actions/runs/47004555561)
executed on Linux / Node 22.16.0, TZ=UTC. npm ci --ignore-scripts and
npm pack manseryeok@2.0.0 succeeded; actual archive SHA-512 equals the
lockfile integrity above. The installed archive contains an MIT LICENSE
with copyright (c) 2025 Yoohyojun. This is the upstream package's notice,
not a license grant for saju-kit. The README in this exact version
distinguishes lunar API data (1391–2049) from 6tail astronomical
computation (2050–2100); do not characterize the whole generated table
as direct KASI data. See the lineage follow-up below for the pinned development dependency and
remaining historical data-generation uncertainty.

The existing generator reproduced both checked-in tables byte-for-byte
(203 solar-term years, 2,498 lunar month entries); git diff and clean
worktree checks passed. SHA-256 of each unchanged file:

- solar-terms.js: `f55f52e78ea08d2bcb6c4d434bb3134d18d9ec0e1b811bafca464d917af6e0b4`
- lunar-months.js: `cf7820b8c46de3048f032e40dc85a743c5dfa25cd863f2cbd46b41e67594df2d`

[Evidence archive](https://github.com/sngmng6506/saju-kit/actions/runs/47004555561/artifacts/15670948578)
SHA-256 `fb7fbda9be68cf4f2faa0ae51e0790fcb750ed0cf6f5ad40142f3867f1987153`;
includes exact upstream license, package integrity and before/after
hashes. CI retention seven days. Initial workflow configuration failed
before execution; corrected runner path setup passed. No runtime files
changed. Reproduction is not independent astronomical validation or
rights clearance. Preserve all applicable notices in future distributions;
owner license, underlying third-party terms, modern-text/fixture rights,
and original frozen release receipts remain outstanding.

### Captured upstream license (manseryeok 2.0.0)

```text
MIT License

Copyright (c) 2025 Yoohyojun

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## S0 upstream lineage follow-up (2026-12-03)

The annotated [manseryeok v2.0.0 tag](https://github.com/yhj1024/manseryeok/tree/fba3253d7305b8b61189bd78318a7a27ed8c9b09)
resolves to `fba3253d7305b8b61189bd78318a7a27ed8c9b09`.
At that immutable source revision:

- [pnpm-lock.yaml](https://github.com/yhj1024/manseryeok/blob/fba3253d7305b8b61189bd78318a7a27ed8c9b09/pnpm-lock.yaml)
  pins development dependency lunar-javascript 1.7.7, with integrity
  `sha512-u/KYiwPIBo/0bT+WWfU7qO1d+aqeB90Tuy4ErXenr2Gam0QcWeezUvtiOIyXR7HbVnW2I1DKfU0NBvzMZhbVQw==`.
- [Solar-term generator](https://github.com/yhj1024/manseryeok/blob/fba3253d7305b8b61189bd78318a7a27ed8c9b09/tools/gen-solar-terms.mjs)
  uses 6tail solar-term instants to produce minute corrections to the
  Meeus solver. This identifies the locked development environment;
  it does not independently establish that the published correction table
  was generated using exactly this lockfile.
- [Lunar generator](https://github.com/yhj1024/manseryeok/blob/fba3253d7305b8b61189bd78318a7a27ed8c9b09/tools/build-lunar-kasi.mjs)
  derives month lengths and leap-month placement from KASI Julian-day
  differences for 1391–2049. It retains pre-existing values for
  2050–2100 rather than regenerating them. The original creation version
  of that tail cannot be inferred from the current lockfile.
- [6tail v1.7.7](https://github.com/6tail/lunar-javascript/tree/4c45a59f79b856125516f31aefa8295035c16afd)
  resolves to `4c45a59f79b856125516f31aefa8295035c16afd`.
  Its [exact LICENSE](https://github.com/6tail/lunar-javascript/blob/4c45a59f79b856125516f31aefa8295035c16afd/LICENSE)
  is MIT, copyright (c) 2018 6tail. The tagged notice was read; the
  historical tail-generation dependency and exact npm archive of 6tail
  were not independently recovered in this review.
- [KASI official catalog](https://www.data.go.kr/catalog/15012679/openapi.json)
  and [API terms](https://www.data.go.kr/data/15012679/openapi.do)
  identify the permitted-use scope as unrestricted. This applies to that
  API dataset, not every almanac, modern edition, translation or other
  third-party material.

Remaining rights gate: confirm owner licensing choice for saju-kit,
review remaining modern-text/research fixture lineage and rights, and
preserve applicable full notices in actual npm/browser distributions.
The existing downstream byte-identical reproduction is unchanged.
This review made no new API calls to KASI with credentials, no independent
upstream table generation, no package publication and no consumer change.
No new predictive authority or license clearance is asserted.

## S0 research material and distribution boundary (2026-12-03)

Inventory at `8fe2112cae9282ce1123b325248ff1b9972e33da`. The 712 tracked runtime, type, test, script,
README, package and lockfile blobs are identical to the tested candidate
`6e8ab106812a9af04cb3ac41134601ab1344f1d1`. The original
[npm pack receipt](https://github.com/sngmng6506/saju-kit/actions/runs/47002946424/artifacts/15669289569)
was read directly: 325 files (316 src, 7 types, README and package.json).
No test fixture, research document, or research JSON result is packaged.
The source repository is a different distribution surface; package
exclusions do not remove material from GitHub or source archives.

All 34 JSON fixtures under test/fixtures were parsed for a source
metadata inventory (not a line-by-line copyright review). 27 contain
external URL references; seven do not: the two calendar controls,
four baseline result snapshots, and pattern-outcome-role-contrast-v1.
There are also 43 JSON documents/results under docs. Those result
documents were counted, not individually rights-reviewed.

| Material | Observed examples | Remaining review |
| --- | --- | --- |
| Classical chart transcription and labels | pattern-classical-v1/v2, strength-ditiansui-v1 | Separate chart data and project annotations from edition-specific expression; check each witness and any corrections. |
| Historical commentary and scanned books | ordinary-xu, lin, ran-yuan, wei, zhang, zou and yuan families | Confirm edition, author and commentator, source terms, short excerpts/reasons and any personal details; links and dates alone are not permission. |
| Source-derived probes and method controls | pattern-outcome reference/mechanism/role fixtures, useful-element and month-command controls | Separate source-derived cases from constructed contrasts, hypotheses and computed baselines; do not describe a corpus as independent empirical ground truth. |
| Runtime relation and interpretation tables | src/core/hidden-stems.js; src/features/pattern/candidate-source.js; src/features/climate/source-v4.js | Reviewed examples encode a versioned convention or selective source abstractions. Verify any edition-specific expression, selection or arrangement separately. |
| Literal classical clauses returned as evidence | src/features/pattern/outcome-source-effect-policy.js | 25 short element-specific clauses attributed to 三命通會, with a parallel edition link. Review source edition and text lineage; not an exhaustive inventory of all runtime text. |

The captured npm pack manifest contains neither LICENSE nor NOTICE.
The upstream MIT notices already identified must be considered in any
actual distribution, including browser vendor snapshots; documenting
provenance alone is not a substitute for carrying applicable notices.
The owner must explicitly choose the project's own licensing policy
and confirm rights in original code. No new project license is assigned
by this inventory. Keep private package publication disabled, preserve
the original frozen engine and both deployed pins, and do not expand
research policy while the final acceptance gates remain open.

This is a source/packaging inventory, not a legal determination.
No full comparison against every external edition, modern translation
or text provider's terms was performed. No new runtime changes, native
rerun or consumer deployment. Final monolithic verification and
consumer-wide release failure remain separate outstanding gates.

## S0 notice packaging follow-up

The root NOTICE.md preserves both identified upstream MIT notices with
their immutable source links and KASI attribution. The package allowlist
and final release package-path contract require NOTICE.md. This is an
attribution safeguard, not a new project license or clearance of the
remaining text/data materials. Browser vendors must include the same
applicable notice separately when a migration is explicitly approved;
no existing consumer pin or snapshot is changed here.

## F4 independent replay (2026-12-03)

Original frozen engine `bbc6d4fae918e2717c19a384465c39d7be555957`
remains unchanged. [Native replay](https://github.com/sngmng6506/saju-kit/actions/runs/47007020207)
passed 1,283/1,283 native tests, 181 distinct test paths and 47/47 full
profile jobs on Linux / Node 22.16.0. Clean before/after HEAD matches.
[Raw archive](https://github.com/sngmng6506/saju-kit/actions/runs/47007020207/artifacts/15673765671)
contains all 95 report files; SHA-256
`f7c0dd4fcc5f6786a56cdd3a7185a9fb9ccc4d972f3963be8739258ce6bf3e34`.

Both current consumer snapshots passed their scoped compatibility
replay for the exact frozen candidate: friends (22 baseline + 22
candidate tests, typecheck/build), rent (133 + 133 tests, vendor
integrity). The initial historical rent verifier failed on a stale
adapter identity because it replaced the short path without the full
commit SHA. The corrected verifier at `50ef947` passed without changing
the frozen source or production pins. Original failure retained in
the consumer CI history. Private consumer archives remain in their
respective repositories. The existing frozen-release receipt inspector
was executed against the three actual receipts using the exact
repository blob `9d956ca112a085da40c1534fb3e3dcc01bfb42a3`;
passed=true, errors=[], decisionAuthority=false, licenseCleared=false.

These are fresh independent replays with current consumer snapshots,
not recovery of the original November receipts or proof of the
original consumer SHAs. Archive retention is seven days; preserve
original archives separately for long-term reproducibility. The
original freeze remains, and this does not satisfy the additive
candidate's separate single-run release requirement or outstanding
rights/owner approvals. No runtime, pin, or deployment changes.

## S0 targeted runtime text lineage follow-up (2026-12-03)

At notice-bearing candidate `50ef94737f9d71c404add98ffe402827a19100d6`,
read eight packaged source modules (four `src/features/climate/source-v*.js`
and `src/features/pattern/{candidate-source,mixed-use-source,outcome-purity-source,outcome-source-effect-policy}.js`).
A lexical scan of contiguous Han-character runs (including comments and URLs)
found no run longer than seven characters in the first seven modules.
Manual inspection identifies section labels, structured stem/branch tables
and project-coded conditional motifs, not long verbatim passages. This is
not a comparison against all modern source expressions or proof of independent
creation; source-specific selection/arrangement and provider terms remain open.
Climate v3 has a pinned electronic revision; other cited witnesses include
mutable Wikisource, NCC, Dongli Shuzhai, Kaucim and Chenshu Paipan pages.

The eighth module contains 25 short literal five-element clauses. Manual
comparison against [the cited primary text](https://www.shidianguji.com/book/SK1610/chapter/1mecpy8lhe70z)
(volume 1, final passage under 土, attributed to 徐大升) locates all 25,
ignoring punctuation/spacing, with no missing clause. [Chinese Text Project,
volume 1, paragraph 12](https://ctext.org/wiki.pl?chapter=926860&if=en)
provides a parallel traditional-character witness with orthographic variants.
The existing volume 12 元理賦 reference is a parallel passage, not the
primary chapter location; its full clause-by-clause match was not verified
in this review. No source link or returned evidence was changed.

This narrows the remaining review to edition/transcription rights, provenance
of source-derived arrangements, other runtime text and research fixtures;
it does not clear redistribution or validate the traditional propositions.
No runtime edit, new release candidate, native rerun, license selection,
or consumer migration. The single-run acceptance gate remains blocked by
the missing private CI read credential or an authenticated local execution.
