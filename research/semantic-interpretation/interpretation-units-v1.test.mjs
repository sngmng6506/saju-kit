import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretationUnits,projectInterpretationUnits,INTERPRETATION_UNITS_VERSION} from '../../src/features/interpretation/interpretation-units-v1.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const w=(candidateId,kind,ruleId,witnessId,structuralState,threat=null)=>({candidateId,kind,ruleId,witnessId,structuralState,threat,participants:{target:{id:'x'}},conditions:['effective'],knowledge:null,source:'fixture'});
const o=(candidateId,priority,route)=>({candidateId,mechanism:'excess-resource-moderation',reference:'opaque',priority,route,actorIds:['x'],requirements:['excess'],effective:null});
const k={status:'interpreted',judgment:{formation:{family:null}},profile:{status:'conditional-profile',headline:'fixture',structure:{},limitations:[]},patternKnowledge:{primary:null,selection:{family:'resource',candidateIds:['a','b']},ordinaryEvidence:[],specialEvidence:[],subtype:{},alternatives:[]},usefulRoleKnowledge:{},tenGodKnowledge:{tenGods:[]},mechanismKnowledge:{witnesses:[w('a','regulation','r','w','unresolved'),w('b','regulation','r','w','unresolved'),w('a','damage','d','w','opposed')],objectives:[o('a','candidate-local-preference',{ruleId:'r',witnessId:'w',structuralState:'unresolved'}),o('b','conditional-alternative',undefined)]}};
test('exact objective binding stays candidate local and preserves native priority',()=>{
 const before=structuredClone(k),a=projectInterpretationUnits(k);
 assert.deepEqual(k,before);assert.equal(a.units.length,2);assert.equal(a.routes.length,3);
 const [x,y]=a.objectives;assert.equal(x.routeBinding.status,'linked');assert.equal(a.routes.find(r=>r.id===x.routeBinding.routeId).candidateId,'a');
 assert.equal(y.routeBinding.status,'reference-not-exposed');assert.equal(y.contextRouteIds.length,1);
 assert.deepEqual(a.units[0].candidateLocalObjectiveIds,[x.id]);assert.deepEqual(a.units[0].preferredObjectiveIds,[]);assert.equal(a.units[0].groups.opposed.length,1);
});
test('mismatched references abstain and special branch remains separate',()=>{
 const b=structuredClone(k);b.mechanismKnowledge.objectives[0].route.witnessId='missing';assert.equal(projectInterpretationUnits(b).objectives[0].routeBinding.status,'unresolved');
 b.judgment.formation.family='follow-wealth';b.judgment.specialInterpretation={family:'follow-wealth'};const a=projectInterpretationUnits(b);assert.equal(a.status,'special');assert.deepEqual(a.routes,[]);assert.equal(a.special.family,'follow-wealth');
});
test('native calendar parity and restricted inputs',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'};
 const a=analyzeInterpretationUnits({...input,policy:INTERPRETATION_UNITS_VERSION}),k=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 assert.deepEqual(a.judgment,k.judgment);assert.equal(a.routes.length,k.mechanismKnowledge.witnesses.length);
 for(const extra of [{birth:{y:2000,m:2,d:9}},{birthBasis:'provisional-chart'}]){const b=analyzeInterpretationUnits({...input,...extra,policy:INTERPRETATION_UNITS_VERSION});assert.equal(b.status,'restricted');assert.deepEqual(b.units,[]);}
});
