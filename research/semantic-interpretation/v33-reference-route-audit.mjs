import assert from 'node:assert/strict';
import {projectReferenceFunctionalContext} from './v33-reference-functional-context.mjs';
import {analyzeDomainExplanation,DOMAIN_EXPLANATION_VERSION,analyzeChartService,CHART_SERVICE_VERSION,analyzeMultiPerspectiveExplanation,MULTI_PERSPECTIVE_EXPLANATION_VERSION} from 'saju-kit/service';
import {projectReferenceRouteContext} from './v33-reference-route-context.mjs';
const functional={direct:0,contextual:0,actorRoleLinks:0,sharedRoots:0,sharedRootUses:0,crossIndexRows:0};
const counts={charts:0,ordinary:0,views:0,routes:0,bound:0,unbound:0,anchorRoles:0,relativeChanges:0,restricted:0};
for(const y of [1980,1990,2000,2010,2020])for(const m of [1,4,7,10])for(const hh of [0,6,12,18]){
 const birth={y,m,d:15,hh,mm:0},birthBasis='verified-chart';
 const {packet,compound,domainContext}=analyzeDomainExplanation({birth,birthBasis,policy:DOMAIN_EXPLANATION_VERSION});
 const reference=analyzeChartService({birth,birthBasis,include:['reference'],policy:CHART_SERVICE_VERSION}).modules.reference;
 const p=projectReferenceRouteContext(packet,reference);
 const f=projectReferenceFunctionalContext(packet,reference,p);
 const publicResult=analyzeMultiPerspectiveExplanation({birth,birthBasis,policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION});
 assert.deepEqual(publicResult,{version:MULTI_PERSPECTIVE_EXPLANATION_VERSION,packet,compound,domainContext,reference,routeContext:p,functionalContext:f});
 assert.equal(f.actualImpact,null);
 for(const v of f.views){
  if(!v.available)continue;
  const prior=p.views.find(x=>x.position===v.position),native=reference.views.find(x=>x.position===v.position);
  const c=v.context;
  for(const k of ['generationReceived','controlReceived','generationGiven','controlGiven','peer'])assert.deepEqual(c[k],native.observations.groups[k].map(a=>a.actorId));
  assert.deepEqual(c.roots,native.observations.roots);
  assert.deepEqual(c.forceProfile,native.observations.forceProfile);
  assert.deepEqual(c.pathIds,native.observations.pathIds);
  for(const kind of ['direct','contextual']){
   const actual=Object.values(c.routeGroups).flatMap(g=>g[kind]);
   const expected=prior.routes.filter(r=>Boolean(r.anchorRoles.length)===(kind==='direct')).map(r=>r.routeId);
   assert.deepEqual(new Set(actual),new Set(expected));assert.equal(actual.length,expected.length);
   functional[kind]+=actual.length;
  }
  for(const [k,g] of Object.entries(c.routeGroups))for(const id of [...g.direct,...g.contextual]){
   const row=prior.routes.find(r=>r.routeId===id);assert.equal(k,row.kind+':'+row.state);
  }
  const actual=Object.entries(c.actorGroups).flatMap(([relation,g])=>Object.entries(g).flatMap(([actorId,refs])=>refs.map(r=>JSON.stringify([relation,actorId,r.routeId,r.candidateId,r.role,r.kind,r.state]))));
  const expected=prior.routes.flatMap(r=>r.participants.filter(x=>x.status==='bound').map(x=>JSON.stringify([x.relation,x.actorId,r.routeId,r.candidateId,x.role,r.kind,r.state])));
  assert.deepEqual(actual.sort(),expected.sort());functional.actorRoleLinks+=actual.length;
 }
 for(const root of f.sharedRoots){const native=reference.graph.sharedRoots.find(r=>r.actorId===root.actorId);assert.deepEqual(root,native);assert.ok(root.uses.length>1);assert.equal(root.independentSupplyConfirmed,null);functional.sharedRoots++;functional.sharedRootUses+=root.uses.length;}
 assert.deepEqual(f.routeCrossIndex.map(r=>r.routeId),packet.routes.map(r=>r.id));
 for(const row of f.routeCrossIndex)for(const v of row.views){
  const native=p.views.find(x=>x.position===v.position).routes.find(x=>x.routeId===row.routeId);
  assert.deepEqual(v.anchorRoles,native.anchorRoles);assert.deepEqual(v.participantRelations,native.participants.map(({role,actorId,relation,relativeTenGod,canonicalTenGod,status})=>({role,actorId,relation,relativeTenGod,canonicalTenGod,status})));
  functional.crossIndexRows++;
 }
 counts.charts++;if(packet.status==='ordinary')counts.ordinary++;
 assert.equal(p.selectionAuthority,false);
 for(const v of p.views){
  if(!v.available)continue;
  counts.views++;
  const native=reference.views.find(x=>x.position===v.position);
  assert.deepEqual(v.routes.map(x=>x.routeId),packet.routes.map(x=>x.id));
  for(const [i,row] of v.routes.entries()){
   const r=packet.routes[i];counts.routes++;
   assert.equal(row.state,r.state);assert.equal(row.candidateId,r.candidateId);
   assert.deepEqual(row.participants.map(x=>[x.role,x.actorId]),Object.entries(r.participants??{}).filter(([,a])=>a?.id).map(([role,a])=>[role,a.id]));
   for(const x of row.participants){
    if(x.status==='unbound'){counts.unbound++;assert.ok(!reference.actors.some(a=>a.id===x.actorId));continue;}
    counts.bound++;
    if(x.actorId===v.anchorId){assert.equal(x.relation,'self');counts.anchorRoles++;}
    else {const matches=Object.entries(native.observations.groups).flatMap(([relation,g])=>g.filter(a=>a.actorId===x.actorId).map(a=>({relation,...a})));assert.equal(matches.length,1);assert.equal(x.relativeTenGod,matches[0].relativeTenGod);assert.equal(x.canonicalTenGod,matches[0].canonicalTenGod);assert.equal(x.relation,matches[0].relation);}
    if(v.position==='day')assert.equal(x.relativeTenGod,x.canonicalTenGod);
    if(x.relativeTenGod!==x.canonicalTenGod)counts.relativeChanges++;
   }
  }
 }
}
const birth={y:1990,m:5,d:15,hh:12,mm:0},birthBasis='provisional-chart';
const {packet}=analyzeDomainExplanation({birth,birthBasis,policy:DOMAIN_EXPLANATION_VERSION});
const reference=analyzeChartService({birth,birthBasis,include:['reference'],policy:CHART_SERVICE_VERSION}).modules.reference;
assert.deepEqual(projectReferenceRouteContext(packet,reference).views,[]);assert.deepEqual(projectReferenceFunctionalContext(packet,reference,projectReferenceRouteContext(packet,reference)).views,[]);counts.restricted++;
const restricted=analyzeMultiPerspectiveExplanation({birth,birthBasis,policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION});
assert.deepEqual(restricted.routeContext.views,[]);
assert.deepEqual(restricted.functionalContext.views,[]);
const verified={birth,birthBasis:'verified-chart',policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION};
const subset=analyzeMultiPerspectiveExplanation({...verified,referencePositions:['year','hour']});
assert.deepEqual(subset.routeContext.views.map(v=>v.position),['year','hour']);
assert.ok(subset.functionalContext.sharedRoots.every(r=>r.uses.every(u=>['visible:year','visible:hour'].includes(u.anchorId))));
for(const input of [{...verified,policy:DOMAIN_EXPLANATION_VERSION},{...verified,target:{}},{...verified,referencePositions:[]},{...verified,referencePositions:['day','day']}])assert.throws(()=>analyzeMultiPerspectiveExplanation(input));
assert.ok(counts.ordinary>0&&counts.bound>0);
console.log('V33_REFERENCE '+JSON.stringify({counts,functional}));
