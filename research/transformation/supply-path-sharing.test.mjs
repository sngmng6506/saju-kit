import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewSupplyPathSharing as review} from './supply-path-sharing.mjs';
const key=(...xs)=>JSON.stringify(xs);
const path=(rootId,seedNodeId,nodeIds,linkIds)=>({rootId,seedNodeId,nodeIds,linkIds,requiredAssumptions:[key('slot-retained',rootId),key('root-access',seedNodeId,rootId),...linkIds.map(id=>key('supply-operation',id))]});
const fixture=()=>{
 const scope={status:'diagnostic',completeHour:true,selectionAuthority:false,effective:null,actualReplenishmentState:'unresolved'};
 const nodes=[{id:'a',rootIds:['r1']},{id:'b',rootIds:[]},{id:'c',rootIds:[]},{id:'d',rootIds:['r2']}];
 const links=[['ab','a','b'],['bc','b','c'],['dc','d','c']].map(([id,from,to])=>({id,from,to,kind:'generate',actualOperationState:'unresolved'}));
 const alternatives=[path('r1','a',['a','b'],['ab']),path('r1','a',['a','b','c'],['ab','bc']),path('r2','d',['d','c'],['dc'])];
 const targets=[{targetId:'b',alternatives:[alternatives[0]],distinctRootIds:['r1'],structurallyReachable:true,actualReplenishmentState:'unresolved'},{targetId:'c',alternatives:alternatives.slice(1),distinctRootIds:['r1','r2'],structurallyReachable:true,actualReplenishmentState:'unresolved'}];
 const variables=[...new Set(alternatives.flatMap(a=>a.requiredAssumptions))].map(id=>({id,value:null}));
 return {replenishment:{...scope,nodes,links,targets:['b','c'],network:{...scope,variables,pathAnalysis:{status:'diagnostic',targets}}}};
};
test('shared root and link are each represented once',()=>{const f=fixture(),before=structuredClone(f),r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.roots.length,2);assert.deepEqual(r.roots.find(x=>x.rootId==='r1').targetIds,['b','c']);assert.equal(r.links.find(x=>x.linkId==='ab').pathCount,2);assert.equal(r.actualSupply,null);assert.deepEqual(f,before);});
test('mandatory dependencies differ from alternative roots',()=>{const r=review(fixture());assert.deepEqual(r.targets[0].mandatoryRootIds,['r1']);assert.deepEqual(r.targets[0].mandatoryLinkIds,['ab']);assert.deepEqual(r.targets[1].mandatoryRootIds,[]);assert.deepEqual(r.targets[1].mandatoryLinkIds,[]);});
test('unreachable is not vacuous mandatory dependency',()=>{const f=fixture(),row=f.replenishment.network.pathAnalysis.targets[1];row.alternatives=[];row.distinctRootIds=[];row.structurallyReachable=false;const r=review(f);assert.equal(r.status,'diagnostic');assert.deepEqual(r.targets[1].mandatoryRootIds,[]);assert.equal(r.targets[1].structurallyReachable,false);});
for(const status of ['partial','unavailable'])test(status+' preserves unknown frontier',()=>{const f=fixture(),r=f.replenishment,n=r.network;n.pathAnalysis={status,targets:[]};if(status==='partial'){r.completeHour=n.completeHour=false;r.status=n.status='partial';}const out=review(f);assert.equal(out.status,r.status);assert.equal(out.pathStatus,status);assert.equal(out.pathCoverageComplete,false);assert.deepEqual(out.roots,[]);});
for(const [name,mutate] of [
 ['wrong seed',r=>r.network.pathAnalysis.targets[0].alternatives[0].rootId='r2'],
 ['wrong link',r=>r.network.pathAnalysis.targets[0].alternatives[0].linkIds=['dc']],
 ['missing premise',r=>r.network.pathAnalysis.targets[0].alternatives[0].requiredAssumptions.pop()],
 ['missing variable',r=>r.network.variables.pop()],
 ['duplicate path',r=>r.network.pathAnalysis.targets[0].alternatives.push(r.network.pathAnalysis.targets[0].alternatives[0])],
 ['wrong root summary',r=>r.network.pathAnalysis.targets[0].distinctRootIds=[]],
 ['missing target',r=>r.network.pathAnalysis.targets.pop()],
 ['actual operation promoted',r=>r.links[0].actualOperationState='supported'],
 ['actual supply promoted',r=>r.network.actualReplenishmentState='supported'],
 ['truncated frontier',r=>r.network.pathAnalysis.status='unavailable']
])test(name+' rejected',()=>{const f=fixture();mutate(f.replenishment);assert.equal(review(f).status,'invalid-evidence');});
