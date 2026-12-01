import test from 'node:test';
import assert from 'node:assert/strict';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewXuNonDayCompetition as review} from './xu-nonday-competition-policy.mjs';
import {readFileSync} from 'node:fs';
const l07=['壬寅','丁未','丙申','丁酉'];
const run=(p,partial=false)=>{const saju=chartFromReference(p);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=review({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.decisionAuthority,false);return r;};
test('Xu non-day group positive never chooses an individual edge',()=>{
 const r=run(l07),g=r.groups[0];assert.deepEqual(new Set(g.candidateIds),new Set(['year:month','year:hour']));assert.equal(g.formation,'transformed');assert.equal(g.selectedAllocation,null);assert.ok(r.reviews.every(c=>c.prediction.formation===null));
 assert.ok(g.woodObservations.some(s=>s.state==='clash-exposed'));assert.ok(g.woodObservations.every(s=>s.actualAccess===null));
});
test('Wu branch removes the restricted source motif but never implies nonformation',()=>{const r=run(['壬午','丁未','丙申','丁酉']);assert.equal(r.groups[0].formation,null);});
test('different day or month removes restricted source context',()=>{for(const p of [['壬寅','丁未','戊申','丁酉'],['壬寅','丁巳','丙申','丁酉']])assert.equal(run(p).groups[0].formation,null);});
test('partial hours and day-participating rivalry do not activate non-day hypothesis',()=>{for(const r of [run(l07,true),run(['甲戌','丁卯','壬午','丁未'])])assert.ok(r.groups.every(g=>g.formation===null));});
test('no competition does not yield a group claim',()=>assert.equal(run(['壬寅','丁未','丙申','己酉']).groups.length,0));
test('exposed corpus group replay never projects group labels to edges',()=>{
 const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
 const rows=[...load('./classical-holdout-v4.json').cases,...load('./classical-holdout-v4-supplement.json').cases].map(c=>{
 const r=run(c.pillars),eligible=c.exclusion===null&&c.scope==='pair-group'&&c.formation!==null;
 const g=eligible?r.groups.find(x=>x.candidateIds.length===c.candidateIds.length&&x.candidateIds.every(id=>c.candidateIds.includes(id))):null;
 if(eligible){assert.ok(g);assert.equal(g.target,c.target);}
 assert.ok(r.reviews.every(c=>c.prediction.formation===null&&c.prediction.quality===null));
 return {id:c.id,eligible,reference:eligible?c.formation:null,prediction:g?.formation??null};
 });
 console.log('XU_NONDAY_EXPOSED '+JSON.stringify(rows));
});
