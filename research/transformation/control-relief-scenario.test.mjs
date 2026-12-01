import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewControlRelief as review} from './control-relief-scenario.mjs';
const key=(...xs)=>JSON.stringify(xs);
const fixture=(kind='mediation',completeHour=true,matched=true)=>{
 const status=completeHour?'diagnostic':'partial',scope={status,completeHour,selectionAuthority:false,effective:null};
 const s='visible:year',h='visible:month',t='visible:day',edgeId=s+'>'+t,pressureId=key('year:stem','day:stem'),pathId=key(kind,'month:stem','year:stem','day:stem');
 const mk=(from,to,kind)=>({edgeId:from+'>'+to,from,to,kind,effective:null});
 const threat=mk(s,t,'control'),legs=kind==='mediation'?[mk(s,h,'generate'),mk(h,t,'generate')]:[mk(h,s,'control')];
 const route={pathId,state:completeHour?'supported':'unresolved',actualReliefState:'unresolved'};
 const a={edgeId,from:s,to:t,pressureId,selectionAuthority:false,effective:null,actualControlState:'unresolved',actualReliefState:'unresolved',routeReports:[route],observedCandidateIds:[pathId],unassessedCandidateIds:[]};
 const actions=[a],owners=[{edgeId,pressureId,pathIds:[pathId],sourceMatchedPathIds:matched?[pathId]:[],actualEffectState:'unresolved',neutralizationConfirmed:null}];
 // Protection's helper-to-controller control is itself another visible pressure.
 if(kind==='protection'){const p=key('month:stem','year:stem'),id=legs[0].edgeId;actions.push({...a,edgeId:id,from:h,to:s,pressureId:p,routeReports:[],observedCandidateIds:[],unassessedCandidateIds:[]});owners.push({edgeId:id,pressureId:p,pathIds:[],sourceMatchedPathIds:[],actualEffectState:'unresolved',neutralizationConfirmed:null});}
 const path={pathId,kind,helperId:h,controllerId:s,targetId:t,pressureId,controlEdgeId:edgeId,legEdgeIds:[...legs.map(e=>e.edgeId),edgeId],sourcePolicyId:matched?(kind==='mediation'?'tongguan':'officer-rescue'):null,routeState:completeHour?'supported':'unresolved',sourceApplicability:'unresolved',actualEffectState:'unresolved',neutralizationConfirmed:null,effective:null};
 return {control:{...scope,actions},interpositionPolicy:{...scope,neutralizationConfirmed:null,actions:owners,paths:[path]},shared:{status,completeHour,decisionAuthority:false,occurrences:[s,h,t].map(occurrenceId=>({occurrenceId,layer:'visible'})),actions:[threat,...legs]},sourceId:'test',premises:[]};
};
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const path=f=>f.interpositionPolicy.paths[0];
const legs=f=>path(f).legEdgeIds.slice(0,-1);
const operate=f=>legs(f).forEach(id=>add(f,key(id,'leg-operation')));
const clear=f=>add(f,key(path(f).pathId,'obstruction'),'opposed');
const sufficient=f=>add(f,key(path(f).pathId,'sufficient-relief'));
const out=f=>review(f).actions[0];
test('structural route and native model support never establish operation',()=>{const f=fixture(),r=review(f);assert.equal(r.status,'diagnostic',r.reason);const a=r.actions[0];assert.equal(a.alternatives[0].modelState,'supported');assert.equal(a.alternatives[0].operationState,'unresolved');assert.equal(a.conditionalSufficientReliefState,'unresolved');});
test('all mediation legs and explicit clearance needed',()=>{const f=fixture();add(f,key(legs(f)[0],'leg-operation'));clear(f);sufficient(f);assert.equal(out(f).conditionalSufficientReliefState,'unresolved');add(f,key(legs(f)[1],'leg-operation'));assert.equal(out(f).conditionalSufficientReliefState,'supported');});
test('operation without sufficient relief stays open',()=>{const f=fixture();operate(f);clear(f);const a=out(f);assert.equal(a.alternatives[0].scenario.applicability,'supported');assert.equal(a.conditionalSufficientReliefState,'unresolved');});
test('absent obstruction premise does not establish clearance',()=>{const f=fixture();operate(f);sufficient(f);assert.equal(out(f).conditionalSufficientReliefState,'unresolved');});
test('explicit obstruction undercuts conditional relief',()=>{const f=fixture();operate(f);sufficient(f);add(f,key(path(f).pathId,'obstruction'));const a=out(f);assert.equal(a.conditionalSufficientReliefState,'unresolved');assert.equal(a.actualRelief,null);});
test('conflicting obstruction does not establish clearance',()=>{const f=fixture();operate(f);sufficient(f);add(f,key(path(f).pathId,'obstruction'),'conflicting');assert.equal(out(f).conditionalSufficientReliefState,'unresolved');});
test('protection needs source-specific context',()=>{const f=fixture('protection');operate(f);clear(f);sufficient(f);assert.equal(out(f).conditionalSufficientReliefState,'unresolved');add(f,key(path(f).pathId,'source-context'));assert.equal(out(f).conditionalSufficientReliefState,'supported');});
test('unmatched protection does not imply failed protection',()=>{const f=fixture('protection',true,false),a=out(f);assert.equal(a.alternatives[0].status,'out-of-source-scope');assert.equal(a.conditionalSufficientReliefState,'unresolved');assert.equal(a.coverageComplete,false);});
test('partial scope never promotes assumptions',()=>{const f=fixture('mediation',false);operate(f);clear(f);sufficient(f);const r=review(f);assert.equal(r.status,'partial',r.reason);assert.equal(r.actions[0].conditionalSufficientReliefState,'unresolved');});
test('hidden or other unassessed route remains visible as open coverage',()=>{const f=fixture();f.control.actions[0].observedCandidateIds.push('hidden');f.control.actions[0].unassessedCandidateIds.push('hidden');const a=out(f);assert.deepEqual(a.unassessedCandidateIds,['hidden']);assert.equal(a.coverageComplete,false);});
test('even sufficient conditional relief leaves actual residual unresolved',()=>{const f=fixture();operate(f);clear(f);sufficient(f);const before=structuredClone(f),r=review(f);assert.equal(r.actions[0].conditionalSufficientReliefState,'supported');assert.equal(r.actualResidualInjury,null);assert.equal(r.actualControl,null);assert.equal(r.actualRelief,null);assert.deepEqual(f,before);});
for(const [name,mutate] of [
 ['threat as operation premise',f=>add(f,key(f.control.actions[0].edgeId,'leg-operation'))],
 ['element route context assumption',f=>add(f,key(path(f).pathId,'source-context'))],
 ['foreign premise',f=>add(f,'other')],
 ['duplicate premise',f=>{operate(f);operate(f);}],
 ['wrong leg order',f=>path(f).legEdgeIds.reverse()],
 ['wrong path owner',f=>path(f).controlEdgeId='other'],
 ['missing native path',f=>f.interpositionPolicy.paths=[]],
 ['wrong route identity',f=>path(f).pathId='other'],
 ['actual effect promotion',f=>path(f).actualEffectState='supported'],
 ['unassessed duplicate',f=>f.control.actions[0].unassessedCandidateIds.push(path(f).pathId)],
 ['missing leg',f=>f.shared.actions.pop()],
 ['hidden helper',f=>f.shared.occurrences[1].layer='hidden']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
