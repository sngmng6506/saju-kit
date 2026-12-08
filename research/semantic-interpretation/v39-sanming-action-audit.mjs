import assert from 'node:assert/strict';
import {observeSanmingActionContext} from './sanming-action-context-v1.mjs';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const n={charts:0,restricted:0,actions:0,visible:0,hidden:0,clauseRefs:0,modeledPredicates:0,directSupported:0,combinedSupported:0,routes:0,bindings:0,unbound:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},input={birth,birthBasis:'verified-chart'};
 const r=observeSanmingActionContext(input),b=prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true}),p=b.bundle.compoundEvidence,m=p.efficacyReview.mechanismReview;
 assert.equal(r.status,'diagnostic');assert.equal(r.clauses.length,25);assert.deepEqual(r.actions.map(a=>a.edgeId),m.groundedSupply.actions.map(a=>a.edgeId));
 const by=new Map(r.actions.map(a=>[a.edgeId,a]));
 for(const a of r.actions){const native=m.actionSynthesis.actions.find(x=>x.edgeId===a.edgeId);assert.deepEqual(a.native,native??null);assert.equal(a.clauseRefs.length,a.kind==='generate'?3:2);assert.equal(a.actualEffect,null);n.actions++;n.clauseRefs+=a.clauseRefs.length;n[native?'visible':'hidden']++;if(native){assert.equal(native.actualEffect.state,'unresolved');n.modeledPredicates+=native.clauses.filter(c=>c.modeledPredicateState==='supported').length;n.directSupported+=Number(native.direct.state==='supported');n.combinedSupported+=Number(native.combined.state==='supported');}}
 const raw=p.reviews.filter(q=>q.status!=='out-of-scope').flatMap(q=>q.rules.flatMap(rule=>rule.witnesses.map(w=>({q,rule,w}))));
 assert.equal(r.routeContexts.length,raw.length);
 for(const [i,x] of r.routeContexts.entries()){const {q,rule,w}=raw[i];assert.deepEqual([x.candidateId,x.ruleId,x.witnessId],[q.candidateId,rule.id,w.id]);const expected=[...w.edges.map(e=>[e,'mandatory',null]),...(w.anchorBindings??[]).filter(a=>a.edge).map(a=>[a.edge,'anchor-alternative',a.anchorId])];assert.equal(x.bindings.length,expected.length);for(const [j,z] of x.bindings.entries()){const [e,scope,anchorId]=expected[j];assert.deepEqual([z.from,z.to,z.kind,z.scope,z.anchorId],[e.from,e.to,e.kind,scope,anchorId]);const a=r.actions.find(a=>a.from===e.from&&a.to===e.to&&a.kind===e.kind);assert.equal(z.edgeId,a?.edgeId??null);assert.deepEqual(z.clauseRefs,a?.clauseRefs??[]);n.bindings++;n.unbound+=Number(!a);}n.routes++;}
 n.charts++;const x=observeSanmingActionContext({...input,birthBasis:'provisional-chart'});assert.deepEqual(x.actions,[]);assert.deepEqual(x.routeContexts,[]);n.restricted++;
}
assert.ok(n.visible>0&&n.hidden>0&&n.bindings>0);console.log('V39_SANMING '+JSON.stringify(n));
