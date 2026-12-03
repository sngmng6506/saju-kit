import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {auditStrengthDirections} from './strength-direction-diagnostics-v1.mjs';
import {reviewFormationScope} from './formation-scope-v1.mjs';

// Diagnostic challenges to model authority, not alternate classifications.
// Test fixed zero-margin boundary and exact shared-slot identity without
// tuning thresholds or counting a root more than once.
export function reviewChallenges(row,scope){
 if(scope.status!=='diagnostic'||scope.decisionAuthority!==false||row.actualForce!==null)throw Error('invalid diagnostic scope');
 const localOnly=row.direction==='strong'&&row.grounds.includes('local-resource-and-robust-support')&&
  !row.grounds.includes('central-root-capacity')&&!row.grounds.includes('bounded-route-support');
 const nonpositiveBurden=Object.entries(row.conditionalMargin).filter(([,v])=>v.min<=0).map(([k])=>k);
 const peripheralSlots=scope.actors.filter(a=>a.layer==='hidden'&&a.hiddenRole==='principal'&&
  ['year','hour'].includes(a.position)&&scope.day.uncontestedRootIds.includes(a.id)).map(a=>a.id);
 const shared=peripheralSlots.map(rootId=>({rootId,peerIds:scope.actors.filter(a=>a.layer==='visible'&&a.role==='peer'&&a.uncontestedRootIds.includes(rootId)).map(a=>a.id)})).filter(x=>x.peerIds.length);
 const weakEligible=row.direction==='weak'&&row.grounds.includes('low-root-capacity-and-dominant-pressure');
 return {route:{eligible:localOnly,challenge:localOnly&&nonpositiveBurden.length>0,nonpositiveBurden},
  peer:{eligible:weakEligible,challenge:weakEligible&&shared.length>0,shared},
  actualDirection:null,decisionAuthority:false};
}
const metrics=rows=>({n:rows.length,agree:rows.filter(r=>r.simulated===r.reference).length,disagree:rows.filter(r=>r.simulated!==null&&r.simulated!==r.reference).length,abstain:rows.filter(r=>r.simulated===null).length});
export async function auditModelDependence(){
 const baseline=await auditStrengthDirections();
 const rows=baseline.rows.map(r=>{
  const f=reviewFormationScope({saju:chartFromReference(r.pillars),birthBasis:'verified-chart'});
  const before=JSON.stringify({r,f}),challenges=reviewChallenges(r,f);
  assert.equal(JSON.stringify({r,f}),before);
  return {id:r.id,group:r.group,reference:r.reference,direction:r.direction,grounds:r.grounds,
   ...challenges,conditionalMargin:r.conditionalMargin};
 });
 const variants={fixed:()=>false,route:r=>r.route.challenge,peer:r=>r.peer.challenge,both:r=>r.route.challenge||r.peer.challenge};
 const results=Object.fromEntries(Object.entries(variants).map(([k,flag])=>{
  const sim=rows.map(r=>({...r,simulated:flag(r)?null:r.direction}));
  assert.ok(sim.every(r=>r.simulated===null||r.simulated===r.direction));
  const changed=sim.filter(r=>r.direction!==r.simulated);
  return [k,{all:metrics(sim),primary:metrics(sim.filter(r=>r.group==='primary')),secondary:metrics(sim.filter(r=>r.group==='secondary')),
   matchingLost:changed.filter(r=>r.direction===r.reference).map(r=>r.id),
   mismatchesWithheld:changed.filter(r=>r.direction!==r.reference).map(r=>r.id),
   changed:changed.map(r=>({id:r.id,reference:r.reference,direction:r.direction,route:r.route,peer:r.peer}))}];
 }));
 assert.deepEqual(results.fixed.all,{n:100,agree:48,disagree:2,abstain:50});
 return {version:'strength-model-dependence-v1',scope:'exposed-counterfactual-abstention-only',decisionAuthority:false,
  eligible:{route:rows.filter(r=>r.route.eligible).length,peer:rows.filter(r=>r.peer.eligible).length},results,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await auditModelDependence(),null,2));
