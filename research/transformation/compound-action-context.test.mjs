import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {reviewCompoundActionContext} from './compound-action-context.mjs';
import {createDependencyGraph} from '../../src/features/pattern/outcome-dependency-graph.js';

const key=(...xs)=>JSON.stringify(xs);
const fixture=()=>{
 const completeHour=true,status='diagnostic',sourceId='test';
 const occurrences=[['a','metal'],['b','water'],['c','wood']].map(([occurrenceId,element])=>({occurrenceId,element,layer:'visible'}));
 const actions=[['a','b','generate'],['b','c','generate'],['a','c','control']].map(([from,to,kind])=>({edgeId:from+'>'+to,from,to,kind,effective:null}));
 const pathId='mediation',scope={status,completeHour,decisionAuthority:false};
 const g=createDependencyGraph();
 for(const a of actions){
  const n=g.node('action',a.edgeId);
  g.link(n,g.node('occurrence',a.from),'participant','source');
  g.link(n,g.node('occurrence',a.to),'participant','target');
 }
 const route=g.node('route',pathId),pressure=g.node('pressure','a>c');
 g.link(g.node('action','a>c'),pressure,'control-pressure');
 g.link(route,pressure,'route-target-pressure');
 for(const id of ['a>b','b>c'])g.link(route,g.node('action',id),'required-leg');
 const gen=edgeId=>({edgeId,decisionAuthority:false,actualSupply:null,actualReception:null,actualBenefit:null,allocation:null});
 const ctrl=edgeId=>({edgeId,decisionAuthority:false,actualControl:null,actualRelief:null,actualResidualInjury:null});
 return {shared:{...scope,occurrences,actions},native:{version:'native',status,completeHour,selectionAuthority:false,effective:null,...g.finish()},unified:{...scope,sourceId,actualSupply:null,actualControl:null,actualRelief:null,allocation:null,generation:{actions:[gen('a>b'),gen('b>c')]},controls:{actions:[ctrl('a>c')]},dependencies:{...scope,sourceId,actualRelief:null,allocation:null,coverageComplete:false,routes:[{pathId,edgeId:'a>c',kind:'mediation',requiredLegIds:['a>b','b>c'],actualRelief:null}]}}};
};
test('typed compound graph preserves distinct chain and relief references',()=>{
 const f=fixture(),before=structuredClone(f),r=reviewCompoundActionContext(f);
 assert.equal(r.status,'diagnostic',r.reason);
 assert.deepEqual(r.chains,[{from:'a>b',to:'b>c',via:'b',kind:'generate-then-generate',semantics:'shared-endpoint-not-causal-prerequisite',actualEffect:null}]);
 assert.equal(r.nodes.length,4);assert.equal(r.links.length,4);
 assert.equal(r.jointOperationState,'unresolved');assert.equal(r.actualEffect,null);
 assert.deepEqual(f,before);
});
for(const [name,mutate] of [
 ['foreign scenario',f=>f.unified.dependencies.sourceId='other'],
 ['missing action',f=>f.unified.generation.actions.pop()],
 ['missing participant',f=>f.native.links=f.native.links.filter(l=>!(l.kind==='participant'&&l.role==='source'))],
 ['missing native leg',f=>f.native.links=f.native.links.filter(l=>l.kind!=='required-leg')],
 ['missing route projection',f=>f.unified.dependencies.routes=[]],
 ['invalid node identity',f=>f.native.nodes[0].ref='other'],
 ['invalid relation',f=>f.shared.occurrences[0].element='fire'],
 ['actual effect promotion',f=>f.unified.generation.actions[0].actualSupply=true]
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(reviewCompoundActionContext(f).status,'invalid-evidence');});
const chart=(stems,branches,partial)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&k==='hour'?null:{stem:stems[i],branch:branches[i],text:stems[i]+branches[i]}]))});
for(const partial of [false,true])for(const [name,stems,branches] of [
 ['mixed-cycle',['갑','병','경','임'],['인','오','신','자']],
 ['two-mediators',['경','임','갑','계'],['신','자','인','해']],
 ['protection',['경','병','갑','무'],['신','오','인','진']],
 ['no-actions',['갑','을','갑','을'],['인','묘','인','묘']]
])test('native compound graph: '+name+' partial='+partial,()=>{
 const r=reviewIntegratedTransformation({saju:chart(stems,branches,partial)});
 assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
 const n=r.stages.natalActions,c=n.compoundActionContext;
 assert.equal(c.status,r.status);
 const native=n.nativeInteractionDependencies;
 assert.equal(c.nativeGraphRef.owner,native.version);
 assert.equal(c.nativeGraphRef.nodeCount,native.nodes.length);
 assert.equal(c.nativeGraphRef.linkCount,native.links.length);
 assert.ok(c.nodes.every(x=>native.nodes.some(y=>y.id===x.id)));
 assert.equal(c.actualEffect,null);assert.equal(c.jointOperationState,'unresolved');
 assert.deepEqual(c.nodes.filter(x=>x.kind==='action').map(x=>x.ref).sort(),[...n.recipientContext.actions,...n.controlContext.actions].map(x=>x.edgeId).sort());
 assert.deepEqual(c.routeBindings.map(x=>x.pathId).sort(),n.unifiedActionBaseline.dependencies.routes.map(x=>x.pathId).sort());
 assert.ok(c.chains.every(x=>x.actualEffect===null&&x.semantics==='shared-endpoint-not-causal-prerequisite'));
 if(name==='mixed-cycle')assert.ok(c.chains.some(x=>x.kind==='generate-then-control'));
 if(name==='no-actions')assert.deepEqual(c.nodes,[]);
 for(const q of n.reviews)for(const b of q.bindings.filter(x=>x.status==='bound'))assert.ok(c.nodes.some(x=>x.id===b.compoundActionRef.nodeId));
});
