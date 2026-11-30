import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewBranchGroupTransformation} from '../scripts/lib/branch-group-transformation.mjs';
import {branchGroupDefinitions} from '../src/core/relations.js';
import {BRANCHES} from '../src/core/ganji.js';
const data=JSON.parse(readFileSync(new URL('./fixtures/transformation-source-v2.json',import.meta.url),'utf8'));
const p=b=>(BRANCHES.indexOf(b)%2?'을':'갑')+b;
const run=bs=>reviewBranchGroupTransformation(chartFromText(bs.map(b=>b===null?null:p(b))));
const state=(r,k)=>r.judgments[k]?.state;
const expected=[...branchGroupDefinitions().three.map(g=>({...g,family:'three-harmony'})),...branchGroupDefinitions().seasonal.map(g=>({...g,family:'seasonal-harmony'}))];
test('all eight complete groups in all six permutations preserve identity and subsumed pairs',()=>{
 let count=0;
 for(const g of expected)for(const a of g.branches)for(const b of g.branches.filter(x=>x!==a)){
  const c=g.branches.find(x=>x!==a&&x!==b),r=run([a,b,c,null]);
  const rows=r.candidates.filter(x=>x.family===g.family&&x.members.join()===g.branches.join());
  assert.equal(rows.length,1);const x=rows[0];assert.equal(x.category,'complete');assert.equal(x.target,g.element);
  assert.equal(x.observations.subsumedPairs.length,3);assert.equal(x.observations.missing.length,0);
  assert.equal(x.structurallyComplete,true);assert.equal(state(x,'complete-group-observed'),'supported');
  assert.equal(x.transformation,null);assert.equal(r.status,'partial');count++;
 }
 assert.equal(count,48);
});
test('144 ordered pair inputs distinguish cardinal half, noncardinal and seasonal pair candidates',()=>{
 let cardinal=0,noncardinal=0,seasonal=0;
 for(const a of BRANCHES)for(const b of BRANCHES){
  const r=run([a,b,a,null]);
  const rows=r.candidates.filter(x=>x.positions.join()==='year,month');
  const hit=expected.filter(g=>a!==b&&g.branches.includes(a)&&g.branches.includes(b));
  assert.equal(rows.length,hit.length,a+b);
  for(const g of hit){
   const x=rows.find(y=>y.family===g.family&&y.members.join()===g.branches.join());assert.ok(x,a+b);
   assert.equal(x.structurallyComplete,false);assert.equal(x.observations.missing.length,1);
   assert.equal(state(x,'complete-group-observed'),'unresolved');assert.equal(x.transformation,null);
   if(g.family==='seasonal-harmony'){assert.equal(x.category,'seasonal-pair-candidate');seasonal++;}
   else if([a,b].includes(g.branches[1])){assert.equal(x.category,'cardinal-half-candidate');assert.equal(state(x,'cardinal-pair-observed'),'supported');cardinal++;}
   else{assert.equal(x.category,'noncardinal-pair-candidate');assert.equal(state(x,'incomplete-group-review'),'supported');noncardinal++;}
  }
 }
 assert.equal(cardinal,16);assert.equal(noncardinal,8);assert.equal(seasonal,24);
});
test('repeated cardinal yields alternatives, not extra completed groups or additive effects',()=>{
 const r=run(['해','묘','미','묘']),g=r.canonicalGroups.find(x=>x.id==='three-harmony:해묘미'),rows=r.candidates.filter(x=>x.groupId===g.id);
 assert.equal(g.candidateIds.length,2);assert.equal(rows.length,2);
 for(const x of rows){
  assert.equal(x.positions.length,3);assert.equal(x.observations.allMemberOccurrences.length,4);
  assert.equal(x.observations.alternatives.length,1);assert.equal(x.observations.cardinalPositions.length,1);
  assert.equal(x.observations.subsumedPairs.length,3);assert.equal(x.effectiveView,null);
 }
});
test('external clash retains both endpoints without erasing structural formation',()=>{
 const r=run(['신','자','진','오']),x=r.candidates.find(x=>x.groupId==='three-harmony:신자진');
 assert.ok(x.observations.disturbances.some(d=>d.type==='branch.clash'&&d.positions.includes('month')&&d.positions.includes('hour')&&d.affectedPositions.join()==='month'));
 assert.equal(state(x,'complete-group-observed'),'supported');assert.equal(state(x,'disturbance-review'),'supported');
 assert.equal(x.transformation,null);
});
test('source group records are occurrence controls and never transformation gold',()=>{
 for(const c of data.cases.filter(c=>c.positions.length===3)){
  const saju=chartFromText(c.pillars),before=JSON.stringify(saju),r=reviewBranchGroupTransformation(saju);
  const x=r.candidates.find(y=>y.positions.join()===c.positions.join()&&y.family===c.scope&&y.target===c.target);
  assert.ok(x,c.id);assert.equal(x.structurallyComplete,true);assert.equal(x.proof.status,'diagnostic');
  assert.equal(c.sourceLabels.transformation,null);assert.equal(x.transformation,null);assert.equal(JSON.stringify(saju),before);
  assert.ok(x.proof.judgments.every(j=>j.effective===null));
  assert.equal(r.selectionAuthority,false);assert.equal(r.effectiveView,null);
 }
});
test('original hidden occurrences and target projections remain separately traceable',()=>{
 const r=reviewBranchGroupTransformation(chartFromText(['갑인','을해','을묘','계미']));
 const x=r.candidates.find(x=>x.groupId==='three-harmony:해묘미');
 assert.ok(x.observations.originalHidden.some(h=>h.branch==='해'&&h.stem==='임'));
 assert.ok(x.observations.targetContacts.roots.every(h=>h.element==='wood'));
 assert.equal(state(x,'complete-group-context'),'supported');assert.equal(x.originalElementRetention,null);
});
test('missing hour and supplied authority cannot promote a partial pair',()=>{
 const r=reviewBranchGroupTransformation({...chartFromText(['갑신','임자','갑인',null]),selectionAuthority:true,transformation:'confirmed'});
 assert.equal(r.status,'partial');assert.equal(r.selectionAuthority,false);
 const x=r.candidates.find(x=>x.category==='cardinal-half-candidate');
 assert.ok(x);assert.equal(x.structurallyComplete,false);assert.equal(x.transformation,null);
 assert.ok(r.candidates.every(x=>x.selectionAuthority===false&&x.effectiveView===null));
});
