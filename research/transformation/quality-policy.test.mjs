import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateTransformationQuality} from './transformation-quality.mjs';
import {evaluateRenPartialConditions} from './ren-partial-policy.mjs';
import {reviewLiteralQualityPolicy} from './literal-quality-policy.mjs';
import {reviewRenExceptions} from './ren-exception-policy.mjs';
import {reviewPartialPremises} from './partial-premises.mjs';
const candidateId='day:hour',sourceId='test-source';
const ev=(axis,sign,id=axis+sign)=>({id,candidateId,sourceId,axis,sign,clauseRef:'clause',observationRef:'observation'});
const evaluate=evidence=>evaluateTransformationQuality({candidateId,sourceId,evidence});
test('no evidence and opposed genuine do not imply partial or non-transformation',()=>{
 for(const evidence of [[],[ev('genuine','opposition')]]){
  const r=evaluate(evidence);
  assert.equal(r.classification,null);
  assert.ok(r.claims.filter(c=>c.axis!=='genuine').every(c=>c.status==='unresolved'));
 }
});
test('opposing and competing arguments retained',()=>{
 const r=evaluate([ev('genuine','support'),ev('genuine','opposition'),ev('partial','support')]);
 assert.equal(r.comparison,'conflicting-arguments');
 assert.equal(r.claims[0].status,'contested');
 assert.equal(r.classification,null);
});
test('reject cross-scope evidence',()=>{
 assert.throws(()=>evaluate([{...ev('genuine','support'),candidateId:'year:day'}]),/invalid quality evidence/);
 assert.throws(()=>evaluate([{...ev('genuine','support'),sourceId:'other'}]),/invalid quality evidence/);
});
const pairs=[
 ['partnerGenuine','dayIsolatedWeak'],
 ['targetAbundant','dayRooted'],
 ['partnerNotGenuine','dayRootless'],
 ['targetInsufficient','dayPowerless'],
 ['transformationEstablished','dayEffectiveSupport'],
 ['transformationEstablished','targetEffectiveInjury']
];
for(const [i,[a,b]] of pairs.entries())test('partial motif '+(i+1)+' requires both premises',()=>{
 const run=(x,y)=>evaluateRenPartialConditions({candidateId,premises:{[a]:{value:x,ref:a},[b]:{value:y,ref:b}}});
 for(const [x,y,status] of [[true,true,'matched'],[true,null,'unresolved'],[true,false,'not-matched'],[null,false,'not-matched']]){
  const r=run(x,y);
  assert.equal(r.motifs[i].status,status);
  assert.equal(r.quality.claims.find(c=>c.axis==='partial').status,status==='matched'?'supported':'unresolved');
  assert.equal(r.quality.claims.find(c=>c.axis==='non-transformation').status,'unresolved');
  assert.equal(r.quality.classification,null);
 }
});
const chart=(xs)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,xs[i]?{stem:xs[i][0],branch:xs[i][1],text:xs[i]}:null]))});
test('literal Jia motif accepts full match but not missing hour or excluded stem',()=>{
 const run=xs=>reviewLiteralQualityPolicy({saju:chart(xs)}).reviews.find(r=>r.candidateId==='month:day');
 assert.equal(run(['병진','기축','갑오','병인']).literalStatus,'matched');
 assert.equal(run(['병진','기축','갑오',null]).literalStatus,'unresolved');
 assert.equal(run(['무진','기축','갑오','병인']).literalStatus,'not-matched');
});
test('Ren visible fire exception stays conditional outside season',()=>{
 const r=reviewRenExceptions({saju:chart(['병술','무술','계사','임술'])}).reviews.find(r=>r.candidateId==='month:day');
 assert.equal(r.matched,true);
 assert.equal(r.formationStatus,'unresolved');
 assert.equal(r.quality.classification,null);
});
test('literal day root premises never establish efficacy',()=>{
 const r=reviewPartialPremises({saju:chart(['갑인','정축','갑술','기사'])}).reviews.find(r=>r.candidateId===candidateId);
 assert.equal(r.premises.dayRooted.value,true);
 assert.equal(r.premises.dayRootless.value,false);
 assert.equal(r.effectiveRetention,null);
 assert.equal(r.policy.quality.classification,null);
 assert.ok(r.policy.quality.claims.every(c=>c.status==='unresolved'));
});
