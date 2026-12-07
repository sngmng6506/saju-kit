import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeNatalContext} from '../../src/core/natal-context.js';
import {analyzeReferenceContext,REFERENCE_CONTEXT_VERSION} from '../../src/features/reference/reference-context-v1.js';
const run=saju=>analyzeReferenceContext({saju,policy:REFERENCE_CONTEXT_VERSION});
test('per-anchor roots preserve canonical occurrence identity and day month parity',()=>{
 const saju=getSaju({y:2000,m:2,d:9,hh:12,mm:0}),a=run(saju),n=analyzeNatalContext({saju});
 const ids=new Set(a.actors.map(x=>x.id));
 for(const r of a.references){
  const c=r.context;
  assert.deepEqual(c.roots.map(({actorId,...h})=>h),n.rootEvidence.find(x=>x.position===r.position).matches);
  assert.ok(c.roots.every(h=>ids.has(h.actorId)));
  const grouped=Object.values(c.groups).flat();
  assert.equal(new Set(grouped).size,a.actors.length-1);
  assert.ok(!grouped.includes(r.anchorId));
  assert.equal(c.effectiveStrength,null);
 }
 const day=a.references.find(r=>r.position==='day').context.month;
 assert.deepEqual(day.principalToAnchor,n.month.principalToDay);
 assert.equal(day.principalRelativeTenGod,n.month.principalTenGod);
});
test('partial chart does not convert unobserved root matches into false',()=>{
 const a=run(getSaju({y:2000,m:2,d:9}));
 assert.equal(a.references[3].context,null);
 for(const r of a.references.filter(r=>r.available))assert.ok(Object.values(r.context.rootPresence).every(v=>v===true||v===null));
});
test('same stem in different positions keeps separate context and exact root references',()=>{
 const p=text=>({stem:text[0],branch:text[1],text});
 const a=run({pillars:{year:p('갑자'),month:p('갑인'),day:p('갑진'),hour:p('갑오')}});
 assert.equal(a.references[0].context.rootPresence.ownPillar,false);
 assert.equal(a.references[1].context.rootPresence.ownPillar,true);
 assert.ok(a.references[0].context.groups.peer.includes('visible:month'));
 assert.ok(a.references[1].context.groups.peer.includes('visible:year'));
});
