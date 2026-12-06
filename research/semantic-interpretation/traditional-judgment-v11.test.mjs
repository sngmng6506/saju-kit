import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeTraditionalJudgment as analyze,TRADITIONAL_JUDGMENT_VERSION as policy} from './traditional-judgment-v11.mjs';
import {analyzePatternOutcomeV10} from '../../src/features/pattern/outcome-review-v10.js';
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8')).cases.filter(c=>c.eligible);
const input=(ps,partial=false)=>({policy,birthBasis:'verified-chart',saju:{pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,partial&&i===3?null:{stem:ps[i][0],branch:ps[i][1],text:ps[i]}]))}});
const readings={'li-officer':['officer','rescue-favored','wood'],'zp-3744-06':['resource','damage-concern',null],'zp-3746-01':['wealth','formation-favored','wood'],'zp-3746-03':['wealth','insufficient-evidence',null],'zp-3746-06':['wealth','mixed',null]};
test('development cohort: outcome readings and pattern-role preferences',()=>{
 let primary=0,match=0,preferred=0;const counts={},families=new Set(),prefs={};
 for(const c of cases){
  const r=analyze(input(c.pillars));
  assert.equal(r.empiricallyValidated,false);assert.equal(r.independentlyValidated,false);assert.equal(r.specialPatternsAssessed,false);
  assert.equal(r.completeHour,true);assert.ok(r.methods.balance&&r.methods.climate&&r.methods.mediation&&r.methods.remedy);
  const ids=new Set(r.candidateReadings.map(a=>a.candidateId));assert.equal(ids.size,r.candidateReadings.length);
  for(const a of r.candidateReadings){
   assert.ok(a.readingBasis);
   const routes=[...a.support,...a.damage,...a.rescue.flatMap(t=>t.alternatives),...a.regulation,...a.exceptions];
   for(const route of routes){assert.ok(route.ruleId&&route.witnessId&&route.source);assert.ok(Object.keys(route.roles).length);assert.ok(['supported','opposed','conflicting','unresolved'].includes(route.structuralState));}
   const e=a.elementReading;
   assert.ok(e.mixedCandidates.every(x=>!e.favorableCandidates.includes(x)&&!e.unfavorableCandidates.includes(x)&&!e.priorityCandidates.includes(x)));
   for(const p of [...e.positive,...e.negative]){const route=routes.find(x=>x.ruleId===p.ruleId&&x.witnessId===p.witnessId);assert.equal(route.roles[p.role].id,p.actorId);assert.equal(route.roles[p.role].element,p.element);assert.equal(route.structuralState,p.structuralState);}
   if(e.preferredElement){assert.deepEqual(e.priorityCandidates,[e.preferredElement]);assert.ok(['formation-favored','rescue-favored'].includes(a.reading));}
  }
  if(r.primary){primary++;families.add(r.primary.family);match+=Number(r.primary.family===c.annotation.chapterFamily);assert.ok(r.primary.candidateIds.every(id=>ids.has(id)));const p=r.primary.preferredPatternRoleElement;if(p){preferred++;prefs[p]=(prefs[p]??0)+1;assert.ok(r.candidateReadings.filter(a=>r.primary.candidateIds.includes(a.candidateId)).every(a=>a.elementReading.preferredElement===p));}}
  else assert.ok(r.familySelectionReason);
  assert.deepEqual(r.alternativeCandidateIds,[...ids].filter(id=>!r.primary?.candidateIds.includes(id)));
  if(readings[c.id])assert.deepEqual([r.primary.family,r.primary.reading,r.primary.preferredPatternRoleElement],readings[c.id]);
  const k=r.primary?.reading??r.status;counts[k]=(counts[k]??0)+1;
 }
 assert.equal(cases.length,67);assert.equal(primary,49);assert.equal(match,41);assert.equal(families.size,8);assert.equal(preferred,16);
 assert.deepEqual(prefs,{wood:5,water:3,fire:4,earth:3,metal:1});
 assert.deepEqual(counts,{'family-unresolved':18,'rescue-favored':4,'damage-concern':8,'formation-favored':14,'insufficient-evidence':10,mixed:13});
});
test('V10 unchanged, deterministic and explicit policy',()=>{
 const req=input(cases.find(c=>c.id==='li-officer').pillars),before=JSON.stringify(req);
 const runV10=()=>analyzePatternOutcomeV10({...req,policy:'pattern-outcome-decision-v10'});
 const frozen=runV10(),a=analyze(req);assert.deepEqual(analyze(req),a);assert.equal(JSON.stringify(req),before);assert.deepEqual(runV10(),frozen);
 assert.equal(frozen.formed,null);assert.equal(frozen.selectionAuthority,false);assert.throws(()=>analyze({...req,policy:'pattern-outcome-decision-v10'}));
});
test('partial and provisional inputs do not force a primary judgment',()=>{
 for(const c of cases.slice(0,8)){const r=analyze(input(c.pillars,true));assert.equal(r.status,'partial');assert.equal(r.primary,null);assert.equal(r.completeHour,false);assert.ok(r.candidateReadings.every(a=>a.reading==='partial'&&a.elementReading.preferredElement===null));}
 const p=analyze({...input(cases[0].pillars),birthBasis:'provisional-chart'});assert.equal(p.status,'unavailable');assert.equal(p.primary,null);
});
