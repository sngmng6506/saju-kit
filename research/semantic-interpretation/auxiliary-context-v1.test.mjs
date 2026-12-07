import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeAuxiliaryContext,AUXILIARY_CONTEXT_VERSION} from '../../src/features/auxiliary/auxiliary-context-v1.js';
import {analyzeShinsalKnowledge,SHINSAL_KNOWLEDGE_VERSION} from '../../src/features/auxiliary/shinsal-knowledge-v1.js';
const saju=getSaju({y:2000,m:1,d:3,hh:14,mm:0});
const run=(s=saju,extra={})=>analyzeAuxiliaryContext({saju:s,birthBasis:'verified-chart',policy:AUXILIARY_CONTEXT_VERSION,...extra});
test('exact group and life-stage links preserve native observations and field scope',()=>{
 const a=run(),actors=new Map(a.actors.map(x=>[x.id,x])),groups=new Map(a.shinsal.targetGroups.map(x=>[x.id,x])),cells=new Map(a.stages.references.flatMap(r=>r.relations).map(x=>[x.id,x]));
 assert.deepEqual(a.shinsal,analyzeShinsalKnowledge({saju,birthBasis:'verified-chart',policy:SHINSAL_KNOWLEDGE_VERSION}));
 assert.equal(a.links.length,groups.size);
 for(const l of a.links){
  const g=groups.get(l.groupId);assert.equal(g.target.position,l.position);
  assert.ok(l.actorIds.every(id=>actors.get(id).position===l.position));
  if(l.field==='branch')assert.ok(l.actorIds.every(id=>actors.get(id).layer==='hidden'));
  assert.ok(l.stageCellIds.every(id=>cells.get(id).targetPosition===l.position));
  assert.equal(l.effective,null);
 }
 assert.deepEqual(a.palaces.flatMap(p=>p.groupIds).sort(),[...groups.keys()].sort());
});
test('source-specific kinship links preserve alternatives and separate palace roles from occupants',()=>{
 for(const convention of ['classical-male-chart','classical-female-chart']){
  const a=run(saju,{convention});assert.ok(a.kinship.length);assert.ok(a.links.length);
  for(const l of a.links)for(const k of l.kinship){
   const s=a.kinship.find(x=>x.sourceId===k.sourceId);
   assert.deepEqual(k.palaceRoles,s.palaces.find(p=>p.position===l.position).roles);
   for(const [ids,rows] of [[k.coLocatedPrimaryRoleIds,s.primary],[k.coLocatedAlternativeRoleIds,s.alternatives]])for(const id of ids)assert.ok(rows.find(r=>r.id===id).actorIds.some(x=>l.actorIds.includes(x)));
   assert.ok(s.alternatives.every(r=>r.selected===null&&r.effective===null));
  }
 }
 assert.deepEqual(run().kinship,[]);
});
test('partial and restricted charts cannot expose missing or provisional observations',()=>{
 const a=run(getSaju({y:2000,m:1,d:3}));assert.equal(a.status,'partial');assert.equal(a.palaces[3].available,false);assert.deepEqual(a.palaces[3].groupIds,[]);assert.ok(a.links.every(l=>l.position!=='hour'));
 const b=run(saju,{birthBasis:'provisional-chart'});assert.equal(b.status,'restricted');for(const k of ['actors','palaces','links','kinship'])assert.deepEqual(b[k],[]);
 assert.throws(()=>run(saju,{convention:'invalid'}));
});
