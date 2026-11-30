import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationInterpretation} from '../scripts/lib/transformation-interpretation.mjs';
import {analyzeNatalContext} from '../src/core/natal-context.js';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const charts=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=(p,o)=>reviewTransformationInterpretation(chartFromText(p),o);
const find=(r,ids)=>r.scenarios.find(s=>s.assumedCandidateIds.length===ids.length&&ids.every(id=>s.assumedCandidateIds.includes(id)));
test('literal baseline matches original month principal and ten gods; empty scenario has no delta',()=>{
 const p=['갑자','기축','갑진','병오'],r=run(p),n=analyzeNatalContext({saju:chartFromText(p)}),q=find(r,[]);
 assert.equal(r.baseline.pattern.month.literalPrincipal.tenGod,n.month.principalTenGod);
 assert.deepEqual(q.interpretation,r.baseline);
 assert.equal(q.changes.changedRoles.length,0);assert.equal(q.changes.roleOccurrences.lost.length,0);
 assert.equal(q.changes.mediationPresence.added.length,0);
 assert.equal(q.interpretation.strength.direction,null);
});
test('allocated stem has category but no fabricated ten god',()=>{
 const r=run(['갑자','기축','갑진','병오']),q=find(r,['stem.combine:year-month']);
 assert.ok(q);const y=q.interpretation.pattern.visibleRoles.find(x=>x.id==='stem:year');
 assert.equal(y.category,'wealth');assert.equal(y.tenGod,null);assert.equal(y.identityResolved,false);
 assert.ok(q.changes.changedRoles.some(x=>x.id==='stem:year'));
 assert.equal(q.interpretation.strength.direction,null);
});
test('allocated month has no literal principal or ordinary pattern reference',()=>{
 const r=run(['갑자','기축','갑진','병오']),q=find(r,['branch.sixHarmony:year-month']),m=q.interpretation.pattern.month;
 assert.equal(m.literalPrincipal,null);assert.equal(m.ordinaryPatternReferenceUsable,false);
 assert.equal(m.familyHypothesis,null);assert.equal(m.monthCommand,null);
 assert.equal(q.changes.literalMonthPrincipalLost,true);
 assert.ok(q.interpretation.pattern.anonymousRoles.every(x=>x.tenGod===null&&x.role===null));
});
test('allocated day blocks all ten gods and exposes conditional balance membership change',()=>{
 const r=run(['갑자','병인','갑진','기사']),q=find(r,['stem.combine:day-hour']);assert.ok(q);
 const i=q.interpretation;
 assert.equal(i.reference.dayElement,'earth');assert.equal(i.reference.ordinaryDayReferenceUsable,false);
 assert.ok([...i.pattern.visibleRoles,...i.pattern.hiddenRoles].every(x=>x.tenGod===null));
 assert.ok(q.changes.balanceMembership.some(x=>x.added.length&&x.lost.length));
 assert.equal(i.usefulElement.selectedElement,null);
});
test('29 exposed charts and 110 scenarios preserve roles and never confer selection authority',()=>{
 const unique=new Map(charts.map(c=>[c.pillars.join(),c.pillars]));let n=0;
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationInterpretation(saju);
  assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);
  for(const q of r.scenarios){n++;const i=q.interpretation;assert.equal(q.confirmed,false);
   assert.equal(i.strength.direction,null);assert.equal(i.pattern.selectedPattern,null);assert.equal(i.usefulElement.selectedElement,null);
   assert.deepEqual(i.usefulElement.balance.map(x=>x.candidates.length),[3,2]);
   assert.equal(i.pattern.visibleRoles.length,3);
   assert.equal(i.usefulElement.mediation.length,5);
   assert.equal(q.reviewObligations.allResolved,false);
  }
  assert.equal(JSON.stringify(saju),before);
 }
 assert.equal(unique.size,29);assert.equal(n,110);
});
test('partial and search budget are not collapsed into a resolved comparison',()=>{
 const r=run(['갑자','기축','갑진',null]);assert.equal(r.status,'partial');assert.equal(r.baseline.pattern.visibleRoles.length,2);
 const q=run(['갑자','기축','갑진','병오'],{maxScenarios:1});
 assert.equal(q.status,'budget-exceeded');assert.equal(q.scenarios,null);assert.equal(q.scenarioCount,null);
});
