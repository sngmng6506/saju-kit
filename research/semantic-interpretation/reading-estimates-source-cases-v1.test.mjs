import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES,EXCLUDED,runSourceCases,summarize} from './reading-estimates-source-cases-v1.mjs';
// Frozen agreement of the pattern-use pick with the use 子平真詮 states for its own
// example charts. Development cases shaped the transparency rules; holdout cases
// (論財, 論建祿月劫) were scored once before and once after that change. The v2 strength
// policy was not tuned on either set; its one lost pattern match (范太傅) is kept.
test('source example cases reproduce printed pillars and keep frozen agreement',()=>{
 assert.equal(CASES.length,59);assert.equal(EXCLUDED.length,11);
 const rows=runSourceCases();
 for(const r of rows.filter(r=>r.status==='evaluated'))assert.ok(r.birth&&r.expect.length>0);
 assert.deepEqual(rows.filter(r=>r.status!=='evaluated').map(r=>r.name),['都統制','李狀元','李知府']);
 const dev=summarize(rows,'development'),hold=summarize(rows,'holdout');
 assert.deepEqual([dev.evaluated,dev.familyMatch,dev.patternMatch,dev.balanceMatch,dev.leadingMatch],[36,34,33,10,19]);
 assert.deepEqual([hold.evaluated,hold.familyMatch,hold.patternMatch,hold.balanceMatch,hold.leadingMatch],[20,16,15,4,10]);
});
