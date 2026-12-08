import assert from 'node:assert/strict';
import {analyzeFlowExplanation,FLOW_EXPLANATION_VERSION,analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION} from 'saju-kit/service';
const counts={charts:0,restricted:0,routes:0,representativeLinks:0,pressureLinks:0,usefulActorMatches:0,palaceLinks:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const input={birth,birthBasis:'verified-chart'};
 const r=analyzeFlowExplanation({...input,policy:FLOW_EXPLANATION_VERSION});
 assert.deepEqual(r.unified,analyzeUnifiedExplanation({...input,policy:UNIFIED_EXPLANATION_VERSION}));
 const p=r.unified.natal.packet;
 const native=new Map(r.flow.edges.flatMap(e=>e.alternatives.map(a=>[a.id,a])));
 const actors=new Set(r.flow.occurrences.map(a=>a.id));
 assert.deepEqual(r.routeLinks.map(q=>q.routeId),p.routes.map(q=>q.id));
 for(const [i,q] of r.routeLinks.entries()){
  const route=p.routes[i],bound=new Set(Object.values(route.participants).map(a=>a?.id).filter(id=>actors.has(id)));
  assert.equal(q.state,route.state);assert.equal(q.kind,route.kind);assert.equal(q.effective,null);
  for(const ref of q.representativeRefs){const a=r.flow.groups[ref.groupIndex].representatives[ref.representativeIndex];const ids=[...new Set(a.occurrenceEdgeIds.flatMap(id=>[native.get(id).from,native.get(id).to]))];assert.deepEqual(ref.sharedActorIds,ids.filter(id=>bound.has(id)));counts.representativeLinks++;}
  for(const ref of q.pressureRefs)for(const id of ref.occurrenceEdgeIds){assert.ok(r.flow.pressureReviews[ref.index].threatAlternatives.includes(id));const a=native.get(id);assert.ok(bound.has(a.from)&&bound.has(a.to));counts.pressureLinks++;}
  counts.routes++;
 }
 assert.deepEqual(r.usefulContext.nativeUseful,p.judgment.useful);assert.deepEqual(r.usefulContext.nativeAssistant,p.judgment.assistant);assert.equal(r.usefulContext.actualSupport,null);
 counts.usefulActorMatches+=r.usefulContext.elementMatchedActorIds.length;
 for(const q of r.palaceContext){assert.ok(q.actorIds.every(id=>actors.has(id)));for(const id of q.routeIds)assert.ok(r.routeLinks.some(x=>x.routeId===id&&x.roles.some(a=>q.actorIds.includes(a.actorId))));counts.palaceLinks+=q.representativeRefs.length;}
 counts.charts++;
 const x=analyzeFlowExplanation({...input,birthBasis:'provisional-chart',policy:FLOW_EXPLANATION_VERSION});
 assert.equal(x.status,'restricted');assert.deepEqual(x.flow.edges,[]);assert.deepEqual(x.routeLinks,[]);assert.equal(x.usefulContext,null);counts.restricted++;
}
const partial=analyzeFlowExplanation({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart',policy:FLOW_EXPLANATION_VERSION});assert.equal(partial.status,'restricted');assert.deepEqual(partial.flow.edges,[]);
assert.ok(counts.routes>0&&counts.representativeLinks>0);
console.log('V37_FLOW_SERVICE '+JSON.stringify(counts));
