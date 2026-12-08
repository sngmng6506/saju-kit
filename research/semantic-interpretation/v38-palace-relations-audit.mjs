import assert from 'node:assert/strict';
import {analyzePalaceRelations} from './palace-relations-v1.mjs';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const counts={charts:0,restricted:0,pairs:0,edges:0,routes:0,bound:0,combinations:0,unresolved:0,aggregate:0,witnessOnly:0,emptyWitness:0,coParticipation:0,directedContexts:0,recoveries:0,tensions:0};

for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const input={birth,birthBasis:'verified-chart'},r=analyzePalaceRelations(input),p=r.functional.unified.natal.packet;
 const prepared=prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true});
 const witnesses=new Map(prepared.bundle.compoundEvidence.reviews.flatMap(q=>q.rules.flatMap(rule=>rule.witnesses.map(w=>[JSON.stringify([q.candidateId,rule.id,w.id]),w]))));
 const edges=new Map(r.edges.map(e=>[e.id,e])),routes=new Map(p.routes.map(q=>[q.id,q]));
 assert.equal(r.pairs.length,6);assert.equal(r.routeBindings.length,p.routes.length);
 for(const q of r.routeBindings){
  const route=routes.get(q.routeId),w=witnesses.get(JSON.stringify([route.candidateId,route.ruleId,route.witnessId]));assert.ok(w);
  assert.equal(q.state,route.state);assert.equal(q.kind,route.kind);assert.equal(q.bindings.length,w.edges.length);
  counts.routes++;counts.emptyWitness+=Number(!w.edges.length);
  for(const [i,b] of q.bindings.entries()){assert.deepEqual(b.nativeEdge,w.edges[i]);assert.equal(b.from,w.edges[i].from);assert.equal(b.to,w.edges[i].to);assert.equal(b.kind,w.edges[i].kind);if(b.status==='native-relation-bound'){const e=edges.get(b.edgeId);assert.equal(e.from,b.from);assert.equal(e.to,b.to);assert.equal(e.kind,b.kind);counts.bound++;}else if(b.status==='literal-combination-observed'){assert.equal(b.kind,'combine');counts.combinations++;}else if(b.status==='aggregate-or-other-unlocalized'){assert.ok(b.fromPosition===null||b.toPosition===null);counts.aggregate++;}else if(b.status==='native-witness-relation-only')counts.witnessOnly++;else counts.unresolved++;assert.equal(b.effective,null);}
 }
 for(const q of r.pairs){assert.deepEqual(q.leftToRightEdgeIds,r.edges.filter(e=>e.fromPosition===q.left&&e.toPosition===q.right).map(e=>e.id));assert.deepEqual(q.rightToLeftEdgeIds,r.edges.filter(e=>e.fromPosition===q.right&&e.toPosition===q.left).map(e=>e.id));for(const c of q.routeContexts){const b=r.routeBindings.find(x=>x.routeId===c.routeId);for(const j of c.bindingIndices){const x=b.bindings[j];assert.deepEqual([x.fromPosition,x.toPosition].sort(),[q.left,q.right].sort());assert.notEqual(x.status,'unresolved');}counts[c.bindingIndices.length?'directedContexts':'coParticipation']++;}counts.pairs++;}
 assert.deepEqual(r.recoveries.map(x=>x.recoveryId),p.recoveryLinks.filter(x=>x.status==='linked').map(x=>x.recoveryId));
 assert.equal(r.tensions.length,p.conflictReview.flatMap(c=>c.roleTensions).length);
 counts.recoveries+=r.recoveries.length;counts.tensions+=r.tensions.length;counts.edges+=r.edges.length;counts.charts++;
 const x=analyzePalaceRelations({...input,birthBasis:'provisional-chart'});assert.deepEqual(x.edges,[]);assert.deepEqual(x.pairs,[]);counts.restricted++;
}
assert.ok(counts.bound>0&&counts.directedContexts>0);
console.log('V38_RELATIONS '+JSON.stringify(counts));
