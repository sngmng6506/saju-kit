import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateRootAccessPolicy as policy} from './root-access-policy.mjs';
import {reviewJointRootAccess as joint} from './root-access-joint.mjs';
const key=(...xs)=>JSON.stringify(xs);
const fixture=(count=1)=>{
 const targets=['a','b'].map(node=>({targetId:node,alternatives:Array.from({length:count},(_,i)=>({rootId:'r'+i,seedNodeId:'s',nodeIds:['s',node],linkIds:['s>'+node],requiredAssumptions:[key('slot-retained','r'+i),key('root-access','s','r'+i),key('supply-operation','s>'+node)]}))}));
 const variables=[...new Set(targets.flatMap(t=>t.alternatives.flatMap(p=>p.requiredAssumptions)))].map(id=>({id}));
 const context={status:'diagnostic',decisionAuthority:false,network:{network:{variables,pathAnalysis:{status:'diagnostic',targets}}},reviews:[{candidateId:'pair',sharedRootIds:targets[0].alternatives.map(p=>p.rootId),participants:targets.map(t=>({nodeId:t.targetId,occurrenceId:t.targetId,pathStatus:'diagnostic',alternatives:structuredClone(t.alternatives),effectiveRootAccess:null,effectiveRetention:null}))}]};
 return {context,sourceId:'test',premises:variables.map(v=>({id:v.id,sourceId:'test',state:'supported',ref:'fixture'}))};
};
const inventory=f=>f.context.network.network.pathAnalysis;
const participants=f=>f.context.reviews[0].participants;
test('joint conditional support never allocates resources',()=>{const r=joint(fixture());assert.equal(r.status,'diagnostic');assert.equal(r.reviews[0].jointStatus,'supported');assert.equal(r.reviews[0].pairs[0].conditions.length,4);assert.equal(r.reviews[0].allocation,null);});
test('pair budget propagates to report',()=>{const r=joint(fixture(65));assert.equal(r.status,'unavailable');assert.equal(r.reviews[0].jointStatus,'unresolved');assert.deepEqual(r.reviews[0].pairs,[]);});
test('native unavailable frontier propagates',()=>{const f=fixture();inventory(f).status='unavailable';inventory(f).targets=[];for(const a of participants(f)){a.pathStatus='unavailable';a.alternatives=[];}f.context.reviews[0].sharedRootIds=[];const r=joint(f);assert.equal(r.status,'unavailable');assert.equal(r.reviews[0].status,'unavailable');});
test('partial scope with diagnostic frontier rejected',()=>{const f=fixture();f.context.status='partial';assert.equal(policy(f).status,'invalid-evidence');});
for(const [name,mutate] of [
 ['null variable',f=>f.context.network.network.variables.push(null)],
 ['null target',f=>inventory(f).targets.push(null)],
 ['null alternative',f=>{inventory(f).targets[0].alternatives.push(null);participants(f)[0].alternatives.push(null);}],
 ['duplicate alternative',f=>{inventory(f).targets[0].alternatives.push(inventory(f).targets[0].alternatives[0]);participants(f)[0].alternatives.push(participants(f)[0].alternatives[0]);}],
 ['wrong seed',f=>{inventory(f).targets[0].alternatives[0].nodeIds[0]='wrong';participants(f)[0].alternatives[0].nodeIds[0]='wrong';}],
 ['invented shared root',f=>f.context.reviews[0].sharedRootIds=['fake']],
 ['unavailable with paths',f=>{inventory(f).status='unavailable';for(const a of participants(f))a.pathStatus='unavailable';}]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(policy(f).status,'invalid-evidence');});
