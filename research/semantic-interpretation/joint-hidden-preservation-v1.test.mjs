import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {projectHiddenPreservation as run} from './joint-hidden-preservation-v1.mjs';
import {projectJointPreservation} from './joint-preservation-v1.mjs';
const key=JSON.stringify;
const owner=saju=>analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
function audit(charts){
 const t={charts:0,samples:0,hiddenRequirements:0,hiddenParticipantRows:0,sharedNode:0,ownSlotNotGrounded:0,projected:0,disrupted:0,nodeThreat:0,nodeIntervention:0,extraNodePressure:0};
 for(const saju of charts){const r=owner(saju),m=r.efficacyReview.mechanismReview,before=key(r);t.charts++;
  for(const c of m.candidates)for(const mode of ['observed','supportedOnly'])for(const p of c.joint.search?.[mode]?.allocationReview.samples??[]){
   const review=r.reviews.find(q=>q.candidateId===c.candidateId),o=run(review,p,m),b=projectJointPreservation(review,p,m);t.samples++;
   assert.equal(o.selectionAuthority,false);assert.equal(o.resolutionConfirmed,null);assert.deepEqual(o.requirements.map(({hiddenContext,...rest})=>rest),b.requirements);
   for(const q of o.requirements){assert.equal(q.actualEffect,null);const x=q.hiddenContext;if(!x)continue;t.hiddenRequirements++;assert.equal(x.preservationConfirmed,null);
    for(const a of x.participants){const n=m.groundedSupply.nodes.find(n=>n.occurrenceIds.includes(a.id));assert.deepEqual(a.nodeOccurrenceIds,n.occurrenceIds);if(a.layer!=='hidden')continue;t.hiddenParticipantRows++;assert.deepEqual(a.slot,m.hiddenAccessContext.slots.find(s=>s.id===a.id));assert.deepEqual(a.rootSlot,m.rootContext.slots.find(s=>s.id===a.id));t.sharedNode+=Number(a.nodeShared);t.ownSlotNotGrounded+=Number(!a.ownSlotGroundsNode);t.projected+=Number(a.slot.projections.length>0);t.disrupted+=Number(a.slot.clashIds.length>0||a.slot.competingTargetFormationIds.length>0);}
    for(const [field,k] of [['intervention','nodeIntervention'],['threat','nodeThreat']]){const z=x[field];assert.deepEqual(z.literal,m.groundedSupply.actions.find(a=>a.edgeId===z.literal.edgeId));const from=x.participants.find(a=>a.id===z.literal.from),to=x.participants.find(a=>a.id===z.literal.to),expected=m.pressureDependencyReview.pressures.find(p=>p.id===key([from.nodeId,to.nodeId]))??null;assert.deepEqual(z.graphPressure,expected);t[k]+=Number(expected!==null);assert.equal(z.occurrenceEffectConfirmed,null);}
    t.extraNodePressure+=Number(x.incoming.some(p=>!p.boundNodePressure));
   }
  }assert.equal(key(r),before);
 }console.log(key(t));return t;
}
for(const birth of [{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}])test('hidden provenance '+key(birth),()=>audit([getSaju(birth),...Array.from({length:12},(_,i)=>getSaju({...birth,hh:i*2,mm:0}))]));
test('direct officer fixture',()=>audit([chart(['정묘','신유','갑자','계유']),chart(['정묘','신유','갑자',null])]));
test('reject swapped hidden node membership',()=>{const r=owner(getSaju({y:1996,m:2,d:11,hh:6,mm:0})),m=r.efficacyReview.mechanismReview,c=m.candidates.find(c=>c.joint.threats.length>=2&&c.joint.search?.observed?.allocationReview.samples.length),p=c.joint.search.observed.allocationReview.samples[0],review=r.reviews.find(q=>q.candidateId===c.candidateId);const o=run(review,p,m);assert.ok(o.requirements.some(q=>q.hiddenContext));const bad=structuredClone(m),n=bad.groundedSupply.nodes.find(n=>n.occurrenceIds.includes('hidden:hour:을'));n.occurrenceIds=n.occurrenceIds.filter(id=>id!=='hidden:hour:을');assert.throws(()=>run(review,p,bad),/Invalid hidden preservation evidence/);});
