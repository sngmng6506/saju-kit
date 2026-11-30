# S0 — source provenance and release readiness

Reviewed 2026-11-30 against frozen descriptive engine
`bbc6d4fae918e2717c19a384465c39d7be555957`. This is an engineering evidence inventory, not legal
clearance. The package remains private; no owner license is granted here.

| Material | Exact repository evidence | External source / status |
| --- | --- | --- |
| Solar-term table, 1899–2101 | src/data/solar-terms.js; scripts/build-calendar-data.mjs | manseryeok 2.0.0, with lunar-javascript minute correction according to generator comments. MIT reported by upstream; exact incorporated lunar-javascript revision and license notice still need verification. |
| Lunar month table | src/data/lunar-months.js; same generator | manseryeok 2.0.0 identifies KASI lunar calendar data; official API catalog lists no restriction on permitted use. Confirm original extraction/coverage and retain provenance. |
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
Archive fetch in this execution environment failed DNS. No exact archive
license text or generated-table reproduction was inspected here. Do not
invent a copyright holder/date or treat links as a substitute for required
license notices. Before commercial/browser redistribution: retrieve exact
upstream notices and revision lineage, resolve data/fixture/modern-text
terms, obtain owner approval for project licensing, package applicable
notices with each distribution (including browser vendor copies), inspect
npm pack contents. No npm publish, source license change or consumer deploy
is authorized by this review.

## Frozen validation receipts

The intended frozen revision has 181 native test files and 47 full-profile
jobs. The user reported all checks passed; final raw summary and both
consumer PASS lines have not been supplied. Earlier failures and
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
