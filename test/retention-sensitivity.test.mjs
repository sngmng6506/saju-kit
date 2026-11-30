import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewEffectiveElementViews} from '../scripts/lib/effective-element-view.mjs';
import {reviewRetentionSensitivity} from '../scripts/lib/retention-sensitivity.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const charts=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const p=['갑자','기축','갑진','병오'];
const run=(p,o)=>reviewRetentionSensitivity(chartFromText(p),o);
const find=(r,id)=>r.groups.find(g=>g.assumedCandidateIds.length===1&&g.assumedCandidateIds[0]===id);
test('two assigned branches enumerate nine independent access assumptions',()=>{
 const r=run(p),g=find(r,'branch.sixHarmony:year-month');
 assert.ok(g);assert.equal(g.variantCount,9);
 assert.equal(new Set(g.variants.map(v=>v.variantId)).size,9);
 const q=r.retentionModel.groups.find(x=>x.scenarioId===g.scenarioId);
 for(const v of q.variants){
  const h=v.view.hiddenInventory;
  for(const root of h){
   const m=v.retentionBySlot[root.branchSlot];
   const retained=!m||m==='retain-all'||(m==='retain-target'&&root.element==='earth');
   assert.equal(root.accessUnderAssumption,retained?'retained':'masked');
  }
  assert.equal(v.view.hiddenInventory.length,r.retentionModel.original.hidden.length);
  assert.equal(v.view.allocatedBranchContacts.length,2);
 }
 assert.ok(g.sensitivity.literalHiddenOccurrences.assumptionSensitive.length);
 assert.equal(g.sensitivity.monthPrincipal.invariant,false);
});
test('original mask policy is exactly preserved and stem-only scenarios have one variant',()=>{
 const saju=chartFromText(p),old=reviewEffectiveElementViews(saju),r=reviewRetentionSensitivity(saju);
 for(const g of r.retentionModel.groups){
  const v=g.variants.find(x=>Object.values(x.retentionBySlot).every(m=>m==='mask-all'));
  assert.deepEqual(v.view,old.scenarios.find(s=>s.scenarioId===g.scenarioId));
  if(!g.assignedBranchSlots.length)assert.equal(g.variants.length,1);
 }
});
test('retained month principal does not restore ordinary pattern authority',()=>{
 const r=run(p),g=find(r,'branch.sixHarmony:year-month'),v=g.variants.find(x=>x.retentionBySlot['branch:month']==='retain-all');
 assert.ok(v.interpretation.pattern.month.literalPrincipal);
 assert.equal(v.interpretation.pattern.month.ordinaryPatternReferenceUsable,false);
 assert.equal(v.interpretation.pattern.month.familyHypothesis,null);
 assert.equal(v.interpretation.pattern.selectedPattern,null);
});
test('day allocation never regains literal ten gods through branch retention',()=>{
 const r=run(['갑자','기축','갑진','기사']);
 const g=r.groups.find(x=>x.assumedCandidateIds.includes('stem.combine:day-hour')&&x.assignedBranchSlots.length);
 assert.ok(g);
 for(const v of g.variants){assert.equal(v.interpretation.reference.ordinaryDayReferenceUsable,false);assert.ok([...v.interpretation.pattern.visibleRoles,...v.interpretation.pattern.hiddenRoles].every(x=>x.tenGod===null));}
});
test('budget fails closed with required count, not a truncated variant sample',()=>{
 const r=run(p,{maxVariants:1});assert.equal(r.status,'retention-budget-exceeded');assert.equal(r.groups,null);assert.equal(r.variantCount,null);assert.ok(r.requiredVariants>1);assert.equal(r.enumerationComplete,false);
 const q=run(p,{maxScenarios:1});assert.equal(q.status,'allocation-budget-exceeded');assert.equal(q.requiredVariants,null);assert.equal(q.groups,null);
 const partial=run(['갑자','기축','갑진',null]);assert.equal(partial.status,'partial');assert.equal(partial.completeHour,false);
});
test('all exposed charts preserve allocation identity and compute exact common and possible sets',()=>{
 const unique=new Map(charts.map(c=>[c.pillars.join(),c.pillars]));
 let allocations=0,variants=0;
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewRetentionSensitivity(saju);
  assert.equal(r.enumerationComplete,true);assert.equal(r.selectedVariant,null);assert.equal(r.selectionAuthority,false);
  for(const g of r.groups){allocations++;variants+=g.variantCount;
   assert.equal(g.variantCount,3**g.assignedBranchSlots.length);
   const sets=g.variants.map(v=>v.interpretation.strength.dayRootContacts.map(x=>x.id));
   const union=[...new Set(sets.flat())].sort(),intersection=union.filter(x=>sets.every(s=>s.includes(x)));
   assert.deepEqual(g.sensitivity.dayRootContacts.possible,union);assert.deepEqual(g.sensitivity.dayRootContacts.common,intersection);
   assert.ok(g.sensitivity.balanceAvailability.every(b=>b.membership.assumptionSensitive.length===0));
   for(const v of g.variants){assert.equal(v.confirmed,false);assert.equal(v.interpretation.strength.direction,null);assert.equal(v.interpretation.usefulElement.selectedElement,null);assert.equal(v.reviewObligations.allResolved,false);}
  }
  assert.equal(JSON.stringify(saju),before);assert.equal(r.variantCount,r.groups.reduce((n,g)=>n+g.variantCount,0));
 }
 assert.equal(unique.size,29);assert.equal(allocations,110);assert.ok(variants>allocations);
});
