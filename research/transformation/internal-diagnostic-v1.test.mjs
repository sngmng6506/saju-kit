import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewTransformationDiagnostic as review} from './internal-diagnostic-v1.mjs';
import {analyzeNatalStructure} from '../../src/core/natal.js';
const chart=p=>chartFromReference(p);
const run=p=>review({enabled:true,saju:chart(p)});
const genuine=['戊寅','乙卯','丁未','壬寅'];
test('diagnostic defaults disabled without touching natal input',()=>{
 const saju={get pillars(){throw Error('must not read');}};
 for(const enabled of [undefined,false,1,'true']){const r=review({saju,enabled});assert.equal(r.status,'disabled');assert.deepEqual(r.candidates,[]);assert.equal(r.decisionAuthority,false);}
});
test('diagnostic rejects malformed input without fallback classification',()=>{
 for(const saju of [null,{}, {pillars:{}}]){const r=review({enabled:true,saju});assert.equal(r.status,'blocked');assert.deepEqual(r.candidates,[]);assert.equal(r.actualTransformation,null);}
});
test('diagnostic is immutable and preserves natal structure',()=>{
 const saju=chart(genuine),before=structuredClone(saju),native=analyzeNatalStructure({saju});
 const r=review({enabled:true,saju});assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(saju,before);assert.deepEqual(analyzeNatalStructure({saju}),native);
 const c=r.candidates.find(x=>x.candidateId==='day:hour');assert.deepEqual(c.literatureHypothesis,{formation:'transformed',quality:'genuine'});assert.equal(c.actualTransformation,null);assert.equal(c.decisionAuthority,false);assert.ok(c.claims.length);
 assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.candidates)&&Object.isFrozen(c)&&Object.isFrozen(c.claims));assert.throws(()=>{c.literatureHypothesis.formation='not-transformed';},TypeError);
 assert.equal(r.productionReady,false);assert.equal(r.validation.generalizationEstablished,false);
});
test('known disagreement remains hypothesis, not actual formation',()=>{
 const r=run(['庚辰','己丑','甲子','乙亥']);assert.equal(r.status,'diagnostic',r.reason);const c=r.candidates.find(x=>x.candidateId==='month:day');assert.equal(c.literatureHypothesis.formation,'transformed');assert.equal(c.actualTransformation,null);assert.equal(c.formationStatus,'source-hypothesis');assert.equal(r.validation.modernFreshFormation.disagreed,3);
});
test('source conflict remains distinct from unresolved absence of evidence',()=>{
 const r=run(['辛亥','庚子','丙寅','壬辰']);assert.equal(r.status,'diagnostic',r.reason);const c=r.candidates.find(x=>x.candidateId==='year:day');assert.equal(c.formationStatus,'conflicting');assert.equal(c.literatureHypothesis.formation,null);
});
test('group hypothesis never promotes individual edges',()=>{
 const r=run(['壬寅','丁未','丙申','丁酉']);assert.equal(r.status,'diagnostic',r.reason);const g=r.groups[0];assert.equal(g.literatureHypothesis.formation,'transformed');assert.equal(g.selectedCandidateId,null);assert.ok(r.candidates.every(c=>c.literatureHypothesis.formation===null));assert.equal(g.actualTransformation,null);
});
test('unknown hour retains partial scope and no categorical hypotheses',()=>{
 const saju=chart(genuine);saju.pillars.hour=null;const r=review({enabled:true,saju});assert.equal(r.status,'partial',r.reason);assert.equal(r.completeHour,false);assert.ok(r.candidates.every(c=>c.literatureHypothesis.formation===null&&c.literatureHypothesis.quality===null));
});
test('no canonical pair is not a negative formation verdict',()=>{
 const r=run(['甲子','丙寅','戊辰','庚申']);assert.equal(r.status,'diagnostic',r.reason);assert.deepEqual(r.candidates,[]);assert.deepEqual(r.groups,[]);assert.equal(r.actualTransformation,null);
});
test('diagnostic disclosure corresponds to frozen actual evaluation',()=>{
 const d=JSON.parse(readFileSync(new URL('./frozen-v5-modern-snapshot.json',import.meta.url),'utf8')),r=review();
 const {agreed,disagreed,abstained}=d.metrics.candidate.formation;assert.deepEqual(r.validation.modernFreshFormation,{agreed,disagreed,abstained});
});
