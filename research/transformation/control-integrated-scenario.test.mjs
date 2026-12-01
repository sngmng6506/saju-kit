import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedControlScenario as review} from './control-integrated-scenario.mjs';
const key=(...xs)=>JSON.stringify(xs);
const nativeFixture=(kind='mediation',completeHour=true,matched=true)=>{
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
const screens=['possibleState','invariantState','directContextState','residualContextState'];
const fixture=(kind='protection',complete=true,matched=true)=>{
 const f=nativeFixture(kind,complete,matched),elements=['metal',kind==='protection'?'fire':'water','wood'];
 f.shared.occurrences.forEach((a,i)=>a.element=elements[i]);
 const actors=new Map(f.shared.occurrences.map(a=>[a.occurrenceId,a]));
 const actions=f.control.actions.map(a=>{
  const modelScreens=Object.fromEntries(screens.map(k=>[k,complete?'supported':'unresolved']));
  Object.assign(a,modelScreens);
  return {edgeId:a.edgeId,from:a.from,to:a.to,sourceElement:actors.get(a.from).element,targetElement:actors.get(a.to).element,completeHour:complete,selectionAuthority:false,effective:null,actualControlState:'unresolved',actualReliefState:'unresolved',targetResistanceState:'unresolved',targetWeaknessState:'unresolved',modelScreens};
 });
 f.controlContext={status:f.control.status,completeHour:complete,decisionAuthority:false,actualControl:null,actions};
 return f;
};
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const path=f=>f.interpositionPolicy.paths[0];
const operation=(f,i=0,state='supported')=>add(f,key(f.control.actions[i].edgeId,'source-operation'),state);
const relief=(f)=>{add(f,key(path(f).pathId,'obstruction'),'opposed');add(f,key(path(f).pathId,'sufficient-relief'));if(path(f).kind==='protection')add(f,key(path(f).pathId,'source-context'));};
test('baseline stays open',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.ok(r.actions.every(a=>a.operationState==='unresolved'&&a.conditionalSufficientReliefState==='unresolved'));});
test('same protection operation is reused in both owners',()=>{const f=fixture();operation(f,1);relief(f);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.actions[1].operationState,'supported');assert.equal(r.actions[0].conditionalSufficientReliefState,'supported');assert.equal(r.actions[0].reliefConditionRefs[0].canonicalId,key(f.control.actions[1].edgeId,'source-operation'));assert.equal(r.sharedOperationAliases.length,1);assert.equal(r.providedPremiseIds.length,4);});
test('opposed shared operation cannot operate as protection',()=>{const f=fixture();operation(f,1,'opposed');relief(f);const r=review(f);assert.equal(r.actions[1].operationState,'opposed');assert.equal(r.actions[0].conditionalSufficientReliefState,'unresolved');assert.equal(r.actions[0].reliefConditionRefs[0].state,'opposed');});
test('conflicting shared operation is not clean relief',()=>{const f=fixture();operation(f,1,'conflicting');relief(f);const r=review(f);assert.equal(r.actions[1].operationState,'conflicting');assert.equal(r.actions[0].conditionalSufficientReliefState,'unresolved');});
test('residual model and relief tension is reported without changing either',()=>{const f=fixture();operation(f,0);operation(f,1);relief(f);const a=review(f).actions[0];assert.equal(a.modelReliefTension,true);assert.equal(a.residualModelState,'supported');assert.equal(a.conditionalSufficientReliefState,'supported');assert.equal(a.actualResidualInjury,null);assert.equal(a.actualReverseOperation,null);});
test('mediation legs remain separate from control operation',()=>{const f=fixture('mediation');for(const id of path(f).legEdgeIds.slice(0,-1))add(f,key(id,'leg-operation'));relief(f);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.sharedOperationAliases.length,0);assert.equal(r.actions[0].conditionalSufficientReliefState,'supported');assert.equal(r.actions[0].operationState,'unresolved');});
test('partial shared operation stays unapplied',()=>{const f=fixture('protection',false);operation(f,1);relief(f);const r=review(f);assert.equal(r.status,'partial',r.reason);assert.ok(r.actions.every(a=>a.operationState==='unresolved'&&a.conditionalSufficientReliefState==='unresolved'));});
test('unmatched protection never receives invented policy',()=>{const f=fixture('protection',true,false);operation(f,1);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.sharedOperationAliases.length,0);assert.equal(r.actions[0].conditionalSufficientReliefState,'unresolved');});
for(const [name,mutate] of [
 ['legacy alias',f=>add(f,key(f.control.actions[1].edgeId,'leg-operation'))],
 ['contradictory alias',f=>{operation(f,1);add(f,key(f.control.actions[1].edgeId,'leg-operation'),'opposed');}],
 ['duplicate canonical premise',f=>{operation(f,1);operation(f,1,'opposed');}],
 ['foreign premise',f=>add(f,'other')],
 ['resource flow not leg operation',f=>add(f,key('supply-operation','other'))],
 ['missing projected control',f=>f.controlContext.actions.pop()],
 ['altered model screen',f=>f.controlContext.actions[0].modelScreens.directContextState='opposed'],
 ['altered actor element',f=>f.controlContext.actions[0].sourceElement='water'],
 ['promoted native control',f=>f.control.actions[0].actualControlState='supported']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
