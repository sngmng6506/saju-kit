import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewJointTransformation} from '../scripts/lib/joint-transformation.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const charts=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=(p,opts)=>reviewJointTransformation(chartFromText(p),opts);
const edge=(r,a,b)=>r.edges.find(e=>[e.left,e.right].includes(a)&&[e.left,e.right].includes(b));
const ids=s=>s.assumedCandidateIds;
const verify=r=>{
 assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);assert.equal(r.effectiveView,null);
 assert.equal(r.allocation.complete,true);
 assert.ok(r.allocation.scenarios.some(s=>ids(s).length===0));
 assert.equal(new Set(r.allocation.scenarios.map(s=>s.id)).size,r.allocation.count);
 for(const s of r.allocation.scenarios){
  assert.equal(s.confirmed,false);assert.equal(new Set(s.assignments.map(a=>a.slot)).size,s.assignments.length);
  for(const e of r.edges.filter(e=>e.allocationExclusive))assert.ok(!(ids(s).includes(e.left)&&ids(s).includes(e.right)));
  for(const a of s.assignments){const n=r.nodes.find(n=>n.id===a.candidateId);assert.ok(n.allocationEligible&&n.slots.includes(a.slot)&&a.target===n.target);}
  assert.ok(s.assignments.length===r.nodes.filter(n=>ids(s).includes(n.id)).reduce((a,n)=>a+n.slots.length,0));
 }
};
test('same target sharing is allocation-exclusive, not doctrinally exclusive',()=>{
 const r=run(['경오','을유','갑자','을해']);
 const e=edge(r,'stem.combine:year-month','stem.combine:year-hour');
 assert.ok(e);assert.deepEqual(e.sharedSlots,['stem:year']);assert.equal(e.targetRelation,'same');
 assert.equal(e.allocationExclusive,true);assert.equal(e.doctrinalExclusionConfirmed,null);assert.equal(e.priority,null);
 verify(r);
});
test('different targets share exact branch slots without imposed group precedence',()=>{
 const r=run(['갑신','임자','갑진','기사']);
 // Shen-Zi-Chen water group and Si-Shen water harmony share Shen (same target).
 const a='branch.threeHarmony:year-month-day',b='branch.sixHarmony:year-hour';
 const e=edge(r,a,b);assert.ok(e);assert.equal(e.targetRelation,'same');assert.equal(e.allocationExclusive,true);
 const q=run(['갑인','을해','정묘','정미']);
 const x=edge(q,'branch.sixHarmony:year-month','branch.threeHarmony:month-day-hour');
 assert.ok(x);assert.equal(x.targetRelation,'same');
 // Zi-Chou earth vs Hai-Zi-Chou water.
 const z=run(['을해','갑자','을축','갑인']),d=edge(z,'branch.sixHarmony:month-day','branch.seasonalHarmony:year-month-day');
 assert.ok(d);assert.equal(d.targetRelation,'different');assert.equal(d.allocationExclusive,true);assert.equal(d.priority,null);
 for(const id of [d.left,d.right])assert.ok(z.allocation.scenarios.some(s=>ids(s).length===1&&ids(s)[0]===id));
 verify(r);verify(q);verify(z);
});
test('canonical occurrence alternatives do not become additive effects',()=>{
 const r=run(['을해','을묘','을미','을묘']),rows=r.nodes.filter(n=>n.canonicalGroupId==='three-harmony:해묘미');
 assert.equal(rows.length,2);const e=edge(r,...rows.map(x=>x.id));assert.ok(e.kinds.includes('canonical-alternative'));
 assert.equal(e.allocationExclusive,true);verify(r);
});
test('stem and branch slots are distinct and cross-layer dependencies remain unresolved',()=>{
 const r=run(['갑자','기축','갑진','병오']);
 const a='stem.combine:year-month',b='branch.sixHarmony:year-month',e=edge(r,a,b);
 assert.ok(e);assert.deepEqual(e.sharedSlots,[]);assert.equal(e.allocationExclusive,false);assert.ok(e.dependencies.length);
 const s=r.allocation.scenarios.find(s=>ids(s).includes(a)&&ids(s).includes(b));
 assert.ok(s);assert.ok(s.activeDependencyEdgeIds.includes(e.id));assert.ok(s.assignments.some(x=>x.slot==='stem:year'));assert.ok(s.assignments.some(x=>x.slot==='branch:year'));verify(r);
});
test('unknown targets and incomplete groups stay in graph but outside full-slot allocation',()=>{
 const r=run(['갑오','을미','갑인',null]);
 assert.equal(r.status,'partial');
 assert.ok(r.nodes.some(n=>n.allocationExclusion==='unspecified-target'));
 assert.ok(r.nodes.some(n=>n.allocationExclusion==='incomplete-group'));
 assert.ok(r.allocation.excluded.length>=2);assert.equal(r.allocation.wholeChartResolved,false);
 verify(r);
});
test('bounded enumeration returns no misleading prefix and includes empty baseline',()=>{
 const p=['경오','을유','갑자','을해'],r=run(p,{maxScenarios:1});
 assert.equal(r.allocation.status,'budget-exceeded');assert.equal(r.allocation.scenarios,null);assert.equal(r.allocation.count,null);assert.equal(r.allocation.complete,false);
 const q=run(['갑자','병인','무오',null],{maxScenarios:1});
 // Only incomplete groups observed in this chart.
 assert.equal(q.allocation.count,1);assert.deepEqual(q.allocation.scenarios[0].assumedCandidateIds,[]);
 assert.throws(()=>run(p,{maxScenarios:0}),RangeError);
});
test('all exposed charts preserve local evidence and enumerate exact eligible subsets',()=>{
 const unique=new Map(charts.map(c=>[c.pillars.join(),c.pillars]));
 assert.equal(unique.size,29);
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewJointTransformation(saju);
  assert.equal(JSON.stringify(saju),before);verify(r);
  const eligible=r.nodes.filter(n=>n.allocationEligible),expected=[];
  // Independent exhaustive subset oracle on small exposed charts.
  for(let mask=0;mask<2**eligible.length;mask++){
   const chosen=eligible.filter((_,i)=>Math.floor(mask/2**i)%2===1).map(n=>n.id);
   if(!r.edges.some(e=>e.allocationExclusive&&chosen.includes(e.left)&&chosen.includes(e.right)))expected.push(JSON.stringify(chosen));
  }
  assert.deepEqual(r.allocation.scenarios.map(s=>s.id).sort(),expected.sort());
  const local=[...r.localReviews.stem.candidates,...r.localReviews.six.candidates,...r.localReviews.group.candidates];
  assert.deepEqual(r.nodes.map(n=>n.id).sort(),local.map(x=>x.id).sort());
  assert.equal(r.components.flatMap(c=>c.candidateIds).length,r.nodes.length);
  assert.deepEqual(reviewJointTransformation(saju),r);
 }
});

test('disjoint allocations may depend on original context without being forbidden',()=>{
 // Two disjoint stem pairs, wood and earth; the original Ji can be a
 // controller/support contact of another pair. Month branch remains an
 // explicit dependency even when no matching root is observed.
 const r=run(['갑자','기축','정묘','임인']);
 const e=edge(r,'stem.combine:year-month','branch.sixHarmony:year-month');
 assert.ok(e.dependencies.some(d=>d.kind==='month-context'&&d.slots.includes('branch:month')));
 const s=r.allocation.scenarios.find(x=>ids(x).includes('stem.combine:year-month')&&ids(x).includes('stem.combine:day-hour'));
 assert.ok(s);verify(r);
});
