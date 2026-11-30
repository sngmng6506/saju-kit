import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewEffectiveElementViews} from '../scripts/lib/effective-element-view.mjs';
import {analyzeNatalStructure} from '../src/core/natal.js';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const charts=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=(p,opts)=>reviewEffectiveElementViews(chartFromText(p),opts);
const find=(r,ids)=>r.scenarios.find(s=>s.assumedCandidateIds.length===ids.length&&ids.every(x=>s.assumedCandidateIds.includes(x)));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const stem='stem.combine:year-month',branch='branch.sixHarmony:year-month';
test('original chart, counts, characters, hidden inventory and empty scenario are preserved',()=>{
 const p=['갑자','기축','갑진','병오'],saju=chartFromText(p),before=JSON.stringify(saju),r=reviewEffectiveElementViews(saju);
 assert.equal(JSON.stringify(saju),before);assert.deepEqual(r.original.pillars,saju.pillars);
 assert.deepEqual(r.baseline.elementCounts,analyzeNatalStructure({saju}).elementCounts);
 const empty=find(r,[]);assert.ok(empty);assert.deepEqual(empty.slots,r.baseline.slots);
 assert.deepEqual(empty.rootContacts,r.baseline.rootContacts);assert.deepEqual(empty.relations,r.baseline.relations);
 assert.equal(sum(empty.delta.elementCountDelta),0);assert.equal(empty.delta.maskedHiddenIds.length,0);
 assert.equal(empty.delta.changedRelations.length,0);assert.equal(empty.delta.lostRootContacts.length,0);assert.equal(empty.delta.addedRootContacts.length,0);
});
test('stem allocation changes element only and never invents an exact transformed stem',()=>{
 const r=run(['갑자','기축','갑진','병오']),s=find(r,[stem]);assert.ok(s);
 const y=s.slots.find(x=>x.id==='stem:year'),m=s.slots.find(x=>x.id==='stem:month');
 assert.equal(y.character,'갑');assert.equal(y.originalElement,'wood');assert.equal(y.element,'earth');
 assert.equal(m.character,'기');assert.equal(m.element,'earth');
 assert.equal(y.projectedStem,null);assert.equal(m.literalIdentityAvailable,false);
 assert.ok(s.rootContacts.filter(c=>c.stemSlot==='stem:year'||c.stemSlot==='stem:month').every(c=>c.match==='same-element'));
 assert.equal(s.delta.maskedHiddenIds.length,0);assert.equal(s.delta.elementCountDelta.wood,-1);assert.equal(s.delta.elementCountDelta.earth,1);
});
test('branch allocation masks original hidden access without removing hidden data or fabricating roles',()=>{
 const r=run(['갑자','기축','갑진','병오']),s=find(r,[branch]);assert.ok(s);
 assert.equal(s.hiddenInventory.length,r.original.hidden.length);
 assert.ok(s.hiddenInventory.filter(h=>['year','month'].includes(h.position)).every(h=>h.accessUnderAssumption==='masked'));
 assert.ok(s.hiddenInventory.some(h=>h.position==='year'&&h.stem==='계'));
 assert.equal(s.allocatedBranchContacts.length,2);
 assert.ok(s.allocatedBranchContacts.every(c=>c.element==='earth'&&c.stem===null&&c.role===null&&c.yinYang===null));
 assert.ok(s.rootContacts.every(c=>!s.delta.maskedHiddenIds.includes(c.rootId)));
 assert.ok(s.rootContacts.filter(c=>c.rootKind==='allocated-element-contact').every(c=>c.match==='same-element'&&c.hypothetical));
 assert.equal(s.reference.monthBranchAllocated,true);assert.equal(s.reference.monthCommandRecalculation,null);
});
test('day stem participation blocks ordinary day reference even if target element is unchanged',()=>{
 const r=run(['무술','갑자','기사','무진']),s=find(r,['stem.combine:month-day']);assert.ok(s);
 assert.equal(s.reference.originalDayMaster.stem,'기');assert.equal(s.reference.hypotheticalDayElement,'earth');
 assert.equal(s.reference.dayStemAllocated,true);assert.equal(s.reference.ordinaryDayReferenceUsable,false);
 assert.equal(s.reference.tenGodRecalculation,null);
 assert.equal(s.reviewObligations.dayReferenceReviewRequired,true);
});
test('joint dependencies remain obligations for selected and unselected local candidates',()=>{
 const r=run(['갑자','기축','갑진','병오']),s=find(r,[stem,branch]);assert.ok(s);
 assert.ok(s.reviewObligations.originalContextDependencies.some(d=>d.reviewCandidateSelected));
 assert.ok(s.reviewObligations.originalContextDependencies.some(d=>!d.reviewCandidateSelected));
 assert.equal(s.reviewObligations.localHypothesesReevaluated,false);
 assert.equal(s.reviewObligations.dependenciesExhaustive,false);assert.equal(s.reviewObligations.allResolved,false);
 assert.equal(s.reviewObligations.newContactsMayRequireReview,true);
});
test('partial and budget-limited inputs never promote a scenario or hide incomplete search',()=>{
 const r=run(['갑자','기축','갑진',null]);
 assert.equal(r.status,'partial');assert.equal(r.original.slots.length,6);
 assert.ok(r.scenarios.every(s=>sum(s.elementCounts)===6&&s.confirmed===false));
 const q=run(['갑자','기축','갑진','병오'],{maxScenarios:1});assert.equal(q.status,'budget-exceeded');
 assert.equal(q.scenarios,null);assert.equal(q.scenarioCount,null);assert.equal(q.allocationComplete,false);
 assert.equal(sum(q.baseline.elementCounts),8);assert.equal(q.selectedScenario,null);
});
test('all 29 exposed charts conserve observed slots and trace every allocation and delta',()=>{
 const unique=new Map(charts.map(c=>[c.pillars.join(),c.pillars]));assert.equal(unique.size,29);
 let scenarios=0;
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewEffectiveElementViews(saju);
  assert.equal(r.selectionAuthority,false);assert.equal(r.effectiveView,null);assert.equal(r.selectedScenario,null);
  assert.equal(r.scenarioCount,r.jointReview.allocation.count);
  assert.deepEqual(r.baseline.elementCounts,analyzeNatalStructure({saju}).elementCounts);
  for(const s of r.scenarios){
   scenarios++;assert.equal(s.confirmed,false);assert.equal(s.effectiveForce,null);assert.equal(sum(s.elementCounts),8);
   assert.equal(sum(s.delta.elementCountDelta),0);assert.equal(s.hiddenInventory.length,r.original.hidden.length);
   const q=r.jointReview.allocation.scenarios.find(x=>x.id===s.scenarioId);
   assert.equal(s.delta.allocatedSlots.length,q.assignments.length);
   for(const a of q.assignments){const slot=s.slots.find(x=>x.id===a.slot);assert.equal(slot.element,a.target);assert.equal(slot.assignment.candidateId,a.candidateId);}
   assert.ok(s.slots.every(x=>x.character===r.original.slots.find(y=>y.id===x.id).character));
   assert.equal(s.relations.length,28);
   assert.ok(s.rootContacts.every(c=>s.slots.some(x=>x.id===c.stemSlot&&x.element===c.element)));
   assert.equal(s.reviewObligations.allResolved,false);
  }
  assert.equal(JSON.stringify(saju),before);assert.deepEqual(reviewEffectiveElementViews(saju),r);
 }
 assert.equal(scenarios,110);
});
