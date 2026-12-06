import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {analyzeHourSensitivityResearch as run} from './hour-sensitivity-v1.mjs';

const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
const fields=['foodStatus','mediationStatus','weakDayMediationStatus','interferenceStatus','simultaneousStatus','preferenceHypothesis'];
const key=x=>JSON.stringify(x);
function replay(pillars){
 const r=analyzePatternOutcomeV10({saju:{pillars},birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const m=r.efficacyReview.mechanismReview;
 const actor=id=>{const p=pillars[id.split(':')[1]];return [id,p.stem,p.branch];};
 return {
  actions:new Map(m.groundedSupply.actions.map(a=>[key([actor(a.from),actor(a.to),a.kind]),{
   sourceBasis:a.sourceBasis,targetAccess:a.targetAccess,contextBlockers:[...a.contextBlockers].sort(),
   relativeProfile:a.relativeProfile,generationScreen:a.generationScreen}])),
  killingComparisons:new Map(m.candidates.flatMap(c=>{
   const s=c.rolePriority.killingStrategies;
   return s.comparisons.map(x=>{
    const f=s.food.find(f=>f.route.ruleId===x.foodRoute.ruleId&&f.route.witnessId===x.foodRoute.witnessId);
    const p=s.mediation.find(p=>p.id===x.mediationContextId);
    return [key([c.candidateId,actor(f.foodId),actor(p.resourceId),actor(x.killingId),actor(x.dayId)]),
     {...Object.fromEntries(fields.map(k=>[k,x[k]])),crossContactStatus:x.crossContact?.status??null}];
   });
  }))};
}
for(const birth of dates)test(`fixed three pillars: ${birth.y}-${birth.m}-${birth.d}`,()=>{
 const saju=getSaju(birth),before=key(saju);
 const o=run({saju,birthBasis:'verified-chart'});
 assert.equal(key(saju),before);assert.equal(o.completionCount,12);assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);
 assert.equal(new Set(o.completionBranches).size,12);
 const partial=replay(saju.pillars);
 const complete=Array.from({length:12},(_,i)=>{
  const p=getSaju({...birth,hh:i*2,mm:0}).pillars;
  for(const k of ['year','month','day'])assert.deepEqual(p[k],saju.pillars[k]);
  assert.equal(o.completionBranches[i],p.hour.branch);
  return replay(p);
 });
 const stats={};
 for(const collection of ['actions','killingComparisons']){
  const rows=o[collection],expected=new Set([...partial[collection].keys(),...complete.flatMap(x=>[...x[collection].keys()])]);
  assert.equal(rows.length,expected.size);assert.deepEqual(new Set(rows.map(r=>key(r.identity))),expected);
  for(const row of rows){
   const id=key(row.identity),observed=complete.map((x,i)=>x[collection].has(id)?i:null).filter(i=>i!==null);
   assert.equal(row.partialObserved,partial[collection].has(id));assert.deepEqual(row.partialContext,partial[collection].get(id)??null);
   assert.equal(row.observedCount,observed.length);assert.deepEqual(row.missingBranchIndices,Array.from({length:12},(_,i)=>i).filter(i=>!observed.includes(i)));
   assert.deepEqual(row.variants.flatMap(v=>v.branchIndices).sort((a,b)=>a-b),observed);
   assert.equal(new Set(row.variants.map(v=>key(v.context))).size,row.variants.length);
   for(const v of row.variants)for(const i of v.branchIndices)assert.deepEqual(v.context,complete[i][collection].get(id));
   assert.equal(row.presence,observed.length===12?'all-completions':observed.length===0?'partial-only':'some-completions');
   assert.equal(row.contextInvariant,observed.length===12?row.variants.length===1:null);
   assert.equal(row.effective,null);assert.equal(row.selectionAuthority,false);
   const participants=collection==='actions'?row.identity.slice(0,2):row.identity.slice(1);
   if(participants.some(a=>a[0].split(':')[1]==='hour'))assert.equal(row.observedCount,1);
  }
  stats[collection]={rows:rows.length,common:rows.filter(r=>r.presence==='all-completions').length,
   commonVariable:rows.filter(r=>r.contextInvariant===false).length,partialOnly:rows.filter(r=>r.presence==='partial-only').length};
 }
 console.log(JSON.stringify(stats));
});
test('reject incomplete authority, known hour and malformed input',()=>{
 const saju=getSaju(dates[0]);
 assert.throws(()=>run({saju,birthBasis:'provisional-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({saju:getSaju({...dates[0],hh:12,mm:0}),birthBasis:'verified-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({birthBasis:'verified-chart'}));
});
