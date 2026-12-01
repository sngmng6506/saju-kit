import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewInterventionDependencies as review} from './intervention-dependencies.mjs';
const key=(...xs)=>JSON.stringify(xs);
const fixture=(completeHour=true)=>{
 const status=completeHour?'diagnostic':'partial',sourceId='test',scope={status,completeHour,sourceId,decisionAuthority:false};
 const condition=id=>({id,sourceId,verified:false,state:'supported'});
 const path=(rootId,link)=>({pathId:key(rootId,link),rootId,conditions:[condition(key('slot-retained',rootId)),condition(key('supply-operation',link))],state:'supported'});
 const gs=[['a>b',[path('r','ab'),path('q','ab')]],['b>c',[path('r','bc')]],['a>d',[path('r','ad')]],['d>c',[path('q','dc')]]].map(([edgeId,paths])=>({edgeId,actualSupply:null,allocation:null,pathStatus:status,throughEdgeAccess:{state:completeHour?'supported':'unresolved',alternatives:completeHour?paths:[]}}));
 const mk=(pathId,kind,requiredLegIds)=>({pathId,kind,requiredLegIds,status,actualRelief:null,reliefState:completeHour?'supported':'unresolved',operation:requiredLegIds.map(id=>condition(key(id,'leg-operation')))});
 const alternatives=[mk('m1','mediation',['a>b','b>c']),mk('m2','mediation',['a>d','d>c']),mk('p','protection',['x>a'])];
 const edgeId='a>c';
 const refs=alternatives.flatMap(a=>a.operation.map((op,i)=>({pathId:a.pathId,legacyId:op.id,canonicalId:a.kind==='protection'?key(a.requiredLegIds[i],'source-operation'):op.id,state:op.state})));
 const routes=alternatives.filter(a=>a.kind==='mediation').map(a=>({pathId:a.pathId,actualRelief:null,textualReliefState:a.reliefState,modelBackedConditionalReliefState:a.reliefState,legs:a.requiredLegIds.map(edgeId=>({edgeId}))}));
 return {completeHour,sourceId,generation:{...scope,allocation:null,pathCoverageComplete:completeHour,resource:{...scope,allocation:null,pathCoverageComplete:completeHour,pathStatus:status,actions:gs}},controls:{...scope,actualRelief:null,actions:[{edgeId,actualRelief:null,reliefConditionRefs:refs}],relief:{...scope,coverageComplete:false,actions:[{edgeId,actualRelief:null,coverageComplete:false,alternatives}]}},bridge:{...scope,actualRelief:null,coverageComplete:false,actions:[{edgeId,actualRelief:null,routes}]}};
};
test('possible and mandatory root references differ',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.routes[0].possibleRootIds,['q','r']);assert.deepEqual(r.routes[0].mandatoryRootIds,['r']);assert.deepEqual(r.routes[1].mandatoryRootIds,['q','r']);assert.deepEqual(r.pairs[0].possibleSharedRootIds,['q','r']);assert.deepEqual(r.pairs[0].mandatorySharedRootIds,['r']);});
test('multiple supported routes do not prove joint sufficiency',()=>{const r=review(fixture());assert.equal(r.routes.length,3);assert.equal(r.pairs.length,3);assert.equal(r.jointSufficiencyState,'unresolved');assert.equal(r.pairs[0].jointSufficiencyState,'unresolved');assert.equal(r.actualRelief,null);assert.equal(r.allocation,null);});
test('disjoint legs do not establish independence',()=>{const r=review(fixture());assert.deepEqual(r.pairs[0].sharedLegIds,[]);assert.equal(r.pairs[0].independenceState,'unresolved');assert.equal(r.pairs[0].contentionState,'unresolved');});
test('protection resources not modeled by generation frontier',()=>{const r=review(fixture());assert.equal(r.routes[2].modeledResourceCoverage,false);assert.deepEqual(r.routes[2].operationPremiseIds,[key('x>a','source-operation')]);assert.equal(r.pairs[1].modeledResourceCoverage,false);});
test('partial does not pretend complete resource coverage',()=>{const r=review(fixture(false));assert.equal(r.status,'partial',r.reason);assert.ok(r.routes.every(a=>!a.modeledResourceCoverage&&a.mandatoryRootIds.length===0));});
test('missing paths cannot establish mandatory resources',()=>{const f=fixture();f.generation.resource.actions[0].throughEdgeAccess.alternatives=[];f.generation.resource.actions[0].throughEdgeAccess.state='unresolved';const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.routes[0].modeledResourceCoverage,false);assert.deepEqual(r.routes[0].mandatoryRootIds,[]);});
test('shared leg and operation identity across different threats',()=>{const f=fixture(),a=f.controls.relief.actions[0].alternatives[0],copy={...a,pathId:'m3'};f.controls.actions.push({edgeId:'b>c',actualRelief:null,reliefConditionRefs:f.controls.actions[0].reliefConditionRefs.filter(x=>x.pathId==='m1').map(x=>({...x,pathId:'m3'}))});f.controls.relief.actions.push({edgeId:'b>c',actualRelief:null,coverageComplete:false,alternatives:[copy]});f.bridge.actions.push({edgeId:'b>c',actualRelief:null,routes:[{...f.bridge.actions[0].routes[0],pathId:'m3'}]});const r=review(f),p=r.pairs.find(p=>p.pathIds.join(',')==='m1,m3');assert.equal(p.sameThreat,false);assert.deepEqual(p.sharedLegIds,['a>b','b>c']);assert.equal(p.sharedOperationPremiseIds.length,2);assert.equal(p.independenceState,'unresolved');});
for(const [name,mutate] of [
 ['foreign scope',f=>f.bridge.sourceId='other'],
 ['duplicate route',f=>f.controls.relief.actions[0].alternatives.push(f.controls.relief.actions[0].alternatives[0])],
 ['missing model',f=>f.bridge.actions[0].routes.pop()],
 ['wrong canonical operation',f=>f.controls.actions[0].reliefConditionRefs[0].canonicalId='fake'],
 ['resource state corruption',f=>f.generation.resource.actions[0].throughEdgeAccess.alternatives[0].state='opposed'],
 ['actual effect promotion',f=>f.controls.relief.actions[0].alternatives[0].actualRelief=true],
 ['malformed reference',f=>f.controls.actions[0].reliefConditionRefs.push(null)]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
