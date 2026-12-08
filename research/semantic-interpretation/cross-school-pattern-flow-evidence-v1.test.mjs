import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternFlowEvidence,PATTERN_FLOW_EVIDENCE_VERSION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
const opts={policy:PATTERN_FLOW_EVIDENCE_VERSION,convention:FLOW_ORIENTATION_CONVENTION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
test('48 charts: exact graph correspondence and pressure-bound rescue references',()=>{
 let links=0,edges=0,paths=0,rescues=0;
 for(let i=0;i<48;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternFlowEvidence({...opts,birth}),f=r.frames[0],p=r.pattern.frames[0],g=r.flow.frames[0],n=r.flow.base.base.base.base.base;
 const nodes=[...n.flow.nodes,...g.transitNodes],allEdges=[...n.flow.edges,...g.edges];
 const actors=new Map([...r.pattern.natalActors,...p.arrivals].map(a=>[a.id,a]));
 // Independent expected node key from the exact literal occurrence.
 const node=id=>{
 const a=actors.get(id);assert.ok(a);
 const k=a.scope==='transit'?'transit:'+a.transitLayer:a.position;
 const expected=a.layer==='visible'?k+':stem':k+':branch:'+a.element;
 assert.ok(nodes.some(n=>n.id===expected&&n.element===a.element));
 return expected;
 };
 assert.equal(f.links.length,p.candidates.flatMap(c=>c.rules.flatMap(q=>q.witnesses.filter(w=>w.scope==='arrival-assisted'))).length);
 for(const l of f.links){
 const c=p.candidates.find(c=>c.candidateId===l.candidateId),q=c.rules.find(q=>q.ruleId===l.ruleId),w=q.witnesses.find(w=>w.id===l.witnessId);
 assert.equal(l.independentEvidence,false);assert.deepEqual(l.requiredTransitLayers,w.requiredTransitLayers);links++;
 for(const [j,e] of l.edgeRefs.entries()){
 const a=w.edges[j];assert.equal(e.fromActorId,a.from);assert.equal(e.toActorId,a.to);assert.equal(e.kind,a.kind);
 const match=allEdges.find(x=>x.from===node(a.from)&&x.to===node(a.to)&&x.type===a.kind);
 assert.equal(e.graphEdgeId,match?.id??null);if(match)edges++;
 }
 const gen=l.edgeRefs.filter(e=>e.kind==='generate'&&e.graphEdgeId).map(e=>e.graphEdgeId);
 assert.deepEqual([...l.pathIds].sort(),g.newPaths.filter(p=>p.edgeIds.some(id=>gen.includes(id))).map(p=>p.id).sort());paths+=l.pathIds.length;
 if(q.kind!=='rescue'){assert.deepEqual(l.remedyRefs,[]);continue;}
 const t=c.rules.find(x=>x.ruleId===q.threatRuleId).witnesses.find(x=>x.id===w.threatWitnessId);
 const pressureIds=t.edges.filter(e=>e.kind==='control').flatMap(e=>allEdges.filter(x=>x.from===node(e.from)&&x.to===node(e.to)&&x.type==='control').map(x=>x.id));
 const expected=w.roles.helper?g.remedies.filter(a=>pressureIds.includes(a.pressureEdgeId)&&a.helperNodeId===node(w.roles.helper)&&a.edgeIds.every(id=>id===a.pressureEdgeId||l.edgeRefs.some(e=>e.graphEdgeId===id))):[];
 assert.deepEqual(l.remedyRefs.map(x=>x.remedyId).sort(),expected.map(x=>x.id).sort());rescues+=expected.length;
 }
 }
 assert.ok(links>0&&edges>0&&paths>0);
 console.log('V50_PATTERN_FLOW '+JSON.stringify({links,edges,paths,rescues}));
});
test('restricted chart has no cross-module links',()=>{
 const r=analyzePatternFlowEvidence({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].links,[]);
});
