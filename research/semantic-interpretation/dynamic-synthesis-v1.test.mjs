import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeDynamicSynthesis,selectDynamicEvidence,analyzeDynamicTiming,DYNAMIC_SYNTHESIS_VERSION,DYNAMIC_TIMING_VERSION,DYNAMIC_CONTACT_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:DYNAMIC_SYNTHESIS_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,birthBasis:'verified-chart',kinshipConvention:'classical-male-chart',transitLayers:['seun','wolun'],targets:Array.from({length:12},(_,i)=>({y:2020+i,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}))};
test('60 charts x 12 frames: exact series and deduplicated evidence closure',()=>{
 let count=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeDynamicSynthesis({...opts,birth});
 for(const f of r.frames){
 const q=selectDynamicEvidence(r,{frameIndex:f.index});
 assert.deepEqual(q.rows,f.rows);assert.deepEqual(q.rows.map(x=>x.seriesId),r.base.frames[f.index].rows.map(x=>x.id));
 for(const [field,table] of [['contactIds','contacts'],['linkIds','links'],['groupIds','groups'],['pairIds','pairs'],['natalContactIds','natalContacts'],['palaceContactIds','palaceContacts']]){
 const ids=new Set(q.rows.flatMap(x=>x[field]));assert.deepEqual(new Set(q.evidence[table].map(x=>x.id)),ids);assert.equal(q.evidence[table].length,ids.size);
 }
 for(const row of q.rows){assert.equal(row.independentEvidence,false);assert.ok(q.series.some(s=>s.id===row.seriesId));if(row.family==='group'){assert.deepEqual(row.directActorIds,[]);assert.deepEqual(row.contextActorIds,[]);}count++;}
 }
 }
 assert.ok(count>0);
});
test('query intersection, preservation, restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeDynamicSynthesis({...opts,birth});
 assert.deepEqual(r.base,analyzeDynamicTiming({...opts,birth,policy:DYNAMIC_TIMING_VERSION}));
 for(const f of r.frames){
 const q=selectDynamicEvidence(r,{frameIndex:f.index,palaceId:'day-branch'});
 assert.deepEqual(q.rows,f.rows.filter(x=>[...x.directPalaceIds,...x.contextPalaceIds,...x.groupPalaceIds].includes('day-branch')));
 const row=q.rows[0];if(row){const selected=selectDynamicEvidence(r,{frameIndex:f.index,palaceId:'day-branch',seriesId:row.seriesId});assert.equal(selected.rows.length,1);selected.rows.length=0;assert.ok(f.rows.length);}
 }
 assert.throws(()=>selectDynamicEvidence(r,{frameIndex:-1}));assert.throws(()=>selectDynamicEvidence(r,{frameIndex:0,unknown:1}));
 const q=analyzeDynamicSynthesis({...opts,birth,birthBasis:'provisional-chart'});assert.ok(q.frames.every(f=>!f.rows.length));assert.deepEqual(selectDynamicEvidence(q,{frameIndex:0}).rows,[]);
});
