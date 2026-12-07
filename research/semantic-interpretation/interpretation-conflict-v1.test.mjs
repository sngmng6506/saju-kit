import test from 'node:test';
import assert from 'node:assert/strict';
import {projectInterpretationConflict,analyzeInterpretationConflict,INTERPRETATION_CONFLICT_VERSION} from '../../src/features/interpretation/interpretation-conflict-v1.js';
import {analyzeInterpretationUnits,INTERPRETATION_UNITS_VERSION} from '../../src/features/interpretation/interpretation-units-v1.js';
const actor=id=>({id,element:'wood'});
const route=(id,kind,state,participants)=>({id,candidateId:'a',kind,state,ruleId:id,witnessId:'w',participants});
const routes=[route('d1','damage','supported',{target:actor('x'),obstacle:actor('y')}),route('d2','damage','unresolved',{target:actor('z'),obstacle:actor('h')}),route('r1','rescue','unresolved',{target:actor('x'),helper:actor('h')}),route('r2','rescue','opposed',{target:actor('z'),helper:actor('q')}),route('r3','rescue','supported',{helper:actor('q')})];
const u={status:'ordinary',limitations:[],routes,units:[{candidateId:'a',routeIds:routes.map(r=>r.id)}],conditions:[{routeId:'d1',index:0}],recoveryLinks:[{recoveryId:'r1',threatId:'d1',status:'linked'},{recoveryId:'r2',threatId:'d2',status:'linked'},{recoveryId:'r3',threatId:null,status:'ambiguous'}],objectives:[{id:'o',candidateId:'a',priority:'preferred-interpretation',competingObjectives:[{id:'preserve',alternatives:[{ruleId:'r1',witnessId:'w',status:'unresolved'}]}]}]};
test('bound recovery distinguishes coverage, opposition and ambiguous links',()=>{
 const before=structuredClone(u),a=projectInterpretationConflict(u).conflictReview[0];assert.deepEqual(u,before);
 assert.equal(a.threats[0].status,'conditional-recovery-observed');assert.deepEqual(a.threats[0].eligibleRecoveryIds,['r1']);
 assert.equal(a.threats[1].status,'opposed-recovery-only');assert.equal(a.coverage,'partial-conditional-recovery-coverage');
 assert.deepEqual(a.unboundRecoveryIds,['r3']);assert.equal(a.jointFeasibility,null);assert.ok(a.threats.every(t=>t.effectiveRecovery===null));
});
test('exact role tension and competing objective binding preserve unresolved effects',()=>{
 const a=projectInterpretationConflict(u).conflictReview[0];assert.equal(a.roleTensions.length,1);assert.equal(a.roleTensions[0].actorId,'h');assert.equal(a.roleTensions[0].effectiveInterference,null);
 assert.equal(a.competitions[0].alternativeRouteBindings[0].routeId,'r1');assert.equal(a.competitions[0].selection,null);
});
test('calendar projection preserves native judgment and gates',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'};
 const a=analyzeInterpretationConflict({...input,policy:INTERPRETATION_CONFLICT_VERSION}),b=analyzeInterpretationUnits({...input,policy:INTERPRETATION_UNITS_VERSION});
 assert.deepEqual(a.judgment,b.judgment);assert.deepEqual(a.routes,b.routes);
 const c=analyzeInterpretationConflict({...input,birth:{y:2000,m:2,d:9},policy:INTERPRETATION_CONFLICT_VERSION});assert.equal(c.status,'restricted');assert.deepEqual(c.conflictReview,[]);
});
