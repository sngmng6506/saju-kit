import test from 'node:test';
import assert from 'node:assert/strict';
import {minimalFormationConditions} from './v57-minimal-formation-conditions.mjs';
import {collectDecisionLiterals,explainDecisionFrontier} from './v57-decision-frontier.mjs';
const f={supports:['s'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','d','r']};
test('mandatory support and alternative rescue conditions retain polarity',()=>{
 const c=minimalFormationConditions(f,new Map());
 const rows=collectDecisionLiterals(c);
 assert.equal(rows.find(x=>x.routeId==='s'&&x.effective).mandatoryForSatisfaction,true);
 assert.equal(rows.find(x=>x.routeId==='d'&&!x.effective).mandatoryForSatisfaction,false);
 assert.equal(rows.find(x=>x.routeId==='d'&&x.effective).blockingClauses[0],'d');
 assert.equal(rows.length,6);
});
test('observations do not settle positive or negative efficacy assumptions',()=>{
 const c=minimalFormationConditions(f,new Map([['s',true],['d',true]]));
 const observation={condition:'rooted',observation:{truth:false},actualCondition:null};
 const index={review:routeId=>({routeId,grounded:false,conditionalTargetObserved:false,conditionalCommandVariantIds:['a'],sources:[{conditions:[observation]},{conditions:[observation]}]})};
 const rows=explainDecisionFrontier(c,index,'b');
 assert.equal(rows.length,2);assert.ok(rows.every(x=>x.actualLiteral===null&&x.observations.length===1&&x.opposedObservationIds[0]==='rooted'&&x.evidenceState==='other-command-hypothesis-context'));
 assert.ok(explainDecisionFrontier(c,index,'a').every(x=>x.evidenceState==='conditional-command-context'));
});
test('unmodeled support and incomplete scope are not turned into positive certificates',()=>{
 assert.deepEqual(collectDecisionLiterals(minimalFormationConditions(f,new Map(),false)),[]);
 const r=minimalFormationConditions({supports:[],threats:[],variables:[]},new Map());
 assert.deepEqual(collectDecisionLiterals(r),[]);
});
