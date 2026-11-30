import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewTransformationMechanisms} from '../scripts/lib/transformation-mechanisms.mjs';
import {analyzeRootDynamics} from '../src/core/root-dynamics.js';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const run=p=>reviewTransformationMechanisms(chartFromText(p));
const get=id=>{const c=data.find(x=>x.id===id),r=run(c.pillars);return r.candidates.find(x=>x.family==='stem-pair'&&x.candidateId.endsWith(':'+c.positions.join('-')));};
test('true case competition control uses original metal contacts, not a chart exception',()=>{
 const r=get('dt-01'),p=r.pressures.find(x=>x.id==='month:stem');
 assert.ok(p.kinds.includes('competing-partner'));
 assert.ok(p.controlContacts.some(c=>c.actor.id==='month:branch:metal'&&c.actor.substantialAnchor));
 assert.ok(p.controlContacts.some(c=>c.actor.id==='year:branch:metal'));
 assert.equal(p.effective,null);assert.equal(r.transformation,null);
});
test('original resource control and rooted target support remain separate',()=>{
 const r=get('dt-02'),p=r.pressures.find(x=>x.id==='month:stem');
 assert.ok(p.kinds.includes('original-day-support'));assert.ok(p.controlContacts.some(c=>c.actor.element==='earth'));
 assert.ok(r.targetProjections.some(n=>n.id==='year:stem'&&n.substantialAnchor&&!n.participating));
});
test('rooted fire and water damage coexist, without automatic nontransformation',()=>{
 const r=get('dt-05');
 assert.ok(r.targetProjections.some(n=>n.id==='year:stem'&&n.substantialAnchor));
 const p=r.pressures.find(x=>x.id==='hour:stem');
 assert.ok(p.kinds.includes('target-control'));assert.equal(p.effective,null);
 assert.equal(r.transformation,null);
});
test('generator pressure and original-day retention expose distinct false-context mechanisms',()=>{
 const a=get('dt-f02'),b=get('dt-f03'),c=get('dt-f04');
 assert.ok(a.generatorPressure.some(g=>g.generator.id==='month:stem'&&g.controllers.some(x=>x.actor.element==='water')));
 assert.ok(b.pressures.some(p=>p.kinds.includes('original-day-root')&&p.position==='year'));
 assert.ok(c.pressures.some(p=>p.id==='hour:stem'&&p.kinds.includes('original-day-support')&&p.controlContacts.some(x=>x.actor.id==='month:stem'&&x.actor.participating)));
 for(const x of [a,b,c])assert.equal(x.transformation,null);
});
test('all exposed charts trace original graph edges and distinct physical slots',()=>{
 const unique=new Map(data.map(c=>[c.pillars.join(),c.pillars]));
 assert.equal(unique.size,29);
 let n=0;
 for(const p of unique.values()){
  const saju=chartFromText(p),before=JSON.stringify(saju),r=reviewTransformationMechanisms(saju),d=analyzeRootDynamics({saju});
  const edges=new Set(d.edges.map(e=>JSON.stringify(e)));
  assert.equal(r.selectionAuthority,false);assert.equal(r.selectedScenario,null);
  for(const c of r.candidates){n++;assert.equal(c.transformation,null);assert.equal(c.sufficientConditionsValidated,false);
   for(const p of c.pressures){
    for(const a of p.controlContacts){assert.ok(edges.has(JSON.stringify(a.edge)));assert.equal(a.confirmed,null);assert.notEqual(a.actor.slot,p.slot);}
    for(const a of p.mediationContacts){assert.equal(new Set(a.nodes.map(n=>n.slot)).size,3);assert.ok(a.edges.every(e=>edges.has(JSON.stringify(e))));}
   }
   for(const g of c.generatorPressure)assert.ok(g.controllers.every(a=>edges.has(JSON.stringify(a.edge))));
   assert.ok(c.proof.judgments.every(j=>j.effective===null));
  }
  assert.equal(JSON.stringify(saju),before);
 }
 assert.equal(n,98);
});
test('partial charts and unspecified targets do not invent mechanisms or authority',()=>{
 const r=run(['갑오','을미','갑인',null]);assert.equal(r.status,'partial');
 const q=r.candidates.find(c=>c.target===null);assert.ok(q);assert.equal(q.pressures.length,0);assert.equal(q.generators.length,0);
 assert.ok(r.candidates.every(c=>c.transformation===null&&c.proof.status==='partial'));
});
