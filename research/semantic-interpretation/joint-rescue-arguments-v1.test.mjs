import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {projectRescueArguments as run} from './joint-rescue-arguments-v1.mjs';
import {projectRescueObligations} from './joint-rescue-obligations-v1.mjs';
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
const key=JSON.stringify;
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
function audit(charts){
 const t={charts:0,samples:0,routes:0,directOfficer:0,requirements:0,coverage:{},structural:{}};
 for(const saju of charts){
  const r=owner(saju),m=r.efficacyReview.mechanismReview,before=key(r);t.charts++;
  for(const c of m.candidates)for(const mode of ['observed','supportedOnly'])for(const p of c.joint.search?.[mode]?.allocationReview.samples??[]){
   const review=r.reviews.find(q=>q.candidateId===c.candidateId),o=run(review,p,m.roleCapacity,m.argumentReview),baseline=projectRescueObligations(review,p,m.roleCapacity);t.samples++;
   assert.deepEqual(o.routes,baseline.routes);t.routes+=o.routes.length;t.directOfficer+=o.routes.filter(x=>x.ruleId==='officer-resource-rescue').length;
   assert.equal(o.requirements.length,baseline.requirements.length);assert.equal(o.selectionAuthority,false);assert.equal(o.resolutionConfirmed,null);
   for(const q of o.requirements){t.requirements++;t.coverage[q.coverage]=(t.coverage[q.coverage]??0)+1;assert.equal(q.state,'unresolved');assert.equal(q.actualEffect,null);
    if(q.identity[0]!=='effective-intervention'){assert.equal(q.structuralArgument,null);assert.equal(q.effectArgument,null);continue;}
    const [kind,from,to]=q.identity[1],a=m.argumentReview.actions.find(a=>a.kind===kind&&a.from===from&&a.to===to);
    if(!a){assert.equal(q.coverage,'outside-visible-argument-scope');continue;}
    assert.equal(q.coverage,'exact-control-argument');assert.deepEqual(q.structuralArgument,m.argumentReview.judgments.find(j=>j.id===a.structuralPropositionId));assert.deepEqual(q.effectArgument,m.argumentReview.judgments.find(j=>j.id===a.effectPropositionId));assert.equal(q.effectArgument.state,'unresolved');
    t.structural[q.structuralArgument.state]=(t.structural[q.structuralArgument.state]??0)+1;
   }
  }assert.equal(key(r),before);
 }console.log(key(t));return t;
}
for(const birth of [{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}])test('native exact proof replay '+key(birth),()=>audit([getSaju(birth),...Array.from({length:12},(_,i)=>getSaju({...birth,hh:i*2,mm:0}))]));
test('existing direct officer rescue control fixture',()=>{const t=audit([chart(['정묘','신유','갑자','계유']),chart(['정묘','신유','갑자',null])]);assert.ok(t.directOfficer>0);});
test('reject forged structural judgment and cross-action effect reference',()=>{
 const r=owner(getSaju({y:1991,m:7,d:12,hh:8,mm:0})),m=r.efficacyReview.mechanismReview,c=m.candidates.find(c=>c.joint.threats.length>=2&&c.joint.search?.observed?.allocationReview.samples.length),p=c.joint.search.observed.allocationReview.samples[0],review=r.reviews.find(q=>q.candidateId===c.candidateId);
 const args=[review,p,m.roleCapacity],a=structuredClone(m.argumentReview),o=run(...args,a),q=o.requirements.find(q=>q.structuralArgument);assert.ok(q);
 a.judgments.find(j=>j.id===q.structuralArgument.id).state='supported';assert.throws(()=>run(...args,a),/Invalid rescue argument evidence/);
 const b=structuredClone(m.argumentReview),x=b.actions.find(x=>x.structuralPropositionId===q.structuralArgument.id);x.effectPropositionId=b.actions.find(y=>y.effectPropositionId!==x.effectPropositionId)?.effectPropositionId??'foreign';assert.throws(()=>run(...args,b),/Invalid rescue argument evidence/);
});
