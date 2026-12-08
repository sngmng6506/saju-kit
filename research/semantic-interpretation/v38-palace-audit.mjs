import assert from 'node:assert/strict';
import {analyzePalaceFunctional} from './palace-functional-v1.mjs';
import {restoreUnifiedTemporal} from 'saju-kit/service';
const counts={charts:0,restricted:0,palaces:0,routes:0,objectives:0,kinship:0,frames:0,contacts:0,signals:0,newParticipants:0,unbound:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const convention=i%2?'classical-female-chart':'classical-male-chart';
 const input={birth,birthBasis:'verified-chart',gender:i%2?'여':'남',convention,kinshipConvention:convention,targets:[{y:2025,m:3,d:8,hh:9,mm:17,timeBasis:'UTC+09:00'},{y:2026,m:9,d:23,hh:9,mm:17,timeBasis:'UTC+09:00'}]};
 const r=analyzePalaceFunctional(input),p=r.unified.natal.packet,t=restoreUnifiedTemporal(r.unified);
 counts.charts++;counts.unbound+=r.unboundParticipants.length;
 for(const a of r.palaces){
  const ids=new Set(r.unified.natal.reference.actors.filter(x=>x.position===a.position).map(x=>x.id));
  assert.deepEqual(a.actorIds,[...ids]);
  const expected=p.routes.filter(x=>Object.values(x.participants??{}).some(q=>ids.has(q?.id)));
  assert.deepEqual(a.routes.map(x=>x.routeId),expected.map(x=>x.id));
  for(const q of a.routes){const native=expected.find(x=>x.id===q.routeId);assert.equal(q.state,native.state);assert.deepEqual(q.participants,Object.entries(native.participants).filter(([,x])=>ids.has(x?.id)).map(([role,x])=>({role,actorId:x.id})));assert.equal(q.effective,null);}
  assert.deepEqual(a.objectives.map(x=>x.objectiveId),p.objectives.filter(o=>o.actorIds.some(id=>ids.has(id))).map(o=>o.id));
  for(const k of a.kinship){const native=p.auxiliary.kinship.find(x=>x.sourceId===k.sourceId);assert.deepEqual(k.palaceRoles,native.palaces.find(x=>x.position===a.position)?.roles??[]);for(const role of [...k.primary,...k.alternatives]){const n=[...native.primary,...native.alternatives].find(x=>x.id===role.roleId);assert.deepEqual(role.actorIds,n.actorIds.filter(id=>ids.has(id)));counts.kinship++;}}
  counts.palaces++;counts.routes+=a.routes.length;counts.objectives+=a.objectives.length;
 }
 for(const f of r.frames){counts.frames++;const rows=t.frames[f.frameIndex].temporalContext.rows;for(const a of f.palaces){const ids=new Set(r.palaces.find(x=>x.position===a.position).actorIds);for(const q of a.contacts){const row=rows[q.rowIndex];assert.deepEqual(q.layers,row.layers);assert.deepEqual(q.signalIndices,(row.evidence.signals??[]).flatMap((s,j)=>ids.has(s.actorId)?[j]:[]));assert.deepEqual(q.contactIndices,(row.evidence.contacts??[]).flatMap((s,j)=>ids.has(s.actorId)?[j]:[]));assert.deepEqual(q.participantIndices,(row.evidence.participants??[]).flatMap((s,j)=>ids.has(s.actorId)?[j]:[]));counts.contacts++;counts.signals+=q.signalIndices.length;counts.newParticipants+=q.participantIndices.length;}}}
 const x=analyzePalaceFunctional({...input,birthBasis:'provisional-chart'});assert.deepEqual(x.palaces,[]);assert.deepEqual(x.frames,[]);counts.restricted++;
}
const x=analyzePalaceFunctional({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart'});assert.equal(x.status,'restricted');assert.deepEqual(x.palaces,[]);
assert.ok(counts.routes>0&&counts.contacts>0&&counts.kinship>0);
console.log('V38_PALACE '+JSON.stringify(counts));
