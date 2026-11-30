import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {auditStemTransformationContexts} from '../scripts/lib/stem-transformation-context-audit.mjs';
import {reviewStemTransformation} from '../scripts/lib/stem-transformation-review.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases.filter(c=>c.layer==='stem')];
const row=id=>{
 const c=data.find(x=>x.id===id),saju=chartFromText(c.pillars),before=JSON.stringify(saju),r=reviewStemTransformation(saju);
 assert.equal(JSON.stringify(saju),before);assert.equal(r.effectiveView,null);
 const x=r.candidates.find(p=>p.positions.join()===c.positions.join());assert.ok(x,id);return x;
};
const state=(r,k)=>r.judgments[k]?.state;
test('source corpus covers all stem occurrences without final authority',()=>{
 for(const c of data){
  const x=row(c.id);assert.equal(x.proof.status,'diagnostic',c.id);
  assert.equal(x.transformation,null);assert.equal(x.originalElementRetention,null);assert.equal(x.selectionAuthority,false);
  assert.ok(x.proof.judgments.every(j=>j.effective===null));
 }
});
test('non-day pairs cannot inherit day-master transformation categories',()=>{
 for(const id of ['xu-08-transform','xu-11','xu-12','xu-13']){
  const r=row(id);assert.equal(r.scope,'non-day-pair');
  assert.equal(r.judgments['true-transformation-context'],undefined);
  assert.equal(r.judgments['false-transformation-context'],undefined);
  assert.equal(state(r,'transformation-context'),'supported',id);
 }
});
test('day retention uses original element and exact root identity, not target-root double counting',()=>{
 const r=row('dt-f03');assert.equal(r.scope,'day-master');
 assert.ok(r.observations.dayRoots.some(h=>h.position==='year'&&h.match==='exact-stem'));
 assert.equal(state(r,'false-transformation-context'),'supported');
 const roots=r.observations.originalRoots;
 assert.ok(roots.some(x=>x.sameAsTarget));assert.ok(roots.find(x=>x.position==='day').matches.length);
});
test('target damage, true context and false context can coexist without deciding nontransformation',()=>{
 const r=row('dt-f04');
 assert.equal(state(r,'true-transformation-context'),'supported');
 assert.equal(state(r,'false-transformation-context'),'supported');
 assert.ok(r.observations.dayRoots.length);
 assert.equal(r.transformation,null);
 const d=row('dt-05');assert.ok(d.observations.controllers.some(x=>x.stem==='임'));assert.equal(state(d,'target-damage-review'),'supported');assert.equal(d.transformation,null);
});
test('flanking competition opens review but cannot alone negate transformation',()=>{
 const r=row('xu-10');assert.equal(state(r,'nontransformation-review'),'supported');
 assert.equal(r.transformation,null);
});
test('partial scope gates lack-of-evidence and caller cannot assert authority',()=>{
 const saju=chartFromText(['갑자','기해','병자',null]),r=reviewStemTransformation({...saju,selectionAuthority:true,transformation:'confirmed'});
 assert.equal(r.status,'partial');assert.equal(r.selectionAuthority,false);
 assert.ok(r.candidates.every(x=>x.transformation===null));
 const c=reviewStemTransformation(chartFromText(['임자','정해','임자',null]));
 for(const x of c.candidates.filter(x=>x.scope==='day-master')){
  assert.equal(x.proof.ruleResults.find(y=>y.id==='day-target-weak-context').status,'scope-unresolved');
 }
});

test('coverage audit separates labels from diagnostics and exposes unresolved true cases',()=>{
 const v1=read('transformation-source-v1.json'),v2=read('transformation-source-v2.json');
 const r=auditStemTransformationContexts(v1,v2);
 assert.equal(r.passed,true);assert.equal(r.records,24);assert.equal(r.uniqueCharts,23);
 assert.equal(r.accuracy,null);assert.equal(r.independentValidation,false);
 assert.equal(r.byLabel['true-transformation'].contexts['true-transformation-context'].unresolved,2);
 assert.equal(r.byLabel['true-transformation'].contexts['true-transformation-context'].supported,3);
 assert.equal(r.byLabel['false-transformation'].contexts['false-transformation-context'].supported,4);
 assert.ok(r.overlappingDayContexts.includes('dt-04'));
 const bad=auditStemTransformationContexts({...v1,cases:[...v1.cases,v1.cases[0]]},v2);
 assert.equal(bad.passed,false);
});
