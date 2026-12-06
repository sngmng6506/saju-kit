import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10,analyzeUsefulElementSynthesis} from '../../src/index.js';
import {analyzeHourInterpretationResearch as run} from './hour-interpretation-v1.mjs';
const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
const key=JSON.stringify;
function replay(saju){
 const args={saju,birthBasis:'verified-chart'};
 const p=analyzePatternOutcomeV10({...args,policy:'pattern-outcome-decision-v10'}).decisionReview.conditionalInterpretation;
 const s=analyzeUsefulElementSynthesis({...args,policy:'useful-element-synthesis-v1'}).selectionReview.conditionalInterpretation;
 const records=[];
 for(const c of p.candidates){
  records.push([['pattern-candidate',c.candidateId,c.family],c.status]);
  for(const [name,rs] of Object.entries({formation:c.formationRoutes,breakage:c.breakageRoutes,regulation:c.regulationRoutes,exception:c.exceptionRoutes}))for(const w of rs)records.push([[name,c.candidateId,c.family,w.ruleId],w.hypothesis]);
  for(const t of c.rescueRoutes){
   records.push([['threat',c.candidateId,c.family,t.threat.ruleId],[t.threatHypothesis,t.coverage,t.reviewState]]);
   for(const w of t.alternatives)records.push([['rescue',c.candidateId,c.family,t.threat.ruleId,w.ruleId],w.hypothesis]);
  }
 }
 for(const q of s.scenarios)for(const e of q.elements)for(const c of e.contexts)records.push([['element-context',q.candidateId,q.family,q.assumedDirection,e.element,c.method,c.role],true]);
 for(const b of s.methods.balance.branches)for(const e of b.candidateElements)records.push([['balance-candidate',b.assumedDirection,e],true]);
 for(const g of s.methods.climate.baselineGroups)records.push([['climate-baseline',[...new Set(g.stems)].sort()],true]);
 for(const g of s.methods.climate.alternatives)records.push([['climate-alternative',g.when,[...new Set(g.stems)].sort()],g.conditionResolved]);
 const rows=Object.groupBy(records,r=>key(r[0]));
 return {rows,meta:{patternStatus:p.status,synthesisStatus:s.status,familyHypothesis:p.familyHypothesis?.family??null,balanceStatus:s.methods.balance.status,climateStatus:s.methods.climate.status}};
}
for(const birth of dates)test('public owner parity '+key(birth),()=>{
 const saju=getSaju(birth),before=key(saju),o=run({saju,birthBasis:'verified-chart'}),p=replay(saju);
 assert.equal(key(saju),before);assert.equal(o.selectionAuthority,false);assert.equal(o.selectedPattern,null);assert.equal(o.usefulElement,null);assert.equal(o.effective,null);
 assert.deepEqual(o.partial,p.meta);
 const hours=Array.from({length:12},(_,i)=>{const s=getSaju({...birth,hh:i*2,mm:0});for(const k of ['year','month','day'])assert.deepEqual(s.pillars[k],saju.pillars[k]);assert.equal(o.completionBranches[i],s.pillars.hour.branch);return replay(s);});
 assert.deepEqual(o.completions,hours.map(h=>h.meta));
 const ids=new Set([p,...hours].flatMap(h=>Object.keys(h.rows)));
 assert.equal(o.rows.length,ids.size);assert.deepEqual(new Set(o.rows.map(r=>key(r.identity))),ids);
 const values=(h,id)=>h.rows[id]?.map(r=>key(r[1])).sort().map(x=>JSON.parse(x))??null;
 for(const r of o.rows){
  const id=key(r.identity),observed=hours.flatMap((h,i)=>h.rows[id]?[i]:[]);
  assert.deepEqual(r.partialValues,values(p,id));assert.equal(r.observedCount,observed.length);
  assert.deepEqual(r.variants.flatMap(v=>v.branchIndices).sort((a,b)=>a-b),observed);
  assert.equal(new Set(r.variants.map(v=>key(v.values))).size,r.variants.length);
  for(const v of r.variants)for(const i of v.branchIndices)assert.deepEqual(v.values,values(hours[i],id));
  assert.equal(r.presence,observed.length===12?'all-completions':observed.length===0?'partial-only':'some-completions');
  assert.equal(r.typeStateInvariant,observed.length===12?r.variants.length===1:null);
 }
 const counts={};for(const r of o.rows){const x=counts[r.identity[0]]??=[0,0,0,0];x[0]++;x[1]+=r.observedCount===12;x[2]+=r.typeStateInvariant===true;x[3]+=r.observedCount===0;}
 console.log(key({counts,family:o.completions.map(c=>c.familyHypothesis)}));
});
test('requires verified fixed three pillars, not a guessed birth time',()=>{
 const birth=dates[0],saju=getSaju(birth);
 assert.throws(()=>run({saju,birthBasis:'provisional-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({saju:getSaju({...birth,hh:12,mm:0}),birthBasis:'verified-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({birthBasis:'verified-chart'}));
});
