import assert from 'node:assert/strict';
import {analyzeDomainExplanation,DOMAIN_EXPLANATION_VERSION,analyzeChartService,CHART_SERVICE_VERSION} from 'saju-kit/service';
import {projectReferenceRouteContext} from './v33-reference-route-context.mjs';
const counts={charts:0,ordinary:0,views:0,routes:0,bound:0,unbound:0,anchorRoles:0,relativeChanges:0,restricted:0};
for(const y of [1980,1990,2000,2010,2020])for(const m of [1,4,7,10])for(const hh of [0,6,12,18]){
 const birth={y,m,d:15,hh,mm:0},birthBasis='verified-chart';
 const {packet}=analyzeDomainExplanation({birth,birthBasis,policy:DOMAIN_EXPLANATION_VERSION});
 const reference=analyzeChartService({birth,birthBasis,include:['reference'],policy:CHART_SERVICE_VERSION}).modules.reference;
 const p=projectReferenceRouteContext(packet,reference);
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
assert.deepEqual(projectReferenceRouteContext(packet,reference).views,[]);counts.restricted++;
assert.ok(counts.ordinary>0&&counts.bound>0);
console.log('V33_REFERENCE '+JSON.stringify(counts));
