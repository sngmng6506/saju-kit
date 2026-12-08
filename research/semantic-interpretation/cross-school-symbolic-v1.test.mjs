import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolSymbolic,CROSS_SCHOOL_SYMBOLIC_VERSION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION} from 'saju-kit/service';
const opts={policy:CROSS_SCHOOL_SYMBOLIC_VERSION,birthBasis:'verified-chart',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION};
test('24 charts: distinct occurrence namespaces and symbolic closure',()=>{
 let virtualCount=0;
 for(let i=0;i<24;i++){
 const birth={y:1990+i%10,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0},r=analyzeCrossSchoolSymbolic({...opts,birth});
 const a=new Set(r.identity.actors.map(a=>a.id)),b=new Set(r.identity.branches.map(b=>b.id)),v=new Set(r.virtualTargets.map(t=>t.id)),rows=new Map(r.rows.map(x=>[x.id,x]));
 assert.equal(rows.size,r.rows.length);
 for(const id of v)assert.ok(!a.has(id)&&!b.has(id));
 for(const row of r.rows){
 assert.ok([...row.actorIds,...row.contextActorIds].every(id=>a.has(id)));
 assert.ok([...row.branchIds,...row.contextBranchIds].every(id=>b.has(id)));
 assert.ok(row.virtualTargetIds.every(id=>v.has(id)));
 if(row.kind==='target-witness'){assert.deepEqual(row.actorIds,[]);assert.deepEqual(row.branchIds,[]);virtualCount++;}
 assert.equal(row.actualEffect,null);
 }
 for(const [idx,direct,context] of [[r.actorIndex,'actorIds','contextActorIds'],[r.branchIndex,'branchIds','contextBranchIds']])for(const x of idx){
 assert.deepEqual(x.recordIds,r.rows.filter(row=>row[direct].includes(x.id)).map(row=>row.id));
 assert.deepEqual(x.contextRecordIds,r.rows.filter(row=>row[context].includes(x.id)).map(row=>row.id));
 }
 assert.equal(r.rows.filter(x=>x.kind==='composition').length,r.modules.imagery.compositions.length);
 assert.equal(r.rows.filter(x=>x.kind==='target-witness').length,r.modules.virtual.witnesses.length);
 for(const t of r.virtualTargets)assert.ok(t.filledBranchIds.every(id=>b.has(id)));
 }
 assert.ok(virtualCount>0);
});
test('restricted and explicit convention',()=>{
 const birth={y:1990,m:3,d:10,hh:12,mm:0};
 const r=analyzeCrossSchoolSymbolic({...opts,birth,birthBasis:'provisional-chart'});
 assert.deepEqual(r.rows,[]);assert.deepEqual(r.virtualTargets,[]);assert.deepEqual(r.actorIndex,[]);
 assert.throws(()=>analyzeCrossSchoolSymbolic({...opts,birth,palaceConvention:'bad'}));
});
