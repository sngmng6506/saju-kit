import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewFormationPriorities} from '../../src/features/pattern/formation-priorities.js';
import {reviewFormationInvariants} from '../../src/features/pattern/formation-invariants.js';
import {reviewFormationDecisionFrontier} from '../../src/features/pattern/formation-decision-frontier.js';
import {compareJointObjectives} from '../../src/features/pattern/formation-joint-compatibility.js';
const l=(routeId,effective=true)=>({routeId,effective}),o=(id,clauses)=>({id,clauses,reference:{}});
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r']};
function run(formula,assumptions=new Map(),objectives=[]){
 const candidate={routes:formula.variables.map(id=>({id,kind:formula.supports.includes(id)?'support':id==='d'?'damage':'rescue',grounded:true,roles:{},threatRouteIds:[]}))},decision={formula,state:'modeled-conditions-unresolved',critical:[],alternative:[]};
 const joint=objectives.length?compareJointObjectives(formula,objectives,assumptions):null,iv=reviewFormationInvariants(formula,assumptions,joint?[{id:'s',objectives}]:[]),nf=reviewFormationDecisionFrontier(formula,[],assumptions),sf=joint?reviewFormationDecisionFrontier(formula,objectives,assumptions):null;
 return reviewFormationPriorities(decision,candidate,{interactions:[]},iv,nf,sf,joint);
}
test('explicit assumptions, native necessity, and decision witnesses are separate and exhaustive',()=>{
 const g={candidateId:'c',supports:['s'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','d','r']};
 const q=run(g,new Map([['s',true]]));assert.equal(q.rows[0].priority,'explicit-assumption');assert.ok(q.rows[0].reasons.includes('native-necessity'));assert.equal(q.rows[1].priority,'native-decision-query');assert.ok(q.rows[2].nativeQuery.adaptiveSecondOf.some(x=>x.firstRouteId==='d'&&x.firstEffective));assert.deepEqual(q.groups.flatMap(x=>x.routeIds).sort(),g.variables.slice().sort());assert.equal(q.actualPriority,null);
 const z=run(g,new Map([['s',false]]));assert.ok(z.rows.every(r=>r.nativeRequirement==='no-modeled-formation'));assert.ok(z.rows.every(r=>!r.reasons.includes('native-necessity')));
});
test('selected necessity and objective conflicts are never native requirements',()=>{
 const q=run(f,new Map(),[o('balance',[[[l('s')]]])]);const s=q.rows[0];assert.equal(s.nativeRequirement,'both-possible');assert.equal(s.selectedRequirement,'required-effective');assert.ok(s.reasons.includes('selected-necessity'));assert.equal(s.actualEffect,null);
 const z=run(f,new Map(),[o('balance',[[[l('s')]]]),o('climate',[[[l('s',false)]]])]);assert.equal(z.rows[0].oppositeObjectiveLiteralObserved,true);assert.deepEqual(z.minimalObjectiveConflicts,[{objectiveIds:['balance','climate'],actualConflict:null}]);assert.equal(z.rows[0].selectedRequirement,'no-modeled-formation');assert.ok(!z.rows[0].reasons.includes('selected-necessity'));
});
test('equal marginal counts and missing query branches never imply irrelevance',()=>{
 const g={candidateId:'c',supports:['s','t'],threats:[],variables:['s','t']},q=run(g,new Map(),[o('xor',[[[l('s'),l('t',false)],[l('s',false),l('t')]]])]);
 assert.equal(q.rows[0].selectedQuery.countDifference,true); // native blocking and selected exclusion remain separately counted
 const decision={formula:g,state:'modeled-conditions-unresolved',critical:[],alternative:[]},candidate={routes:g.variables.map(id=>({id,kind:'support',grounded:true,roles:{},threatRouteIds:[]}))},iv=reviewFormationInvariants(g),fr=reviewFormationDecisionFrontier(g,[],new Map(),{maxStates:1});
 const z=reviewFormationPriorities(decision,candidate,{interactions:[]},iv,fr);assert.ok(z.rows.every(r=>r.nativeQuery.countDifference===null&&r.priority==='review-context'));
});
