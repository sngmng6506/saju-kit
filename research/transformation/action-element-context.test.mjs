import test from 'node:test';
import assert from 'node:assert/strict';
import {composeActionElementContexts as compose} from './action-element-context.mjs';
import {reviewControlResistance} from './control-resistance-scenario.mjs';
import {elementRelation} from '../../src/core/elements.js';
const names=['visible','seasonSupports','principalSupports','cleanPrincipalRoot','substantialRoot','clearContacts','monthContextClear','noRootedBurdenBasis','noRootedGeneratorBasis','localGroundedControlCoverage','cleanMonthPrincipalRoot','independentLocalResourceBasis','noRootedControllerBasis'];
const screens=['possibleState','invariantState','directContextState','residualContextState'];
const fixture=(completeHour=true)=>{
 const status=completeHour?'diagnostic':'partial',scope={status,completeHour,selectionAuthority:false,effective:null};
 const actors=['year','month','day',...(completeHour?['hour']:[])].map((k,i)=>({occurrenceId:'visible:'+k,element:['wood','fire','earth','metal'][i],layer:'visible'}));
 const edges=actors.flatMap(a=>actors.flatMap(b=>{const rel=elementRelation(a.element,b.element);return rel.direction==='left-to-right'?[{edgeId:a.occurrenceId+'>'+b.occurrenceId,from:a.occurrenceId,to:b.occurrenceId,kind:rel.type,effective:null}]:[];}));
 const generation={...scope,actions:edges.filter(e=>e.kind==='generate').map(e=>({...e,selectionAuthority:false,actualReceptionState:'unresolved',recipientCapacityState:'unresolved',localContextState:completeHour?'supported':'unresolved'}))};
 const control={...scope,actions:edges.filter(e=>e.kind==='control').map(e=>({...e,selectionAuthority:false,actualControlState:'unresolved',actualReliefState:'unresolved',...Object.fromEntries(screens.map(k=>[k,completeHour?'supported':'unresolved']))}))};
 const elementContext={...scope,version:'fixture-element-context',elements:['wood','fire','earth','metal','water'].map(element=>({element,visibleIds:actors.filter(a=>a.element===element).map(a=>a.occurrenceId),axes:Object.fromEntries(names.map(k=>[k,completeHour?k==='visible'&&actors.some(a=>a.element===element):null])),actualStrengthState:'unresolved',excessState:'unresolved',deficiencyState:'unresolved',resistanceState:'unresolved',effective:null}))};
 return {generation,control,elementContext,shared:{status,completeHour,decisionAuthority:false,occurrences:actors,actions:edges}};
};
for(const complete of [true,false])test('both action families share the same immutable profiles '+complete,()=>{const f=fixture(complete),before=structuredClone(f),r=compose(f);assert.equal(r.status,complete?'diagnostic':'partial',r.reason);assert.equal(r.recipientContext.actions.length,f.generation.actions.length);assert.equal(r.controlContext.actions.length,f.control.actions.length);const gen=r.recipientContext.actions.find(a=>a.from==='visible:year'),ctrl=r.controlContext.actions.find(a=>a.from==='visible:year');assert.equal(gen.sourceElementObservation,ctrl.sourceElementObservation);assert.ok(Object.isFrozen(ctrl.sourceElementObservation.axes));assert.equal(ctrl.targetElement,'earth');assert.equal(ctrl.targetResistanceState,'unresolved');assert.equal(ctrl.targetWeaknessState,'unresolved');assert.deepEqual(f,before);});
test('model screens are not resistance or actual injury',()=>{const r=compose(fixture()),a=r.controlContext.actions[0];assert.equal(a.modelScreens.directContextState,'supported');assert.equal(a.actualControlState,'unresolved');assert.equal(a.actualReliefState,'unresolved');assert.equal(a.targetResistanceState,'unresolved');});
test('real source evaluator consumes projected control context without asserting effects',()=>{const f=fixture(),r=compose(f),out=reviewControlResistance({controlContext:r.controlContext,sourceId:'fixture',premises:[{id:JSON.stringify(['element','earth','resistant']),sourceId:'fixture',state:'supported',ref:'fixture'}]});assert.equal(out.status,'diagnostic',out.reason);assert.equal(out.actions.find(a=>a.edgeId==='visible:year>visible:day').resistanceState,'supported');assert.equal(out.actualControl,null);assert.equal(out.actualReverseOperation,null);});
test('partial control screens remain unresolved',()=>{const f=fixture(false);f.control.actions[0].possibleState='supported';assert.equal(compose(f).status,'invalid-evidence');});
for(const [name,mutate] of [
 ['missing control',f=>f.control.actions.pop()],
 ['duplicate control',f=>f.control.actions.push(f.control.actions[0])],
 ['joint omission',f=>{const a=f.control.actions.pop();f.shared.actions=f.shared.actions.filter(e=>e.edgeId!==a.edgeId);}],
 ['wrong direction',f=>{const a=f.control.actions[0];a.to=a.from;}],
 ['actual control promoted',f=>f.control.actions[0].actualControlState='supported'],
 ['actual relief promoted',f=>f.control.actions[0].actualReliefState='opposed'],
 ['invalid screen',f=>f.control.actions[0].invariantState='invented'],
 ['profile resistance promoted',f=>f.elementContext.elements[2].resistanceState='supported'],
 ['scope mismatch',f=>f.control.completeHour=false],
 ['missing owner',f=>delete f.control]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(compose(f).status,'invalid-evidence');});
