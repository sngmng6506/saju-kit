import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeCrossSchoolIdentity,bindCrossSchoolActor,CROSS_SCHOOL_IDENTITY_VERSION,analyzeMangpaiFoundation,MANGPAI_FOUNDATION_VERSION,MANGPAI_CONVENTION,analyzeImageryKnowledge,IMAGERY_KNOWLEDGE_VERSION,IMAGERY_CONVENTION} from 'saju-kit/service';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {getSaju} from '../../src/core/calendar.js';
const opts={policy:CROSS_SCHOOL_IDENTITY_VERSION,birthBasis:'verified-chart'};
test('60 charts: source identities and physical slot separation',()=>{
 for(let i=0;i<60;i++){
 const birth={y:1990+i%30,m:1+i%12,d:10+i%17,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeCrossSchoolIdentity({...opts,birth});
 const core=analyzeStemForceEvidence({saju:getSaju(birth)});
 assert.deepEqual(r.actors.map(a=>a.id).sort(),core.occurrences.map(a=>a.id).sort());
 for(const a of core.occurrences){const b=bindCrossSchoolActor(r,a);assert.equal(b.status,'bound');assert.equal(b.graphNodeId,a.graphNodeId);}
 const mangpai=analyzeMangpaiFoundation({birth,birthBasis:opts.birthBasis,policy:MANGPAI_FOUNDATION_VERSION,convention:MANGPAI_CONVENTION,partition:'day-hour'});
 const imagery=analyzeImageryKnowledge({birth,birthBasis:opts.birthBasis,policy:IMAGERY_KNOWLEDGE_VERSION,convention:IMAGERY_CONVENTION});
 for(const module of [mangpai,imagery])for(const a of module.actors)assert.equal(bindCrossSchoolActor(r,a).status,'bound');
 assert.deepEqual(r.graphNodes.flatMap(n=>n.actorIds).sort(),r.actors.map(a=>a.id).sort());
 for(const b of r.branches){assert.ok(!r.actors.some(a=>a.id===b.id));assert.ok(b.hiddenActorIds.every(id=>r.actors.some(a=>a.id===id&&a.layer==='hidden'&&a.position===b.position)));}
 }
});
test('mismatch, missing hour and restricted scope',()=>{
 const birth={y:1990,m:3,d:10,hh:null,mm:null},r=analyzeCrossSchoolIdentity({...opts,birth});
 const a=r.actors[0];assert.equal(bindCrossSchoolActor(r,{...a,stem:'invalid'}).status,'identity-mismatch');
 assert.equal(bindCrossSchoolActor(r,{id:'visible:hour'}).status,'unbound');
 assert.equal(r.slots.filter(s=>s.position==='hour').every(s=>!s.available&&!s.actorIds.length),true);
 const q=analyzeCrossSchoolIdentity({...opts,birth,birthBasis:'provisional-chart'});assert.deepEqual(q.actors,[]);assert.equal(bindCrossSchoolActor(q,a).status,'restricted');
});
