import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolReview,reviewCrossSchoolSelection,CROSS_SCHOOL_REVIEW_VERSION,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_REVIEW_VERSION,birthBasis:'verified-chart',mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION};
test('24 charts: shared edge and role difference oracle',()=>{
 let reviewed=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeCrossSchoolReview({...opts,birth});
 assert.deepEqual(r.edges.map(e=>e.edgeId),r.action.edges.filter(e=>e.refs.length>1).map(e=>e.id));
 for(const e of r.edges){assert.equal(e.judgmentConflict,null);assert.equal(e.independentEvidence,false);}
 for(const a of r.actorReviews){
 assert.deepEqual(a.actionRecordIds,r.action.rows.filter(x=>x.actorIds.includes(a.actorId)).map(x=>x.id));
 assert.deepEqual(a.symbolicRecordIds,r.symbolic.rows.filter(x=>x.actorIds.includes(a.actorId)).map(x=>x.id));
 for(const d of a.roleDifferences){assert.notEqual(d.mangpaiRole,d.bodyUseRole);assert.equal(d.conflictConfirmed,null);}
 }
 const cs=r.action.modules.mangpai.candidates;
 if(cs.length){
 const q=reviewCrossSchoolSelection(r,{policy:opts.policy,mangpaiCandidateIds:cs.map(c=>c.id)});
 const roles=new Map();
 for(const c of cs)for(const a of c.assignments){if(!roles.has(a.actorId))roles.set(a.actorId,new Set());roles.get(a.actorId).add(a.role);}
 assert.deepEqual(q.conflicts.map(c=>c.actorId).sort(),[...roles].filter(([,v])=>v.size>1).map(([id])=>id).sort());reviewed++;
 }
 }
 assert.ok(reviewed>0);
});
test('restricted and empty selection',()=>{
 const r=analyzeCrossSchoolReview({...opts,birth:{y:1990,m:3,d:10,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.deepEqual(r.actorReviews,[]);assert.deepEqual(r.edges,[]);assert.throws(()=>reviewCrossSchoolSelection(r,{policy:opts.policy,mangpaiCandidateIds:[]}));
});
