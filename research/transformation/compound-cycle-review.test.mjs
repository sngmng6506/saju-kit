import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCompoundCycles as review} from './compound-cycle-review.mjs';
import {createDependencyGraph} from '../../src/features/pattern/outcome-dependency-graph.js';
import {tracePressureDependencies} from '../../src/features/pattern/outcome-pressure-dependency.js';
import {reviewIntegratedTransformation} from './integrated-review.mjs';

const key=(...xs)=>JSON.stringify(xs);
const fixture=({seed=false,blocked=false,partial=false,endpoint=true}={})=>{
 const completeHour=!partial,status=partial?'partial':'diagnostic';
 const g=createDependencyGraph(),c=createDependencyGraph();
 const ps=['p','q','r'];
 for(const id of ps)g.node('pressure',id);
 for(const id of ['a>b','b>c','c>a']){g.node('action',id);c.node('action',id);}
 if(endpoint)for(const [a,b] of [['a>b','b>c'],['b>c','c>a'],['c>a','a>b']])c.link(c.node('action',a),c.node('action',b),'endpoint-continuation','generate-then-control');
 const path=(id,targetPressureId,dependencies,otherBlockers=[])=>({id,targetPressureId,dependencies,otherBlockers,effectConfirmed:null,neutralizationConfirmed:null});
 const paths=[path('pq','p',['q'],blocked?['other']:[]),path('qp','q',['p']),path('rp','r',['p'])];
 if(seed)paths.push(path('seed','p',[]));
 for(const p of paths){
  const n=g.node('route',p.id);
  g.link(n,g.node('pressure',p.targetPressureId),'route-target-pressure');
  for(const d of p.dependencies)g.link(n,g.node('pressure',d),'prerequisite-pressure');
 }
 g.link(g.node('action','a>b'),g.node('pressure','r'),'pressure-context','source');
 const closure=tracePressureDependencies(ps,paths);
 const ranks=new Map(closure.pressureRanks.map(x=>[x.id,x.rank])),pr=new Map(closure.pathRanks.map(x=>[x.id,x.rank]));
 for(const p of paths)p.structuralDependencyRank=pr.get(p.id)??null;
 const pressures=ps.map(id=>({id,effective:null,neutralizationConfirmed:null,candidatePathIds:paths.filter(p=>p.targetPressureId===id).map(p=>p.id),structuralDependencyRank:ranks.get(id)??null}));
 const native={version:'native',status,completeHour,selectionAuthority:false,effective:null,...g.finish()};
 const compound={status,completeHour,sourceId:'test',decisionAuthority:false,actualEffect:null,jointOperationState:'unresolved',coverageComplete:false,...c.finish(),nativeGraphRef:{owner:native.version,nodeCount:native.nodes.length,linkCount:native.links.length}};
 const pressure={status,completeHour,selectionAuthority:false,effective:null,neutralizationConfirmed:null,pressures,paths,unseededCycles:closure.unseededCycles,generation:[{edgeId:'a>b',effective:null,sourcePressureIds:['r'],targetPressureIds:[],otherBlockers:[],unresolvedPressureIds:ranks.has('r')?[]:['r'],state:ranks.has('r')?'conditional-structural-chain-observed':'pressure-prerequisites-unresolved'}]};
 return {compound,native,pressure};
};
test('endpoint cycle and seedless pressure cycle remain distinct',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.equal(r.endpointCycles.length,1);assert.deepEqual(r.unseededPressureCycles[0].pressureIds,['p','q']);assert.equal(r.pressures.every(p=>p.structuralRank===null),true);assert.equal(r.actualFeedback,null);assert.equal(r.actualRelief,null);});
test('external structural seed resolves least closure without proving actual relief',()=>{const r=review(fixture({seed:true}));assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.unseededPressureCycles,[]);assert.equal(r.endpointCycles.length,1);assert.deepEqual(r.pressures.map(p=>p.structuralRank),[0,1,1]);assert.ok(r.pressures.every(p=>p.actualRelief===null));assert.equal(r.generation[0].actualSupply,null);});
test('blocked path cannot form a viable seedless cycle',()=>{const r=review(fixture({blocked:true}));assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.unseededPressureCycles,[]);assert.ok(r.pressures.every(p=>p.structuralRank===null));});
test('acyclic endpoints do not eliminate circular pressure proof',()=>{const r=review(fixture({endpoint:false}));assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.endpointCycles,[]);assert.equal(r.unseededPressureCycles.length,1);});
test('partial coverage stays open even with structural seed',()=>{const r=review(fixture({seed:true,partial:true}));assert.equal(r.status,'partial',r.reason);assert.equal(r.coverageComplete,false);assert.equal(r.actualRelief,null);});
for(const [name,mutate] of [
 ['fake rank',f=>f.pressure.pressures[0].structuralDependencyRank=0],
 ['fake cycle',f=>f.pressure.unseededCycles=[]],
 ['missing path',f=>f.pressure.paths.pop()],
 ['wrong target',f=>f.pressure.paths[0].targetPressureId='r'],
 ['wrong dependency',f=>f.pressure.paths[0].dependencies=['r']],
 ['promoted effect',f=>f.pressure.paths[0].effectConfirmed=true],
 ['dropped generation pressure',f=>f.pressure.generation[0].sourcePressureIds=[]],
 ['promoted compound state',f=>f.compound.jointOperationState='supported']
])test(name+' rejected',()=>{const f=fixture();mutate(f);assert.equal(review(f).status,'invalid-evidence');});
const chart=(partial)=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,partial&&i===3?null:{stem:['갑','병','경','임'][i],branch:['인','오','신','자'][i],text:['갑인','병오','경신','임자'][i]}]))});
for(const partial of [false,true])test('native compound cycle report partial='+partial,()=>{const r=reviewIntegratedTransformation({saju:chart(partial)});assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));const n=r.stages.natalActions,c=n.compoundCycleReview;assert.equal(c.status,r.status);assert.equal(c.actualRelief,null);assert.equal(c.actualFeedback,null);assert.equal(c.coverageComplete,false);assert.ok(c.pressures.every(p=>p.actualRelief===null));if(!partial)assert.ok(c.endpointCycles.length>0);});
test('downstream pressure references a cycle without belonging to it',()=>{const r=review(fixture());assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.unseededPressureCycles[0].referencedDownstreamPressureIds,['r']);assert.deepEqual(r.generation[0].cycleIds,[]);assert.deepEqual(r.generation[0].downstreamCycleRefs,[r.unseededPressureCycles[0].id]);assert.equal(r.generation[0].actualSupply,null);});
