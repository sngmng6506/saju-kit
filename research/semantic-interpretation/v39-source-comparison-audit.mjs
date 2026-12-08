import assert from 'node:assert/strict';
import {observeSourceComparison} from './source-comparison-v1.mjs';
const n={charts:0,restricted:0,actors:0,edges:0,sharedEdges:0,routes:0,linked:0,outside:0,seasonalContexts:0,maskLoss:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},input={birth,birthBasis:'verified-chart'};
 const r=observeSourceComparison(input);assert.equal(r.status,'diagnostic');const {balance,tendency,sanming,seasonal}=r.views;
 assert.deepEqual(r.actors.map(a=>a.actorId),balance.actors.map(a=>a.id));assert.deepEqual(r.edges.map(e=>e.edgeId),balance.actions.map(e=>e.id));
 const edges=new Map(r.edges.map(e=>[e.edgeId,e]));
 for(const e of r.edges){const a=sanming.actions.find(a=>a.edgeId===e.edgeId);assert.deepEqual(e.clauseRefs,a.clauseRefs);assert.deepEqual(e.roleRefs,balance.roles.flatMap(q=>q.contexts.filter(c=>c.edgeId===e.edgeId).map(c=>({role:q.role,orientation:c.orientation}))));assert.deepEqual(e.tendencyRefs,tendency.tendencies.flatMap(t=>[['incomingGenerationIds','supply'],['outgoingGenerationIds','drain'],['incomingControlIds','pressure'],['outgoingControlIds','control']].filter(([k])=>t[k].includes(e.edgeId)).map(([,orientation])=>({actorId:t.actorId,orientation}))));assert.equal(e.actualEffect,null);}
 assert.equal(r.routes.length,sanming.routeContexts.length);
 for(const [i,q] of r.routes.entries()){const a=sanming.routeContexts[i];assert.deepEqual([q.candidateId,q.ruleId,q.witnessId],[a.candidateId,a.ruleId,a.witnessId]);assert.equal(q.logicalConflict,null);for(const [j,b] of q.bindings.entries()){assert.equal(b.edgeId,a.bindings[j].edgeId);assert.equal(b.linked,b.edgeId!==null&&edges.has(b.edgeId));n[b.linked?'linked':'outside']++;}
 const s=seasonal.routes.find(x=>x.candidateId===q.candidateId&&x.ruleId===q.ruleId&&x.witnessId===q.witnessId);assert.deepEqual(q.seasonalContexts.map(c=>[c.scope,c.anchorId,c.groupId,c.completeGroupLostUnderMask]),(s?.contexts??[]).flatMap(c=>c.groups.map(g=>[c.scope,c.anchorId,g.groupId,g.completeGroupLostUnderMask])));assert.ok(q.seasonalContexts.every(c=>c.actualConflict===null));}
 assert.equal(r.summary.confirmedConflicts,null);n.charts++;n.actors+=r.actors.length;n.edges+=r.edges.length;n.sharedEdges+=r.summary.sharedObservationEdges;n.routes+=r.routes.length;n.seasonalContexts+=r.summary.seasonalContactContexts;n.maskLoss+=r.summary.maskLossContexts;
 const p=observeSourceComparison({...input,birthBasis:'provisional-chart'});assert.equal(p.status,'restricted');assert.deepEqual(p.edges,[]);n.restricted++;
}
assert.ok(n.sharedEdges>0&&n.seasonalContexts>0);console.log('V39_SOURCE_COMPARISON '+JSON.stringify(n));
