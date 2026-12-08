import assert from 'node:assert/strict';
import {analyzePalaceKinshipTemporal} from './palace-kinship-temporal-v1.mjs';
import {restoreUnifiedTemporal} from 'saju-kit/service';
const counts={charts:0,restricted:0,frames:0,contacts:0,signals:0,joint:0,palaceContacts:0,rescues:0,transitions:0,appeared:0,disappeared:0,retained:0,modified:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60},convention=i%2?'classical-female-chart':'classical-male-chart';
 const input={birth,birthBasis:'verified-chart',convention,kinshipConvention:convention,gender:i%2?'여':'남',targets:[{y:2025,m:3,d:8,hh:9,mm:17,timeBasis:'UTC+09:00'},{y:2026,m:9,d:23,hh:9,mm:17,timeBasis:'UTC+09:00'}]};
 const r=analyzePalaceKinshipTemporal(input),t=restoreUnifiedTemporal(r.natal.relations.functional.unified);
 for(const f of r.frames){const native=t.frames[f.frameIndex];counts.frames++;
  for(const [i,s] of f.sources.entries())for(const k of ['primary','alternatives'])for(const [j,q] of s[k].entries()){
   const role=r.natal.sources[i][k][j],ids=new Set(role.actorIds??[]);
   const indices=(xs)=> (xs??[]).flatMap((x,i)=>ids.has(x.actorId)?[i]:[]);
   const expected=native.temporalContext.rows.flatMap((row,i)=>[...indices(row.evidence.signals),...indices(row.evidence.contacts),...indices(row.evidence.participants)].length?[i]:[]);
   assert.deepEqual(q.contacts.map(c=>c.rowIndex),expected);
   for(const c of q.contacts){const row=native.temporalContext.rows[c.rowIndex];assert.equal(c.featureId,native.features.find(x=>x.rowIndex===c.rowIndex).id);assert.deepEqual(c.layers,row.layers);assert.deepEqual(c.signalIndices,indices(row.evidence.signals));assert.deepEqual(c.contactIndices,indices(row.evidence.contacts));assert.deepEqual(c.participantIndices,indices(row.evidence.participants));assert.equal(c.actualImpact,null);counts.contacts++;counts.signals+=c.signalIndices.length;counts.joint+=Number(c.layers.length>1);}
   assert.equal(q.selected,null);counts.palaceContacts+=q.palaceContacts.length;counts.rescues+=q.rescueIds.length;
  }
 }
 for(const d of r.transitions){counts.transitions++;for(const [i,s] of d.sources.entries())for(const k of ['primary','alternatives'])for(const [j,q] of s[k].entries()){
  if(q.status!=='diagnostic'){assert.deepEqual(q.retained,[]);continue;}
  const a=r.frames[d.fromIndex].sources[i][k][j].contacts.map(x=>x.featureId),b=r.frames[d.toIndex].sources[i][k][j].contacts.map(x=>x.featureId);
  assert.deepEqual(q.appeared,b.filter(id=>!a.includes(id)));assert.deepEqual(q.disappeared,a.filter(id=>!b.includes(id)));assert.deepEqual(q.retained,a.filter(id=>b.includes(id)));assert.ok(q.modified.every(id=>q.retained.includes(id)));for(const m of ['appeared','disappeared','retained','modified'])counts[m]+=q[m].length;
 }}
 counts.charts++;
 const x=analyzePalaceKinshipTemporal({...input,birthBasis:'provisional-chart'});assert.deepEqual(x.frames,[]);assert.deepEqual(x.transitions,[]);counts.restricted++;
}
assert.ok(counts.contacts>0&&counts.appeared>0);
console.log('V38_KINSHIP_TEMPORAL '+JSON.stringify(counts));
