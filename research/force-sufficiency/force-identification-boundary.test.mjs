import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {auditForceIdentification as audit,contrastSharedDonor as contrast} from './force-identification-boundary.mjs';
const load=n=>JSON.parse(readFileSync(new URL('../transformation/'+n,import.meta.url),'utf8'));
const chart=p=>chartFromReference(p);
const charts=[...new Map([...load('frozen-v5-exposure.json').rows,...load('modern-holdout-v5.json').cases].map(c=>[c.pillars.join(' '),c.pillars])).values()];
test('invalid natal chart and missing hour never gain quantitative premises',()=>{
 assert.equal(audit({saju:{}}).status,'blocked');
 const saju=chart(['戊寅','乙卯','丁未','壬寅']);saju.pillars.hour=null;
 const a=audit({saju});assert.equal(a.status,'partial');assert.equal(a.actors.length,3);assert.deepEqual(a.quantitativePremises,[]);assert.equal(a.actualForce,null);
 assert.equal(contrast(a,'visible:day',[]).status,'unavailable');
});
test('rooted evidence, rooted absence and all action screens remain observations',()=>{
 for(const p of [['戊寅','乙卯','丁未','壬寅'],['庚辰','己丑','甲子','乙亥'],['甲子','丙寅','戊辰','庚申']]){
  const saju=chart(p),before=structuredClone(saju),r=audit({saju});assert.equal(r.status,'diagnostic');assert.deepEqual(saju,before);
  assert.ok(r.actors.every(a=>a.actualMagnitude===null&&a.quantitySign==='unidentified'));
  assert.ok(r.actions.every(a=>a.actualOrder===null&&a.actualAction===null&&a.effectiveRoute===null&&a.capacity===null&&a.demand===null&&a.gain===null));
  assert.deepEqual(r.quantitativePremises,[]);
 }
});
test('audit all known charts and partial projections without promoting evidence order',()=>{
 const partial=[...new Map(charts.map(p=>[p.slice(0,3).join(' '),p])).values()];
 const rows=[];
 for(const [scope,ps] of [['complete',charts],['partial',partial]]){
  const counts={charts:ps.length,actors:0,actions:0,screenedActions:0,dominantEvidenceActions:0,sharedRootReferences:0,sharedDonors:0,quantitativePremises:0};
  for(const p of ps){
   const saju=chart(p);if(scope==='partial')saju.pillars.hour=null;
   const r=audit({saju});assert.equal(r.status,scope==='complete'?'diagnostic':'partial',p.join(' '));
   counts.actors+=r.actors.length;counts.actions+=r.actions.length;counts.screenedActions+=r.actions.filter(a=>a.structuralScreen==='root-and-locality-screen-met').length;
   counts.dominantEvidenceActions+=r.actions.filter(a=>['left-evidence-dominates','right-evidence-dominates'].includes(a.evidenceOrder)).length;
   counts.sharedRootReferences+=r.sharedRootReferences.length;counts.sharedDonors+=r.actors.filter(a=>r.actions.filter(e=>e.from===a.id).length>=2).length;
   counts.quantitativePremises+=r.quantitativePremises.length;
   assert.equal(r.actualSufficiency,null);assert.equal(r.decisionAuthority,false);
   assert.ok(r.actions.every(a=>a.actualOrder===null&&a.effectiveRoute===null));
  }
  assert.equal(counts.quantitativePremises,0);rows.push({scope,...counts});
 }
 assert.equal(charts.length,121);assert.equal(partial.length,108);
 console.log('FORCE_IDENTIFICATION_AUDIT '+JSON.stringify({rows,scope:'known-input-engineering-audit-not-independent-validation'}));
});
test('one observed donor with two structural actions admits opposite outcomes under explicit assumptions',()=>{
 let selected=null;
 for(const p of charts){
  const a=audit({saju:chart(p)}),donor=a.actors.find(s=>a.actions.filter(e=>e.from===s.id).length>=2);
  if(donor){selected={a,donor,ids:a.actions.filter(e=>e.from===donor.id).slice(0,2).map(e=>e.id)};break;}
 }
 assert.ok(selected);
 const {a,donor,ids}=selected,r=contrast(a,donor.id,ids);
 assert.equal(r.status,'diagnostic');assert.equal(r.conditional.classification,'scenario-dependent');assert.ok(r.conditional.existence.feasible);assert.ok(r.conditional.counterexample);
 assert.equal(r.assumptionBasis,'explicit-countermodel-not-inferred-from-chart');assert.equal(r.actualSufficiency,null);
 assert.equal(contrast(a,'foreign',ids).status,'unavailable');assert.equal(contrast(a,donor.id,[ids[0],ids[0]]).status,'unavailable');
});
