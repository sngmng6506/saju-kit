import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeShinsal,SHINSAL_VERSION} from '../../src/features/shinsal/index.js';
import {analyzeShinsalKnowledge,SHINSAL_KNOWLEDGE_VERSION} from '../../src/features/auxiliary/shinsal-knowledge-v1.js';
import {getSaju} from '../../src/core/calendar.js';
const run=(saju,birthBasis='verified-chart')=>analyzeShinsalKnowledge({saju,birthBasis,policy:SHINSAL_KNOWLEDGE_VERSION});
test('all original rules and observations retained, provenance resolves',()=>{
 for(let d=1;d<=12;d++){
  const saju=getSaju({y:2000,m:2,d,hh:12,mm:0}),a=run(saju),n=analyzeShinsal({saju,birthBasis:'verified-chart',policy:SHINSAL_VERSION});
  assert.deepEqual(a.rules.map(({key,sourceIds,variantIds,scope,notes,theme,description,...r})=>r),n.rules);
  assert.deepEqual(a.observations.map(({observationId,ruleKey,theme,description,actualOutcome,...o})=>o),n.observations);
  const sourceIds=new Set(a.sources.map(s=>s.id)),ruleIds=new Set(a.rules.map(r=>r.key));
  assert.equal(ruleIds.size,a.rules.length);
  assert.ok(a.rules.every(r=>r.sourceIds.length&&[...r.sourceIds,...r.variantIds].every(id=>sourceIds.has(id))));
  assert.ok(a.observations.every(o=>ruleIds.has(o.ruleKey)&&o.actualOutcome===null));
  assert.deepEqual(a.targetGroups.flatMap(g=>g.observationIds).sort(),a.observations.map(o=>o.observationId).sort());
 }
});
test('shared year/day assignment groups one target without alias duplication',()=>{
 const p=s=>({stem:s[0],branch:s[1],text:s});
 const a=run({pillars:{year:p('정축'),month:p('병오'),day:p('신축'),hour:p('임진')}});
 const g=a.targetGroups.find(g=>g.symbol==='hwagae'&&g.target.position==='day');
 assert.equal(g.observationIds.length,2);assert.equal(g.independentConfirmation,null);
 assert.ok(a.observations.filter(o=>o.id==='nyeonsal').every(o=>o.aliases.includes('도화살')));
 assert.ok(a.observations.every(o=>o.id!=='dohwa'));
});
test('missing hour and provisional scope retained',()=>{
 const s=getSaju({y:2000,m:2,d:9}),a=run(s);
 assert.equal(a.status,'partial');assert.deepEqual(a.missingPositions,['hour']);
 assert.ok(a.observations.every(o=>o.target.position!=='hour'));
 const b=run(s,'provisional-chart');assert.equal(b.status,'unavailable');
 for(const k of ['rules','observations','targetGroups','sources'])assert.deepEqual(b[k],[]);
 assert.throws(()=>analyzeShinsalKnowledge({saju:s,birthBasis:'verified-chart'}));
});
