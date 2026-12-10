import test from 'node:test';
import assert from 'node:assert/strict';
import {buildConditionalFormation,evaluateConditionalFormation,compareEvidenceAssumptions} from './v57-conditional-formation.mjs';
const route=(id,kind,grounded,roles,threatRouteIds=[])=>({id,kind,grounded,roles,threatRouteIds});
const support=route('s','support',true,{helper:'h',target:'t'});
const damage=route('d','damage',true,{obstacle:'a',target:'t'});
const other=route('d2','damage',false,{obstacle:'b',target:'t'});
const rescue=route('r','rescue',false,{...damage.roles,helper:'h'},['d']);
const c={candidateId:'c',routes:[support,damage,other,rescue]};
const f=buildConditionalFormation(c),evaluate=(pairs,complete=true)=>evaluateConditionalFormation(f,new Map(pairs),complete);
test('support and exact rescue do not resolve a different threat',()=>{
 const r=evaluate([['s',true],['d',true],['r',true]]);
 assert.equal(r.modeled,null);assert.deepEqual(r.unresolvedIds,['d2']);assert.equal(r.actualFormation,null);
 assert.equal(evaluate([['s',true],['d',true],['r',true],['d2',false]]).modeled,true);
 assert.equal(evaluate([['s',true],['d',true],['r',false]]).modeled,false);
 assert.equal(evaluate([['s',true],['d',true],['r',true],['d2',true]]).modeled,false);
});
test('unknown threat or incomplete scope cannot establish actual formation',()=>{
 assert.equal(evaluate([['s',true],['d',false],['d2',false]],false).modeled,null);
 assert.equal(evaluateConditionalFormation(buildConditionalFormation({candidateId:'c',routes:[]}),new Map()).modeled,null);
 assert.throws(()=>evaluate([['fake',true]]));
 assert.throws(()=>buildConditionalFormation({...c,routes:[support,damage,{...rescue,roles:{...rescue.roles,obstacle:'wrong'}}]}),/inherited role/);
});
test('opposed command hypotheses are never unioned',()=>{
 const s2=route('s2','support',false,{helper:'other',target:'t'});
 const r2=route('r2','rescue',false,{...other.roles,helper:'other'},['d2']);
 const c2={...c,routes:[support,damage,other,rescue,s2,r2]};
 const x=compareEvidenceAssumptions(c2,{contexts:[{canonicalRouteId:'r'}],sourceCommand:{contexts:[{canonicalRouteId:'s2',variants:[{id:'a',exact:true},{id:'b',exact:false}]},{canonicalRouteId:'r2',variants:[{id:'a',exact:false},{id:'b',exact:true}]}]}},true);
 assert.deepEqual(x.commandReviews.map(v=>v.assumedSourceRouteIds),[['s2'],['r2']]);assert.equal(x.threatCoverage[0].conditionalTargetRescueIds[0],'r');assert.equal(x.actualFormation,null);
});
