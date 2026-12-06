import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeSynthesizedJudgment as analyze,SYNTHESIZED_JUDGMENT_VERSION as policy} from './traditional-judgment-v11-2.mjs';
import {analyzeTraditionalJudgment,TRADITIONAL_JUDGMENT_VERSION} from './traditional-judgment-v11.mjs';
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url))).cases.filter(c=>c.eligible);
const input=(c,partial=false)=>({policy,birthBasis:'verified-chart',saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))}});
test('development comparison: useful-role selection and exact assistant evidence',()=>{
 const counts={},elements={};let oldPreferred=0,assistants=0,favorable=0,unfavorable=0,mixed=0;
 for(const c of cases){
  const req=input(c),r=analyze(req),s=r.synthesis;
  assert.equal(r.independentlyValidated,false);assert.equal(r.specialPatternsAssessed,false);assert.equal(s.scope,'ordinary-chart-assumed');
  const active=r.primary?r.candidateReadings.filter(a=>r.primary.candidateIds.includes(a.candidateId)):r.candidateReadings;
  const refs=[...s.roleEvidence.positive,...s.roleEvidence.negative,...s.assistant.candidates];
  for(const p of refs){const a=active.find(x=>x.candidateId===p.candidateId);assert.ok(a);assert.ok([...a.elementReading.positive,...a.elementReading.negative].some(x=>x.actorId===p.actorId&&x.ruleId===p.ruleId&&x.witnessId===p.witnessId&&x.role===p.role&&x.element===p.element));}
  const e=s.useful.element;assert.ok(!e||!s.roleEvidence.negative.some(a=>a.element===e));
  assert.ok(s.mixedElements.every(e=>!s.favorableElements.includes(e)&&!s.unfavorableElements.includes(e)));
  if(r.primary?.preferredPatternRoleElement){oldPreferred++;assert.equal(e,r.primary.preferredPatternRoleElement);}
  if(s.useful.method==='balance'){assert.ok(s.methodContext.balanceDirection);assert.ok(s.methodContext.balanceCandidates.includes(e));assert.equal(s.assistant.preferredActorId,null);}
  if(s.useful.method==='pattern'){assert.ok(active.every(a=>a.elementReading.priorityCandidates.includes(e)));assert.ok(s.assistant.candidates.every(a=>a.element===e));}
  if(s.assistant.preferredActorId){assistants++;assert.deepEqual([...new Set(s.assistant.candidates.map(a=>a.actorId))],[s.assistant.preferredActorId]);}
  favorable+=Number(s.favorableElements.length>0);unfavorable+=Number(s.unfavorableElements.length>0);mixed+=Number(s.mixedElements.length>0);
  const k=s.useful.method??'unresolved';counts[k]=(counts[k]??0)+1;if(e)elements[e]=(elements[e]??0)+1;
 }
 assert.equal(cases.length,67);assert.equal(oldPreferred,16);assert.deepEqual(counts,{unresolved:31,balance:19,pattern:17});assert.deepEqual(elements,{metal:5,wood:9,water:5,earth:8,fire:9});assert.deepEqual([assistants,favorable,unfavorable,mixed],[13,9,22,11]);
});
test('officer case distinguishes protected anchor, assistant and adverse role; frozen result preserved',()=>{
 const req=input(cases.find(c=>c.id==='li-officer')),before=JSON.stringify(req),base=analyzeTraditionalJudgment({...req,policy:TRADITIONAL_JUDGMENT_VERSION});
 const r=analyze(req),s=r.synthesis;
 assert.deepEqual(r.primary,base.primary);assert.deepEqual(r.candidateReadings,base.candidateReadings);assert.deepEqual(r.methods,base.methods);
 assert.equal(s.useful.element,'wood');assert.equal(s.assistant.preferredActorId,'visible:month');assert.equal(s.patternUse.anchors[0].element,'metal');assert.deepEqual(s.mixedElements,['metal']);assert.deepEqual(s.favorableElements,['earth']);assert.deepEqual(s.unfavorableElements,[]);
 assert.deepEqual(analyze(req),r);assert.equal(JSON.stringify(req),before);assert.throws(()=>analyze({...req,policy:TRADITIONAL_JUDGMENT_VERSION}));
});
test('balance fallback works independently of a resolved family; partial and provisional stay unselected',()=>{
 const r=analyze(input(cases.find(c=>c.id==='zp-3750-01')));assert.equal(r.primary,null);assert.equal(r.synthesis.useful.method,'balance');assert.equal(r.synthesis.useful.element,'wood');assert.ok(r.synthesis.notes.includes('pattern-family-unresolved'));
 for(const c of cases.slice(0,8)){const p=analyze(input(c,true));assert.equal(p.status,'partial');assert.equal(p.synthesis.useful.element,null);assert.equal(p.synthesis.assistant.preferredActorId,null);}
 const p=analyze({...input(cases[0]),birthBasis:'provisional-chart'});assert.equal(p.status,'unavailable');assert.equal(p.synthesis,null);
});
