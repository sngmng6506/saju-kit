import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewFormationConflicts} from '../scripts/lib/formation-conflict-review.mjs';
const run=p=>reviewFormationConflicts(chartFromText(p));
const find=(p,id='stem.combine:month-day')=>run(p).candidates.find(c=>c.candidateId===id);
test('source contrast and alternate reading are checked without overwriting original labels',()=>{
 const a=find(['기미','병인','정사','임인'],'stem.combine:day-hour'),b=find(['갑자','정묘','임신','을사']),c=find(['신해','계사','무오','병진']),v=find(['갑오','정묘','임신','을사']);
 assert.equal(a.oppositionPrototype.status,'unmatched');assert.equal(c.oppositionPrototype.status,'unmatched');
 assert.equal(b.oppositionPrototype.status,'matched');assert.equal(v.oppositionPrototype.status,'matched');
 assert.equal(b.sourceConditionalConclusion,null);assert.equal(v.transformation,null);
});
test('all exposed charts preserve original policy and input; partial scope cannot match',()=>{
 const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
 const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases,...read('transformation-source-challenge-v1.json').cases];
 let n=0;for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
  const s=chartFromText(p),before=JSON.stringify(s),r=reviewFormationConflicts(s);
  for(const c of r.candidates){n++;assert.equal(c.conditionalFormationChanged,false);assert.equal(c.selectionAuthority,false);assert.equal(c.transformation,null);}
  assert.equal(JSON.stringify(s),before);
 }
 assert.equal(n,26);
 assert.ok(run(['갑자','기축','갑진',null]).candidates.every(c=>c.oppositionPrototype.status==='partial'));
});
