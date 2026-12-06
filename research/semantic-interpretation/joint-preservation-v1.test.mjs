import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {projectJointPreservation as run} from './joint-preservation-v1.mjs';
const key=JSON.stringify;
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
function audit(charts){
 const totals={charts:0,samples:0,targets:0,anchors:0,excluded:0,extraPressure:0,contact:0,root:0,screened:0};
 for(const saju of charts){const r=owner(saju),m=r.efficacyReview.mechanismReview,before=key(r);totals.charts++;
  for(const c of m.candidates)for(const mode of ['observed','supportedOnly'])for(const p of c.joint.search?.[mode]?.allocationReview.samples??[]){
   const review=r.reviews.find(q=>q.candidateId===c.candidateId),o=run(review,p,m);totals.samples++;assert.equal(o.resolutionConfirmed,null);assert.equal(o.selectionAuthority,false);
   for(const q of o.requirements){assert.equal(q.state,'unresolved');assert.equal(q.actualEffect,null);if(q.identity[0]==='effective-intervention')continue;
    const x=q.preservationContext,s=m.groundedSupply.occurrences.find(a=>a.id===x.targetId);assert.deepEqual(x.directRoot,s.directRoot);assert.equal(x.targetPreserved,null);assert.equal(x.anchorPreserved,null);
    if(q.coverage==='outside-visible-preservation-scope'){totals.excluded++;continue;}
    if(q.coverage==='target-context-only-anchor-unresolved')totals.anchors++;else totals.targets++;
    const path=m.interpositionPolicyReview.paths.find(a=>a.pathId===x.protection.pathId);assert.deepEqual(x.protection,path);assert.equal(path.targetId,x.targetId);assert.deepEqual(x.contacts,p.contacts.filter(a=>a.affectedIds.includes(x.targetId)));
    const ctx=m.interpositionReview.roleNeutral.pressureContexts.find(a=>a.targetId===x.targetId);assert.equal(x.incoming.length,ctx.controllers.length);assert.equal(x.incoming.filter(a=>a.boundThreat).length,1);
    for(const a of x.incoming){const v=m.pressureDependencyReview.pressures.find(v=>v.id===a.pressureId);assert.deepEqual(a.candidatePathIds,v.candidatePathIds);assert.equal(a.residualConfirmed,null);}
    if(q.coverage==='exact-protection-context'){totals.extraPressure+=Number(x.incoming.some(a=>!a.boundThreat));totals.contact+=Number(x.contacts.length>0);totals.root+=Number(x.directRoot.state===true);totals.screened+=Number(path.structuralScreen==='grounded-structure-screen-met');}
   }
  }assert.equal(key(r),before);
 }console.log(key(totals));return totals;
}
for(const birth of [{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}])test('native protection '+key(birth),()=>audit([getSaju(birth),...Array.from({length:12},(_,i)=>getSaju({...birth,hh:i*2,mm:0}))]));
test('direct officer fixture',()=>assert.ok(audit([chart(['정묘','신유','갑자','계유']),chart(['정묘','신유','갑자',null])]).targets>0));
test('missing exact path rejected',()=>{const r=owner(getSaju({y:1991,m:7,d:12,hh:8,mm:0})),m=r.efficacyReview.mechanismReview,c=m.candidates.find(c=>c.joint.threats.length>=2&&c.joint.search?.observed?.allocationReview.samples.length),p=c.joint.search.observed.allocationReview.samples[0],review=r.reviews.find(q=>q.candidateId===c.candidateId);const o=run(review,p,m),q=o.requirements.find(q=>q.coverage==='exact-protection-context');assert.ok(q);const bad={...m,interpositionPolicyReview:{...m.interpositionPolicyReview,paths:m.interpositionPolicyReview.paths.filter(x=>x.pathId!==q.preservationContext.protection.pathId)}};assert.throws(()=>run(review,p,bad),/Invalid preservation evidence/);});
