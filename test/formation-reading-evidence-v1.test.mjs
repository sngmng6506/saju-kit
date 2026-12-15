import test from 'node:test';
import assert from 'node:assert/strict';
import {projectFormationReadingEvidence,FORMATION_READING_EVIDENCE_VERSION,FORMATION_EXPLANATION_BRIEF_VERSION,validateFormationStatementResponse} from '../src/entrypoints/service.js';
const ref=(id,kind,path,required=true)=>({id,kind,path,required});
const actor=(id,layer,extra={})=>({id,layer,stem:'계',position:'month',source:'natal-occurrence',routeParticipant:false,candidateAnchor:false,...extra});
const route=(n,kind,roles,grounded,threatRefs=[])=>({ref:'R'+n,routeId:'r'+n,ruleId:'rule'+n,kind,roles,grounded,threatRefs,reasons:[],explicitAssumption:null,nativeRequirement:n===1?'required-effective':'unresolved',selectedRequirement:null,nativeQuery:null,selectedQuery:null,opposedObservations:n===2?[{condition:'rooted',observation:{truth:false},actualCondition:null}]:[],positiveObservations:[],actualEffect:null});
function fixture(){
 const routes=[route(1,'support',{helper:'v'},true),route(2,'damage',{obstacle:'h'},true),route(3,'rescue',{helper:'unknown',obstacle:'h'},false,['R2'])];
 return {version:FORMATION_EXPLANATION_BRIEF_VERSION,status:'diagnostic',language:'ko',summary:{state:'modeled-conditions-unresolved',modeled:null,completeHour:true,missingLayers:[],selection:{balance:{direction:'strong'}},actualFormation:null},limitations:[],coverage:{totalRoutes:3,omittedDetailRoutes:3,unavailableDetailRoutes:0,withheldScopeRoutes:0},
 references:[ref('scope','limitation',['summary']),ref('limits','limitation',['limitations']),ref('native','judgment',['analysis','native']),ref('coverage','limitation',['coverage']),ref('actors','structural',['analysis','actors'],false),ref('natal-context','structural',['analysis','natalContext'],false),ref('structural-limits','limitation',['analysis','structuralLimits']),ref('selected','conditional',['analysis','selected']),ref('R1','conditional',['analysis','routes',0]),ref('R2','conditional',['analysis','routes',1],false),ref('O2','structural',['analysis','routes',1,'opposedObservations']),ref('R3','conditional',['analysis','routes',2],false)],
 analysis:{candidate:{candidateId:'c',family:'killing'},actors:[actor('v','visible',{routeParticipant:true}),actor('h','hidden',{routeParticipant:true}),actor('anchor','hidden',{candidateAnchor:true}),actor('unused','hidden')],natalContext:{anchorIds:['anchor'],monthActorIds:['v','h','anchor','unused'],natalActorIds:['v','h','anchor','unused'],monthHidden:[{stem:'계',actualAccess:null}]},structuralLimits:{groundedSupportObserved:true,ungroundedRequiredEffectiveRefs:[],unresolvedRoleActorIds:['unknown'],actualFormation:null},native:{supportRefs:['R1'],threats:[{threatRef:'R2',rescueRefs:['R3']}]},selected:{state:'joint-only-obstruction',minimalConflicts:[['balance','climate']],roleConflicts:[],conflictSearchComplete:true},supply:null,routes,invariantComplete:true,actualFormation:null}};
}
const opts={policy:FORMATION_READING_EVIDENCE_VERSION};
test('all logical routes, exact rescues, opposing predicates and hidden anchors survive',()=>{
 const b=fixture(),r=projectFormationReadingEvidence(b,opts);
 assert.deepEqual(r.primaryEvidence.nativeModel,b.analysis.native);
 assert.equal(r.conditionalEvidence.routes.length,3);
 assert.deepEqual(r.conditionalEvidence.routes.map(x=>x.actorBasis),['visible-only','hidden-or-nonvisible-dependent','unresolved']);
 assert.deepEqual(r.conditionalEvidence.routes.map(x=>x.evidenceClass),['visible-grounded-structure','conditional-review','conditional-review']);
 assert.deepEqual(r.conditionalEvidence.routes[2].threatRefs,['R2']);
 assert.deepEqual(r.structuralEvidence.actors.requiredContext.map(a=>a.id),['h','anchor']);
 assert.equal(r.structuralEvidence.observations[1].opposing[0].observation.truth,false);
 assert.ok(!r.structuralEvidence.natalContext.natalActorIds.includes('unused'));
 assert.equal(r.latentEvidence,null);assert.equal(r.coverage.unusedNonVisibleActorCount,1);
 assert.deepEqual(r.references.map(x=>[x.id,x.kind,x.required]),b.references.map(x=>[x.id,x.kind,x.required]));
 for(const x of r.references)assert.notEqual(x.path.reduce((v,k)=>v[k],r),undefined);
 assert.equal(r.actualFormation,null);assert.equal(r.actualUsefulElement,null);
});
test('optional hidden inventory does not change judgment, observations or required facts',()=>{
 const b=fixture(),a=projectFormationReadingEvidence(b,opts),r=projectFormationReadingEvidence(b,{...opts,includeLatent:true});
 assert.deepEqual(r.latentEvidence.unusedActors.map(x=>x.id),['unused']);
 for(const k of ['primaryEvidence','structuralEvidence','conditionalEvidence','references','statementContract'])assert.deepEqual(a[k],r[k]);
 assert.ok(!r.references.some(x=>x.path.includes('latentEvidence')));
 const c=r.statementContract,response={summary:c.summary,limitationsAcknowledged:true,statements:c.facts.map(f=>({id:f.id,assertion:f.assertion}))};
 assert.equal(validateFormationStatementResponse(c,response).valid,true);
 assert.equal(validateFormationStatementResponse(c,{...response,statements:response.statements.filter(x=>x.id!=='O2-1')}).valid,false);
 const changed={...response,statements:response.statements.map(x=>x.id==='R1-native'?{...x,assertion:{...x.assertion,actualEffect:true}}:x)};
 assert.equal(validateFormationStatementResponse(c,changed).valid,false);
});
test('incomplete scope and unknown reference fail closed',()=>{
 const b=fixture(),r=projectFormationReadingEvidence({...b,summary:{...b.summary,state:'scope-incomplete'},analysis:null,references:b.references.slice(0,2),coverage:{...b.coverage,withheldScopeRoutes:3}},opts);
 assert.equal(r.conditionalEvidence,null);assert.equal(r.structuralEvidence,null);assert.equal(r.coverage.withheldScopeRoutes,3);
 assert.ok(r.statementContract.facts.every(f=>f.kind==='limitation'));
 assert.throws(()=>projectFormationReadingEvidence({...b,references:[...b.references,ref('unknown','structural',['analysis','unknown'])]},opts));
 assert.throws(()=>projectFormationReadingEvidence(b,{...opts,includeLatent:'yes'}));
});
