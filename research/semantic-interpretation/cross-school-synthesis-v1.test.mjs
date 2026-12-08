import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolSynthesis,selectCrossSchoolEvidence,CROSS_SCHOOL_SYNTHESIS_VERSION,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_SYNTHESIS_VERSION,birthBasis:'verified-chart',mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION};
test('12 charts: full natal source resolution and focused closure',()=>{
 for(let i=0;i<12;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeCrossSchoolSynthesis({...opts,birth});
 const all=selectCrossSchoolEvidence(r);
 assert.equal(all.records.length,r.natal.action.rows.length+r.natal.symbolic.rows.length);
 const q=selectCrossSchoolEvidence(r,{actorId:'visible:day',includeContext:true});
 const ns=new Set(q.evidence.actors.map(x=>x.id));
 for(const {row,source} of q.records){assert.ok(source);assert.ok(row.actorIds.includes('visible:day')||row.contextActorIds.includes('visible:day'));assert.ok([...row.actorIds,...row.contextActorIds].every(id=>ns.has(id)));}
 for(const e of q.evidence.edges)assert.ok(ns.has(e.from)&&ns.has(e.to));
 }
});
test('temporal source lookup and restricted input',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0},r=analyzeCrossSchoolSynthesis({...opts,birth,transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 const q=selectCrossSchoolEvidence(r,{frameIndex:0,transitLayer:'seun'});
 assert.equal(q.records.length,r.timeline.frames[0].rows.filter(x=>x.required.some(l=>l.layer==='seun')).length);
 assert.ok(q.records.every(x=>x.source.id===x.row.sourceId));assert.throws(()=>selectCrossSchoolEvidence(r,{frameIndex:0,actorId:'visible:day'}));
 const restricted=analyzeCrossSchoolSynthesis({...opts,birth,birthBasis:'provisional-chart'});
 assert.deepEqual(selectCrossSchoolEvidence(restricted).records,[]);
});
