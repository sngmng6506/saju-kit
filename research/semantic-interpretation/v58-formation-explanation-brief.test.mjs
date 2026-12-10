import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFormationExplanationBrief} from '../../src/features/pattern/formation-explanation-brief.js';
import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
import {minimalFormationConditions} from '../../src/features/pattern/minimal-formation-conditions.js';
import {reviewFormationInvariants} from '../../src/features/pattern/formation-invariants.js';
import {reviewFormationDecisionFrontier} from '../../src/features/pattern/formation-decision-frontier.js';
import {reviewFormationPriorities} from '../../src/features/pattern/formation-priorities.js';
const route=(id,kind,roles,threatRouteIds=[])=>({id,kind,ruleId:id,roles,threatRouteIds,grounded:true});
const candidate={candidateId:'c',family:'test',routes:[route('s','support',{helper:'u'}),route('d','damage',{obstacle:'x'}),route('r','rescue',{obstacle:'x',helper:'u'},['d'])]};
function fixture(complete=true){
 const f=buildConditionalFormation(candidate),a=new Map(),d={candidateId:'c',state:complete?'modeled-conditions-unresolved':'scope-incomplete',formula:f,evaluation:evaluateConditionalFormation(f,a,complete),certificate:minimalFormationConditions(f,a,complete),assumptions:[],critical:[],alternative:[],routeEvidence:[{routeId:'s',sources:[],observations:[],conditionalTargetObserved:false,conditionalCommandVariantIds:[]}],target:{},activeLayers:[],missingLayers:[],completeHour:complete};
 const nf=reviewFormationDecisionFrontier(f),iv=reviewFormationInvariants(f),p=reviewFormationPriorities(d,candidate,{interactions:[]},iv,nf);
 return {d,p,context:{candidate,actors:[{id:'u',stem:'갑',layer:'visible',position:'year',tenGod:'정인',scope:'natal'}],nativeFrontier:nf}};
}
test('detail cap never removes native clauses, required references or route identities',()=>{
 const {d,p,context}=fixture(),a=buildFormationExplanationBrief(d,p,context,{maxDetailRoutes:0}),b=buildFormationExplanationBrief(d,p,context,{maxDetailRoutes:1});
 assert.equal(a.coverage.totalRoutes,3);assert.equal(a.coverage.omittedDetailRoutes,1);assert.equal(a.coverage.unavailableDetailRoutes,2);assert.equal(b.coverage.detailedRoutes,1);
 assert.deepEqual(a.analysis.native,b.analysis.native);assert.deepEqual(a.references,b.references);assert.equal(a.analysis.routes.find(r=>r.routeId==='s').nativeRequirement,'required-effective');assert.ok(a.references.some(x=>x.id===a.analysis.routes.find(r=>r.routeId==='s').ref&&x.required));
 assert.deepEqual(a.analysis.missingActorIds,['x']);assert.equal(a.actualFormation,null);
});
test('incomplete scope preserves limitation only',()=>{
 const {d,p,context}=fixture(false),a=buildFormationExplanationBrief(d,p,context);assert.equal(a.analysis,null);assert.equal(a.summary.state,'scope-incomplete');assert.ok(a.references.every(r=>r.kind==='limitation'));assert.throws(()=>buildFormationExplanationBrief(d,p,context,{maxDetailRoutes:33}));
});

test('opposing predicate observations retain mandatory source reference at zero detail',()=>{
 const {d,p,context}=fixture();
 const condition={condition:'resource-rooted',observation:{truth:false,reason:'fixture'},actualCondition:null};
 d.routeEvidence[0].sources=[{type:'original',ruleId:'s',witnessId:'w',alternativeId:null,conditions:[condition],edges:[]}];
 d.routeEvidence[0].observations=[condition];
 const a=buildFormationExplanationBrief(d,p,context,{maxDetailRoutes:0}),row=a.analysis.routes.find(r=>r.routeId==='s');
 assert.equal(row.detail,null);assert.equal(a.coverage.opposingObservationCount,1);
 assert.deepEqual(row.opposedObservations,[{...condition,sources:[{type:'original',ruleId:'s',witnessId:'w',alternativeId:null}]}]);
 const ref=a.references.find(x=>x.id==='O'+row.ref.slice(1));assert.equal(ref.required,true);assert.equal(ref.kind,'structural');assert.deepEqual(ref.path.reduce((v,k)=>v[k],a),row.opposedObservations);
 const incomplete=fixture(false),b=buildFormationExplanationBrief(incomplete.d,incomplete.p,incomplete.context);assert.equal(b.coverage.withheldScopeRoutes,b.coverage.totalRoutes);
});
