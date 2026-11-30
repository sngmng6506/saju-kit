import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateHypotheticalResiduals as evaluate} from './hypothetical-residual-policy.mjs';
const key=(...xs)=>JSON.stringify(xs);
const fixture=(injury='unresolved',operation='unresolved',sufficiency='unresolved')=>{
 const scope={candidateId:'c',assumptionId:'a',targetId:'h'};
 const mechanism={...scope,effective:null,evidenceForFormation:false};
 const context={status:'diagnostic',decisionAuthority:false,base:{reviews:[{...scope,threats:[{...mechanism,id:'t'}]}]},reviews:[{...scope,rescues:[{...mechanism,id:'r',threatId:'t',kind:'protection'}]}]};
 const premises=[['injury','t',injury],['operation','r',operation],['sufficient-relief','r',sufficiency]].map(([k,id,state])=>({id:key('a',k,id),state,sourceId:'test',ref:'fixture'}));
 return {context,sourceId:'test',premises};
};
const residual=f=>evaluate(f).reviews[0].residuals[0];
for(const [name,i,o,s,relief,expected] of [
 ['unknown','unresolved','unresolved','unresolved','unresolved','unresolved'],
 ['sufficient','supported','supported','supported','supported','opposed'],
 ['insufficient','supported','supported','opposed','opposed','unresolved'],
 ['conflicted-operation','supported','conflicting','unresolved','opposed','unresolved'],
 ['conflicted-conjunction','supported','conflicting','supported','conflicting','unresolved'],
 ['conflicted-injury','conflicting','unresolved','unresolved','unresolved','unresolved'],
 ['opposed-injury','opposed','unresolved','unresolved','unresolved','opposed']
])test(name,()=>{const r=residual(fixture(i,o,s));assert.equal(r.alternatives[0].reliefStatus,relief);assert.equal(r.conditionalResidualState,expected);assert.equal(r.actualResidual,null);assert.equal(r.coverageComplete,false);});
test('partial scope',()=>{const f=fixture('supported','supported','supported');f.context.status='partial';assert.equal(residual(f).conditionalResidualState,'unresolved');});
test('no enumerated rescue',()=>{const f=fixture('supported');f.context.reviews[0].rescues=[];f.premises=f.premises.slice(0,1);assert.equal(residual(f).conditionalResidualState,'unresolved');});
test('conflict remains visible',()=>assert.equal(residual(fixture('conflicting')).conflictObserved,true));
for(const [name,mutate] of Object.entries({foreignSource:f=>f.premises[0].sourceId='other',foreignThreat:f=>f.context.reviews[0].rescues[0].threatId='other',promotedEffect:f=>f.context.reviews[0].rescues[0].effective=true,nullRow:f=>f.context.reviews.push(null),duplicatePremise:f=>f.premises.push(f.premises[0])}))test(name,()=>{const f=fixture();mutate(f);assert.equal(evaluate(f).status,'invalid-evidence');});
