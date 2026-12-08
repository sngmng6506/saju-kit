import assert from 'node:assert/strict';
import {analyzePalaceKinshipFunctional} from './palace-kinship-functional-v1.mjs';
const counts={charts:0,restricted:0,sourceRows:0,roles:0,alternatives:0,occurrences:0,inPalace:0,outside:0,unbound:0,routeRefs:0,edgeRefs:0,recoveryRefs:0,tensionRefs:0,contrasts:0,different:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},convention=i%2?'classical-female-chart':'classical-male-chart';
 const input={birth,birthBasis:'verified-chart',convention,kinshipConvention:convention};
 const r=analyzePalaceKinshipFunctional(input),rel=r.relations,p=rel.functional.unified.natal.packet;
 assert.equal(r.kinshipStatus,'source-context');assert.equal(r.actualFamily,null);
 for(const s of r.sources){
  const n=p.auxiliary.kinship.find(x=>x.sourceId===s.sourceId);assert.ok(n);
  for(const scope of ['primary','alternatives']){
   assert.deepEqual(s[scope].map(q=>q.roleId),n[scope].map(q=>q.id));
   for(const q of s[scope]){
    const row=n[scope].find(x=>x.id===q.roleId);assert.deepEqual(q.actorIds,row.actorIds);assert.equal(q.condition,row.condition);assert.equal(q.selected,null);
    assert.deepEqual(q.palacePositions,n.palaces.filter(x=>x.roles.includes(q.role)).map(x=>x.position));
    assert.deepEqual(q.occurrences.map(a=>a.actorId),row.actorIds??[]);
    for(const a of q.occurrences){
     const pos=rel.functional.palaces.find(x=>x.actorIds.includes(a.actorId))?.position??null;
     assert.equal(a.position,pos);assert.equal(a.placement,pos===null?'unbound':q.palacePositions.includes(pos)?'in-symbolic-palace':'outside-symbolic-palace');
     const expected=p.routes.filter(x=>Object.values(x.participants??{}).some(y=>y?.id===a.actorId));
     assert.deepEqual(a.routeRefs.map(x=>x.routeId),expected.map(x=>x.id));
     for(const x of a.routeRefs){const native=expected.find(y=>y.id===x.routeId);assert.equal(x.state,native.state);assert.deepEqual(x.roles,Object.entries(native.participants).filter(([,v])=>v?.id===a.actorId).map(([k])=>k));const b=rel.routeBindings.find(y=>y.routeId===x.routeId);assert.deepEqual(x.edgeRefs,b.bindings.flatMap((e,j)=>e.from===a.actorId||e.to===a.actorId?[j]:[]));counts.edgeRefs+=x.edgeRefs.length;counts.routeRefs++;}
     counts.occurrences++;counts[a.placement==='unbound'?'unbound':a.placement==='in-symbolic-palace'?'inPalace':'outside']++;
    }
    const ids=new Set(q.occurrences.flatMap(a=>a.routeRefs.map(x=>x.routeId)));
    assert.deepEqual(q.recoveryRefs,rel.recoveries.flatMap((x,j)=>ids.has(x.threatId)||ids.has(x.recoveryId)?[j]:[]));
    assert.deepEqual(q.tensionRefs,rel.tensions.flatMap((x,j)=>q.actorIds?.includes(x.actorId)?[j]:[]));
    counts.recoveryRefs+=q.recoveryRefs.length;counts.tensionRefs+=q.tensionRefs.length;counts.roles++;counts.alternatives+=Number(scope==='alternatives');
   }
  }
  counts.sourceRows++;
 }
 for(const c of r.contrasts){const a=r.sources.find(s=>s.sourceId===c.leftSourceId).primary.find(x=>x.roleId===c.leftRoleId),b=r.sources.find(s=>s.sourceId===c.rightSourceId).primary.find(x=>x.roleId===c.rightRoleId);assert.deepEqual(c.sharedActorIds,a.actorIds===null||b.actorIds===null?null:a.actorIds.filter(id=>b.actorIds.includes(id)));assert.equal(c.selection,null);counts.contrasts++;counts.different+=Number(!!(c.leftOnlyActorIds?.length||c.rightOnlyActorIds?.length));}
 counts.charts++;
 const x=analyzePalaceKinshipFunctional({...input,birthBasis:'provisional-chart'});assert.deepEqual(x.sources,[]);assert.deepEqual(x.contrasts,[]);counts.restricted++;
}
const x=analyzePalaceKinshipFunctional({birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'verified-chart'});assert.equal(x.kinshipStatus,'convention-required');assert.deepEqual(x.sources,[]);
assert.ok(counts.routeRefs>0&&counts.contrasts>0&&counts.alternatives>0);
console.log('V38_KINSHIP_FUNCTIONAL '+JSON.stringify(counts));
