import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolAction,CROSS_SCHOOL_ACTION_VERSION,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_ACTION_VERSION,birthBasis:'verified-chart',mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour'};
test('24 charts: source closure and shared directed edge identity',()=>{
 let shared=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeCrossSchoolAction({...opts,birth});
 const a=new Set(r.identity.actors.map(a=>a.id)),e=new Map(r.edges.map(e=>[e.id,e])),rows=new Map(r.rows.map(r=>[r.id,r]));
 assert.equal(e.size,r.edges.length);assert.equal(rows.size,r.rows.length);
 for(const edge of r.edges){
 assert.equal(edge.id,JSON.stringify([edge.from,edge.to,edge.kind]));assert.ok(a.has(edge.from)&&a.has(edge.to));
 assert.ok(edge.recordIds.every(id=>rows.get(id).edgeIds.includes(edge.id)));
 if(edge.recordModules.length>1)shared++;
 }
 for(const row of r.rows){assert.ok(row.actorIds.every(id=>a.has(id)));assert.ok(row.edgeIds.every(id=>e.has(id)&&e.get(id).recordIds.includes(row.id)));assert.equal(row.actualEffect,null);}
 assert.equal(r.rows.filter(x=>x.module==='mangpai').length,r.modules.mangpai.candidates.length);
 assert.equal(r.rows.filter(x=>x.kind==='generation-path').length,r.modules.flow.base.base.paths.flatMap(p=>p.witnesses).length);
 }
 assert.ok(shared>0);
});
test('restricted and explicit conventions',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeCrossSchoolAction({...opts,birth,birthBasis:'provisional-chart'});
 assert.deepEqual(r.rows,[]);assert.deepEqual(r.edges,[]);assert.deepEqual(r.actorIndex,[]);
 assert.throws(()=>analyzeCrossSchoolAction({...opts,birth,partition:'bad'}));
});
