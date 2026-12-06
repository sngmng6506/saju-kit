import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeFunctionalJudgment as analyze,FUNCTIONAL_JUDGMENT_VERSION as policy} from './traditional-judgment-v11-3.mjs';
import {analyzeSynthesizedJudgment,SYNTHESIZED_JUDGMENT_VERSION} from './traditional-judgment-v11-2.mjs';
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url))).cases.filter(c=>c.eligible);
const input=(ps,partial=false)=>({policy,birthBasis:'verified-chart',saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))}});
const byId=id=>cases.find(c=>c.id===id).pillars;
const changed={'zp-3744-06':['regulation-favored','water'],'zp-3748-08':['regulation-favored','fire'],'zp-3750-06':['transition-favored','metal'],'zp-3750-10':['positioned-formation-favored','water']};
test('all 67 exposed cases: functional judgment and actor-level roles',()=>{
 let preferred=0,oldPreferred=0;const differences=[];
 for(const c of cases){const r=analyze(input(c.pillars)),j=r.judgment,b=r.baseline;
  assert.ok(j);assert.equal(r.empiricallyValidated,false);assert.equal(r.independentlyValidated,false);assert.equal(r.specialPatternsAssessed,false);
  assert.equal(j.primary?.family,b.primary?.family);assert.deepEqual(j.primary?.candidateIds,b.primary?.candidateIds);
  assert.equal(r.tenGods.length,10);const ids=r.roles.map(a=>a.id);assert.equal(new Set(ids).size,ids.length);assert.ok(!ids.includes('visible:day'));
  assert.deepEqual(r.tenGods.flatMap(g=>g.actorIds).sort(),ids.sort());
  for(const a of r.roles){assert.ok(a.stem&&a.tenGod&&a.element);for(const e of a.evidence){assert.equal(e.actorId,a.id);assert.ok(j.candidateReadings.some(c=>c.candidateId===e.candidateId));}}
  if(j.assistant.preferredActorId)assert.ok(r.roles.some(a=>a.id===j.assistant.preferredActorId&&a.element===j.useful.element));
  preferred+=Number(!!j.useful.element);oldPreferred+=Number(!!b.synthesis.useful.element);
  if(j.primary?.reading!==b.primary?.reading||j.useful.element!==b.synthesis.useful.element){differences.push(c.id);assert.deepEqual([j.primary?.reading,j.useful.element],changed[c.id]);}
 }
 assert.equal(preferred,37);assert.equal(oldPreferred,36);assert.deepEqual(differences,Object.keys(changed));
});
test('food transition changes use, not monthly family, and keeps competing objectives',()=>{
 const r=analyze(input(byId('zp-3750-06'))),j=r.judgment;
 assert.equal(j.primary.family,'food');assert.equal(j.primary.reading,'transition-favored');assert.equal(j.useful.element,'metal');assert.equal(j.assistant.preferredActorId,null);
 const c=j.candidateReadings.find(c=>j.primary.candidateIds.includes(c.candidateId));assert.equal(c.alternatives.transitions.length,2);
 assert.ok(c.alternatives.transitions.every(t=>t.wealthScope.visibleState==='not-observed'&&t.wealthScope.hiddenWealthIds.includes('hidden:hour:정')&&t.requirements.every(q=>q.state==='unresolved')&&t.competingObjectives.length===2));
 assert.ok(r.roles.filter(a=>['visible:year','visible:month'].includes(a.id)).every(a=>a.stance==='preferred'&&a.evidence.some(e=>e.stance==='tradeoff')));
 const tuo=analyze(input(['임진','갑진','병술','무술']));assert.equal(tuo.judgment.primary,null);assert.ok(tuo.judgment.candidateReadings.every(c=>c.reading!=='transition-favored'));
 const wealth=analyze(input(['정묘','신묘','계유','기미']));assert.ok(wealth.judgment.candidateReadings.every(c=>c.reading!=='transition-favored'));
});
test('directed placement contrast does not turn nonmatch into proven injury',()=>{
 const liu=analyze(input(byId('zp-3750-10')));assert.equal(liu.judgment.primary.reading,'positioned-formation-favored');
 for(const ps of [['을해','신유','기묘','계유'],['신유','계유','기묘','을해']]){const r=analyze(input(ps));const rows=r.judgment.candidateReadings.flatMap(c=>c.alternatives.placements);assert.ok(rows.length&&rows.every(x=>x.applicability==='not-matched'));assert.ok(r.judgment.candidateReadings.every(c=>c.reading!=='positioned-formation-favored'));}
});
test('regulation changes only scoped opposed-injury interpretation; exact baseline parity and partial guard',()=>{
 for(const id of ['zp-3744-06','zp-3748-08','li-officer']){const req=input(byId(id)),before=JSON.stringify(req),r=analyze(req),old=analyzeSynthesizedJudgment({...req,policy:SYNTHESIZED_JUDGMENT_VERSION});assert.deepEqual(r.baseline.primary,old.primary);assert.deepEqual(r.baseline.synthesis,old.synthesis);assert.equal(JSON.stringify(req),before);assert.deepEqual(analyze(req),r);}
 for(const id of ['zp-3750-06','zp-3750-10','zp-3748-08']){const r=analyze(input(byId(id),true));assert.equal(r.status,'partial');assert.equal(r.judgment.primary,null);assert.equal(r.judgment.useful.element,null);assert.equal(r.judgment.assistant.preferredActorId,null);assert.ok(r.roles.every(a=>a.stance==='partial'));}
 const p=analyze({...input(byId('li-officer')),birthBasis:'provisional-chart'});assert.equal(p.judgment,null);assert.throws(()=>analyze({...input(byId('li-officer')),policy:SYNTHESIZED_JUDGMENT_VERSION}));
});
