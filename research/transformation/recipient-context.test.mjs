import test from 'node:test';
import assert from 'node:assert/strict';
import {composeRecipientContext as compose} from './recipient-context.mjs';
const names=['visible','seasonSupports','principalSupports','cleanPrincipalRoot','substantialRoot','clearContacts','monthContextClear','noRootedBurdenBasis','noRootedGeneratorBasis','localGroundedControlCoverage','cleanMonthPrincipalRoot','independentLocalResourceBasis','noRootedControllerBasis'];
const fixture=(completeHour=true)=>{
 const status=completeHour?'diagnostic':'partial',scope={status,completeHour,selectionAuthority:false,effective:null};
 const actors=[{occurrenceId:'visible:year',element:'wood',layer:'visible'},{occurrenceId:'visible:month',element:'fire',layer:'visible'},{occurrenceId:'visible:day',element:'fire',layer:'visible'}];
 if(completeHour)actors.push({occurrenceId:'visible:hour',element:'wood',layer:'visible'});
 const edges=actors.filter(a=>a.element==='wood').flatMap(a=>actors.filter(b=>b.element==='fire').map(b=>({edgeId:a.occurrenceId+'>'+b.occurrenceId,from:a.occurrenceId,to:b.occurrenceId,kind:'generate',effective:null})));
 const generation={...scope,actions:edges.map(e=>({...e,selectionAuthority:false,actualReceptionState:'unresolved',recipientCapacityState:'unresolved',localContextState:completeHour?'supported':'unresolved'}))};
 const elementContext={...scope,version:'test-element-context',elements:['wood','fire','earth','metal','water'].map(element=>({element,visibleIds:actors.filter(a=>a.element===element).map(a=>a.occurrenceId),axes:Object.fromEntries(names.map(k=>[k,completeHour?k==='visible'&&actors.some(a=>a.element===element):null])),actualStrengthState:'unresolved',excessState:'unresolved',deficiencyState:'unresolved',resistanceState:'unresolved',effective:null}))};
 return {generation,elementContext,shared:{status,completeHour,decisionAuthority:false,occurrences:actors,actions:edges}};
};
for(const complete of [true,false])test('exact recipient mapping '+complete,()=>{const f=fixture(complete),before=structuredClone(f);const r=compose(f);assert.equal(r.status,complete?'diagnostic':'partial');assert.equal(r.actions.length,complete?4:2);assert.equal(new Set(r.actions.map(a=>a.edgeId)).size,r.actions.length);for(const a of r.actions){assert.equal(a.sourceElement,'wood');assert.equal(a.recipientElement,'fire');assert.equal(a.recipientCapacityState,'unresolved');assert.equal(a.actualReceptionState,'unresolved');assert.equal(a.elementObservation.scope,'element-not-occurrence-capacity');}assert.deepEqual(f,before);});
for(const [name,mutate] of [
 ['duplicate edge',f=>f.generation.actions.push(f.generation.actions[0])],
 ['missing edge',f=>f.generation.actions.pop()],
 ['wrong target',f=>f.generation.actions[0].to='visible:year'],
 ['promoted effect',f=>f.generation.actions[0].effective=true],
 ['promoted excess',f=>f.elementContext.elements[1].excessState='supported'],
 ['incomplete axes',f=>delete f.elementContext.elements[1].axes.visible],
 ['malformed local screen',f=>f.generation.actions[0].localContextState='invented'],
 ['dangling shared edge',f=>f.shared.actions.push({edgeId:'missing>visible:day',from:'missing',to:'visible:day',kind:'generate',effective:null})],
 ['wrong source profile',f=>f.elementContext.elements[0].visibleIds=[]],
 ['malformed recipient ids',f=>f.elementContext.elements[1].visibleIds='visible:month visible:day']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(compose(f).status,'invalid-evidence');});
test('partial axes cannot become asserted',()=>{const f=fixture(false);f.elementContext.elements[1].axes.visible=true;assert.equal(compose(f).status,'invalid-evidence');});
test('both role observations are shared immutable element snapshots',()=>{const f=fixture(),r=compose(f);assert.equal(r.status,'diagnostic');const [a,b]=r.actions;assert.equal(a.sourceElementObservation,b.sourceElementObservation);assert.equal(a.elementObservation,b.elementObservation);assert.equal(a.sourceElementObservation.ref,'wood');assert.equal(a.elementObservation.ref,'fire');assert.ok(Object.isFrozen(a.sourceElementObservation.axes));f.elementContext.elements[0].axes.visible=false;assert.equal(a.sourceElementObservation.axes.visible,true);});
for(const [name,mutate] of [
 ['jointly omitted visible edge',f=>{f.shared.actions.pop();f.generation.actions.pop();}],
 ['false generation direction',f=>{const e={...f.shared.actions[0],from:'visible:month',to:'visible:year',edgeId:'visible:month>visible:year'};f.shared.actions.push(e);f.generation.actions.push({...f.generation.actions[0],...e});}],
 ['source profile authority',f=>f.elementContext.elements[0].excessState='supported'],
 ['unreferenced profile axis missing',f=>delete f.elementContext.elements[4].axes.visible],
 ['visible profile contradiction',f=>f.elementContext.elements[0].axes.visible=false],
 ['sparse actor inventory',f=>delete f.shared.occurrences[0]]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(compose(f).status,'invalid-evidence');});
