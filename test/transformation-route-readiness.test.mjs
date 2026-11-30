import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationRouteReadiness} from '../scripts/lib/transformation-route-readiness.mjs';
import {analyzeRootDynamics} from '../src/core/root-dynamics.js';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=p=>reviewTransformationRouteReadiness(chartFromText(p));
const get=id=>{const c=data.find(x=>x.id===id);return run(c.pillars).candidates.find(x=>x.candidateId==='stem.combine:'+c.positions.join('-'));};
test('competition control has actual anchor and counter-control witnesses',()=>{
 const c=get('dt-01'),r=c.routes.find(x=>x.purposes.includes('pressure-control')&&x.nodeIds.join()==='month:branch:metal,month:stem');
 assert.ok(r);assert.equal(r.features.allActorsAnchored,true);assert.equal(r.features.allEdgesLocal,true);
 assert.ok(r.actors[0].anchorSlots.includes('branch:month'));
 assert.equal(r.effective,null);assert.equal(c.effectivePriority,null);
});
test('participant acting slot is not independent support',()=>{
 const c=get('dt-f04'),r=c.routes.find(x=>x.purposes.includes('pressure-control')&&x.nodeIds.join()==='month:stem,hour:stem');
 assert.ok(r);assert.equal(r.features.participantDependency,true);
 assert.ok(['opposed','conflicting'].includes(r.readiness));assert.equal(r.effective,null);
});
test('partial charts withhold comparison; unspecified targets have no routes',()=>{
 const r=run(['갑오','을미','갑인',null]);assert.equal(r.status,'partial');
 const q=r.candidates.find(c=>c.target===null);assert.ok(q);assert.equal(q.routes.length,0);
 assert.ok(r.candidates.flatMap(c=>c.comparisons).every(c=>c.featureDifferences===null&&c.priority===null));
});
test('original chart routes are deduplicated, traced, and comparable only for the same purpose and endpoint',()=>{
 let count=0,conflicts=0,shared=0;
 for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationRouteReadiness(saju),d=analyzeRootDynamics({saju});
  const edgeSet=new Set(d.edges.map(e=>JSON.stringify(e)));
  for(const c of r.candidates){
   assert.equal(c.transformation,null);assert.equal(c.effectivePriority,null);assert.equal(c.selectionAuthority,false);
   assert.equal(new Set(c.routes.map(x=>x.id)).size,c.routes.length);
   const byId=new Map(c.routes.map(x=>[x.id,x]));
   for(const x of c.routes){
    count++;assert.ok(x.edges.every(e=>edgeSet.has(JSON.stringify(e))));
    assert.equal(x.effective,null);assert.ok(x.actors.every(a=>a.incomingControl.every(e=>edgeSet.has(JSON.stringify(e)))));
    assert.equal(new Set(x.resources).size,x.resources.length);
    assert.equal(x.readiness,c.proof.judgments.find(j=>j.id===x.id).state);
    if(x.readiness==='conflicting')conflicts++;
   }
   for(const x of c.comparisons){
    const a=byId.get(x.left),b=byId.get(x.right);
    assert.ok(a.purposes.includes(x.purpose)&&b.purposes.includes(x.purpose));
    assert.equal(a.recipient.id,b.recipient.id);assert.equal(x.priority,null);
    assert.deepEqual(x.sharedResources,a.resources.filter(s=>b.resources.includes(s)));
   }
   for(const x of c.sharedResources){shared++;assert.ok(x.routeIds.length>1);assert.ok(x.routeIds.every(id=>byId.get(id).resources.includes(x.slot)));}
   assert.ok(c.proof.judgments.every(j=>j.effective===null));
  }
  assert.equal(JSON.stringify(saju),before);
 }
 assert.ok(count>0&&conflicts>0&&shared>0);
});
test('same input deterministic and caller cannot grant efficacy',()=>{
 const saju=chartFromText(['갑자','기축','갑진','병오']);
 const r=reviewTransformationRouteReadiness(saju);
 assert.deepEqual(reviewTransformationRouteReadiness({...saju,selectionAuthority:true}),r);
 assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);
});

test('screened caveats are subsets of raw contacts, and do not erase alternatives',()=>{
 let rawOnly=0;
 for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
  const r=run(p);
  for(const c of r.candidates)for(const x of c.routes){
   const f=x.features;
   assert.ok(!f.anchoredLocalActorControl||f.actorControlContact);
   assert.ok(!f.allAnchorsClashExposed||f.rootClashExposure);
   assert.ok(!f.participantDependency||f.participantContact);
   assert.ok(!f.substantialRecipientSupport||f.recipientSupport);
   if(f.actorControlContact&&!f.anchoredLocalActorControl)rawOnly++;
  }
 }
 assert.ok(rawOnly>0);
});
