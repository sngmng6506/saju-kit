import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewGenerationResourceContext as review} from './generation-resource-context.mjs';
const key=(...xs)=>JSON.stringify(xs);
const path=(rootId,seedNodeId,nodeIds,linkIds)=>({rootId,seedNodeId,nodeIds,linkIds,requiredAssumptions:[key('slot-retained',rootId),key('root-access',seedNodeId,rootId),...linkIds.map(id=>key('supply-operation',id))]});
const fixture=()=>{
 const scope={status:'diagnostic',completeHour:true,selectionAuthority:false,effective:null,actualReplenishmentState:'unresolved'};
 const nodes=[['a','wood','year',['r1']],['b','fire','month',['r2']],['c','fire','day',[]]].map(([id,element,p,rootIds])=>({id,element,rootIds,occurrenceIds:['visible:'+p]}));
 const links=[{id:'ab',from:'a',to:'b',kind:'generate',actualOperationState:'unresolved'},{id:'bc',from:'b',to:'c',kind:'peer',actualOperationState:'unresolved'}];
 const paths=[path('r1','a',['a'],[]),path('r2','b',['b'],[]),path('r1','a',['a','b'],['ab']),path('r2','b',['b','c'],['bc']),path('r1','a',['a','b','c'],['ab','bc'])];
 const targets=nodes.map(n=>{const alternatives=paths.filter(p=>p.nodeIds.at(-1)===n.id);return {targetId:n.id,alternatives,distinctRootIds:[...new Set(alternatives.map(p=>p.rootId))],structurallyReachable:!!alternatives.length,actualReplenishmentState:'unresolved'};});
 const variables=[...new Set(paths.flatMap(p=>p.requiredAssumptions))].map(id=>({id}));
 const edge=to=>({edgeId:'visible:year>visible:'+to,from:'visible:year',to:'visible:'+to,sourceElement:'wood',recipientElement:'fire',completeHour:true,selectionAuthority:false,effective:null,actualReceptionState:'unresolved',recipientCapacityState:'unresolved'});
 return {recipientContext:{status:'diagnostic',completeHour:true,decisionAuthority:false,actualCapacity:null,actions:[edge('month'),edge('day')]},replenishment:{...scope,nodes,links,targets:nodes.map(n=>n.id),network:{...scope,variables,pathAnalysis:{status:'diagnostic',targets}}},sourceId:'scenario',premises:[]};
};
const add=(f,id,state='supported')=>f.premises.push({id,state,sourceId:f.sourceId,ref:'fixture'});
const assume=(f,root,node)=>{add(f,key('slot-retained',root));add(f,key('root-access',node,root));};
test('baseline open and immutable inputs',()=>{const f=fixture(),before=structuredClone(f),r=review(f);assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(f,before);assert.ok(r.actions.every(a=>a.sourceAccess.state==='unresolved'&&a.recipientAccess.state==='unresolved'&&a.throughEdgeAccess.state==='unresolved'&&a.actualSupply===null&&a.actualReception===null&&a.allocation===null));});
test('recipient alternative is not evidence of source edge',()=>{const f=fixture();assume(f,'r2','b');const a=review(f).actions[0];assert.equal(a.recipientAccess.state,'supported');assert.equal(a.sourceAccess.state,'unresolved');assert.equal(a.throughEdgeAccess.state,'unresolved');});
test('root access plus link operation needed for exact edge',()=>{const f=fixture();assume(f,'r1','a');assert.equal(review(f).actions[0].sourceAccess.state,'supported');assert.equal(review(f).actions[0].throughEdgeAccess.state,'unresolved');add(f,key('supply-operation','ab'));const a=review(f).actions[0];assert.equal(a.throughEdgeAccess.state,'supported');assert.equal(a.actualSupply,null);assert.equal(a.throughEdgeAccess.alternatives.length,1);});
test('indirect route cannot establish unmodeled direct edge',()=>{const f=fixture();assume(f,'r1','a');add(f,key('supply-operation','ab'));add(f,key('supply-operation','bc'));const a=review(f).actions[1];assert.equal(a.recipientAccess.state,'supported');assert.equal(a.edgeCoverage,'outside-local-network');assert.equal(a.linkId,null);assert.equal(a.throughEdgeAccess.state,'unresolved');});
test('explicit opposition and conflict preserve signed states',()=>{const f=fixture();assume(f,'r1','a');add(f,key('supply-operation','ab'),'opposed');assert.equal(review(f).actions[0].throughEdgeAccess.state,'opposed');f.premises.at(-1).state='conflicting';assert.equal(review(f).actions[0].throughEdgeAccess.state,'conflicting');});
test('shared retention assumption keeps one identity',()=>{const f=fixture();assume(f,'r1','a');const a=review(f).actions[0];assert.equal(a.sourceAccess.alternatives[0].conditions[0],a.throughEdgeAccess.alternatives[0].conditions[0]);});
for(const status of ['partial','unavailable'])test(status+' frontier stays open',()=>{const f=fixture(),r=f.replenishment;r.network.pathAnalysis={status,targets:[]};if(status==='partial'){for(const x of [r,r.network,f.recipientContext]){x.status='partial';x.completeHour=false;}for(const e of f.recipientContext.actions)e.completeHour=false;}assume(f,'r1','a');const out=review(f);assert.equal(out.status,r.status,out.reason);assert.equal(out.pathStatus,status);assert.equal(out.pathCoverageComplete,false);assert.ok(out.actions.every(a=>a.throughEdgeAccess.state==='unresolved'));});
for(const [name,mutate] of [
 ['duplicate edge',f=>f.recipientContext.actions.push(f.recipientContext.actions[0])],
 ['foreign occurrence',f=>f.recipientContext.actions[0].to='visible:hour'],
 ['wrong element',f=>f.recipientContext.actions[0].sourceElement='earth'],
 ['promoted effect',f=>f.recipientContext.actions[0].actualReceptionState='supported'],
 ['duplicate occurrence',f=>f.replenishment.nodes[1].occurrenceIds.push('visible:year')],
 ['foreign premise',f=>add(f,'unregistered')],
 ['bad path gate',f=>f.replenishment.network.pathAnalysis.targets[1].alternatives[1].requiredAssumptions.pop()]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
