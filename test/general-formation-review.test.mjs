import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewGeneralFormation} from '../scripts/lib/general-formation-review.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases,...read('transformation-source-challenge-v1.json').cases];
test('36 exposed charts preserve original scope and never grant effective authority',()=>{
 const unique=new Map(data.map(c=>[c.pillars.join(),c.pillars]));assert.equal(unique.size,36);
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewGeneralFormation(saju);
  assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);
  for(const c of r.candidates){assert.equal(c.scope,'day-master');assert.equal(c.transformation,null);assert.equal(c.trueFalse,null);
   assert.equal(c.selectionAuthority,false);assert.ok(c.proof.judgments.every(j=>j.effective===null));
   if(c.conditionalFormation!==null)assert.equal(c.formationState,'supported');
  }
  assert.equal(JSON.stringify(saju),before);
 }
});
test('new source occurrence identities stay separate and labels cannot alter inference',()=>{
 for(const c of data.filter(x=>x.occurrenceIds)){
  const saju=chartFromText(c.pillars),r=reviewGeneralFormation(saju);
  assert.ok(c.occurrenceIds.every(id=>r.candidates.some(x=>x.candidateId===id&&x.target===c.target)));
  assert.deepEqual(reviewGeneralFormation({...saju,sourceFormation:'not-formed'}),r);
 }
});
