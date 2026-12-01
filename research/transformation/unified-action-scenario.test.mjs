import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewUnifiedActionScenario as review} from './unified-action-scenario.mjs';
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
const controlFixture=(kind='protection',complete=true,matched=true)=>{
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
const fixture=(completeHour=true)=>{
 const f=controlFixture('mediation',completeHour),status=completeHour?'diagnostic':'partial';
 const nodes=f.shared.occurrences.map((a,i)=>({id:['s','h','t'][i],element:a.element,rootIds:i===0?['r']:[],occurrenceIds:[a.occurrenceId]}));
 const links=[{id:'sh',from:'s',to:'h',kind:'generate',actualOperationState:'unresolved'},{id:'ht',from:'h',to:'t',kind:'generate',actualOperationState:'unresolved'}];
 const path=(nodeIds,linkIds)=>({rootId:'r',seedNodeId:'s',nodeIds,linkIds,requiredAssumptions:[key('slot-retained','r'),key('root-access','s','r'),...linkIds.map(id=>key('supply-operation',id))]});
 const paths=[path(['s'],[]),path(['s','h'],['sh']),path(['s','h','t'],['sh','ht'])];
 const targets=nodes.map(n=>{const alternatives=paths.filter(p=>p.nodeIds.at(-1)===n.id);return {targetId:n.id,alternatives,distinctRootIds:['r'],structurallyReachable:true,actualReplenishmentState:'unresolved'};});
 const variables=[...new Set(paths.flatMap(p=>p.requiredAssumptions))].map(id=>({id}));
 const scope={status,completeHour,selectionAuthority:false,effective:null,actualReplenishmentState:'unresolved'};
 f.replenishment={...scope,nodes,links,targets:nodes.map(n=>n.id),network:{...scope,variables,pathAnalysis:{status,targets:completeHour?targets:[]}}};
 const actors=new Map(f.shared.occurrences.map(a=>[a.occurrenceId,a]));
 f.recipientContext={status,completeHour,decisionAuthority:false,actualCapacity:null,actions:f.shared.actions.filter(e=>e.kind==='generate').map(e=>({...e,sourceElement:actors.get(e.from).element,recipientElement:actors.get(e.to).element,completeHour,selectionAuthority:false,actualReceptionState:'unresolved',recipientCapacityState:'unresolved',localContextState:completeHour?'supported':'unresolved'}))};
 return f;
};
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const legIds=f=>f.recipientContext.actions.map(a=>a.edgeId);
const textual=f=>{for(const id of legIds(f))add(f,key(id,'leg-operation'));const p=f.interpositionPolicy.paths[0].pathId;add(f,key(p,'obstruction'),'opposed');add(f,key(p,'sufficient-relief'));};
const readiness=f=>{add(f,key('slot-retained','r'));add(f,key('root-access','s','r'));for(const id of ['sh','ht'])add(f,key('supply-operation',id));for(const id of legIds(f)){add(f,key(id,'recipient-context-compatible'));add(f,key(id,'adverse-excess-excluded'));}};
const route=r=>r.bridge.actions[0].routes[0];
test('one unasserted scenario remains open',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.equal(route(r).textualReliefState,'unresolved');assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
test('textual sufficiency alone does not establish model-backed relief',()=>{const f=fixture();textual(f);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(route(r).textualReliefState,'supported');assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
test('generation readiness does not assert leg operation',()=>{const f=fixture();readiness(f);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.ok(route(r).legs.every(l=>l.generationReadiness==='supported-under-assumptions'&&l.operationState==='unresolved'));assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
test('both owners independently support conditional model-backed relief',()=>{const f=fixture();textual(f);readiness(f);const r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(route(r).modelBackedConditionalReliefState,'supported');assert.equal(r.actualRelief,null);assert.equal(r.actualSupply,null);assert.equal(r.allocation,null);assert.equal(r.providedPremiseIds.length,12);});
test('opposed supply path and assumed operation exposed as tension',()=>{const f=fixture();textual(f);readiness(f);f.premises.find(p=>p.id===key('supply-operation','ht')).state='opposed';const r=review(f);assert.equal(route(r).textualReliefState,'supported');assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');assert.equal(route(r).modelOperationTension,true);});
test('adverse source excess cannot promote clean model support',()=>{const f=fixture();textual(f);readiness(f);add(f,key('element','metal','excessive'));const r=review(f);assert.equal(route(r).modelOperationTension,true);assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
test('target excess preservation concern separately retained',()=>{const f=fixture();textual(f);readiness(f);add(f,key('element','wood','excessive'));const r=review(f);assert.equal(route(r).sourcePreservationConcern,true);assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
test('partial scope applies neither owner assumptions',()=>{const f=fixture(false);textual(f);readiness(f);const r=review(f);assert.equal(r.status,'partial',r.reason);assert.ok(route(r).legs.every(l=>l.operationState==='unresolved'&&l.generationReadiness==='partial'));assert.equal(route(r).modelBackedConditionalReliefState,'unresolved');});
for(const [name,mutate] of [
 ['foreign premise',f=>add(f,'other')],
 ['duplicate premise',f=>{textual(f);textual(f);}],
 ['missing generation edge',f=>f.recipientContext.actions.pop()],
 ['wrong element',f=>f.recipientContext.actions[0].recipientElement='earth'],
 ['actual reception promoted',f=>f.recipientContext.actions[0].actualReceptionState='supported']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
test('two mediation routes share a root without proving joint sufficiency',()=>{
 const f=fixture(),source='visible:year',helper='visible:hour',target='visible:day';
 f.shared.occurrences.push({occurrenceId:helper,layer:'visible',element:'water'});
 const extra=[[source,helper,'metal','water','sk'],[helper,target,'water','wood','kt']];
 for(const [from,to,sourceElement,recipientElement] of extra){
  const e={edgeId:from+'>'+to,from,to,kind:'generate',effective:null};f.shared.actions.push(e);
  f.recipientContext.actions.push({...e,sourceElement,recipientElement,completeHour:true,selectionAuthority:false,actualReceptionState:'unresolved',recipientCapacityState:'unresolved',localContextState:'supported'});
 }
 const r=f.replenishment;r.nodes.push({id:'k',element:'water',rootIds:[],occurrenceIds:[helper]});r.targets.push('k');
 r.links.push({id:'sk',from:'s',to:'k',kind:'generate',actualOperationState:'unresolved'},{id:'kt',from:'k',to:'t',kind:'generate',actualOperationState:'unresolved'});
 const mkPath=(nodeIds,linkIds)=>({rootId:'r',seedNodeId:'s',nodeIds,linkIds,requiredAssumptions:[key('slot-retained','r'),key('root-access','s','r'),...linkIds.map(id=>key('supply-operation',id))]});
 r.network.pathAnalysis.targets.push({targetId:'k',alternatives:[mkPath(['s','k'],['sk'])],distinctRootIds:['r'],structurallyReachable:true,actualReplenishmentState:'unresolved'});
 r.network.pathAnalysis.targets.find(t=>t.targetId==='t').alternatives.push(mkPath(['s','k','t'],['sk','kt']));
 r.network.variables.push({id:key('supply-operation','sk')},{id:key('supply-operation','kt')});
 const owner=f.control.actions[0],policy=f.interpositionPolicy.actions[0],pathId=key('mediation','hour:stem','year:stem','day:stem');
 owner.routeReports.push({pathId,state:'supported',actualReliefState:'unresolved'});owner.observedCandidateIds.push(pathId);policy.pathIds.push(pathId);policy.sourceMatchedPathIds.push(pathId);
 f.interpositionPolicy.paths.push({...f.interpositionPolicy.paths[0],pathId,helperId:helper,legEdgeIds:[source+'>'+helper,helper+'>'+target,owner.edgeId]});
 textual(f);add(f,key(pathId,'obstruction'),'opposed');add(f,key(pathId,'sufficient-relief'));readiness(f);add(f,key('supply-operation','sk'));add(f,key('supply-operation','kt'));
 const out=review(f);assert.equal(out.status,'diagnostic',out.reason);
 assert.equal(out.bridge.actions[0].routes.length,2);assert.ok(out.bridge.actions[0].routes.every(q=>q.modelBackedConditionalReliefState==='supported'));
 assert.equal(out.dependencies.pairs.length,1);assert.deepEqual(out.dependencies.pairs[0].mandatorySharedRootIds,['r']);assert.equal(out.dependencies.pairs[0].jointSufficiencyState,'unresolved');assert.equal(out.dependencies.actualRelief,null);
});
