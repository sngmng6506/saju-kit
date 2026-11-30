import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeConflictTopology} from '../scripts/lib/formation-conflict-topology.mjs';
const node=(id,position,element,role='principal')=>({id,position,element,role,layer:'branch'});
const a=node('a','day','metal'),b=node('b','hour','metal','middle'),t=node('t','month','wood');
const route={id:'damage',purposes:['target-damage'],actors:[a],recipient:t,features:{allActorsAnchored:true,allEdgesLocal:true,participantDependency:false}};
const baseline={candidateId:'pair',target:'wood',completeHour:true,formationState:'conflicting',monthSupports:true,dayRoots:[{position:'day',role:'middle',stem:'임'}],daySeatStage:'장생',pressureNodes:[a,b],targetNodes:[t],routes:[route],disruptions:[{id:'punishment',type:'branch.punishmentCandidate',positions:['day','hour']}]};
const run=(changes={})=>analyzeConflictTopology({...baseline,...changes});
test('linked controlling branch occurrences and day-seat retention match a research prototype only',()=>{
 const r=run();assert.equal(r.oppositionPrototype.status,'matched');assert.equal(r.oppositionPrototype.hypotheticalConclusion,'not-formed');assert.equal(r.oppositionPrototype.validatedSufficiency,false);
 assert.deepEqual(r.targetRootCoverage[0].screenedDamageRouteIds,['damage']);assert.equal(r.targetRootCoverage[0].damageConfirmed,null);assert.equal(r.selectionAuthority,false);
});
test('each conjunct is necessary for this prototype, not for classical nonformation',()=>{
 for(const changes of [{monthSupports:false},{dayRoots:[]},{pressureNodes:[a]},{pressureNodes:[a,{...b,role:'residual'}]},{disruptions:[]},{disruptions:[{id:'other',type:'branch.clash',positions:['day','hour']}]},{routes:[]}]){
  assert.equal(run(changes).oppositionPrototype.status,'unmatched');
 }
 assert.equal(run({completeHour:false}).oppositionPrototype.status,'partial');
});
test('a damaged projection does not imply direct damage to all of its roots',()=>{
 const v={id:'projection',position:'year',layer:'stem',element:'wood',rootPositions:['month']},r=run({targetNodes:[t,v],routes:[{...route,recipient:v}]});
 assert.deepEqual(r.targetRootCoverage[0].screenedDamageRouteIds,[]);assert.deepEqual(r.targetRootCoverage[0].projectionDamageRouteIds,['damage']);assert.deepEqual(r.unexposedByScreenedDirectContact,['t']);
});
test('two pressure occurrences on the same physical branch cannot make a cluster',()=>{
 const r=run({pressureNodes:[a,{...b,position:'day'}]});assert.equal(r.pressureClusters.length,0);assert.equal(r.oppositionPrototype.status,'unmatched');
});
test('invalid damage endpoint fails closed',()=>{
 assert.throws(()=>run({routes:[{...route,recipient:{id:'invented'}}]}));
});
