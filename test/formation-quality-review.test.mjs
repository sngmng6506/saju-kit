import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewFormationQuality} from '../scripts/lib/formation-quality-review.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=['transformation-source-v1.json','transformation-source-v2.json','transformation-source-challenge-v1.json','transformation-opposition-challenge-v1.json'].flatMap(n=>read(n).cases);
test('all recorded charts preserve formation state and withhold quality authority',()=>{
 const charts=new Map(data.map(c=>[c.pillars.join(),c.pillars]));assert.equal(charts.size,50);
 for(const p of charts.values()){
  const s=chartFromText(p),before=JSON.stringify(s),r=reviewFormationQuality(s);
  assert.equal(r.selectionAuthority,false);assert.equal(JSON.stringify(s),before);
  for(const c of r.candidates){assert.equal(c.qualityConclusion,null);assert.equal(c.transformation,null);assert.ok(c.issues.every(q=>q.damageConfirmed===null&&q.rescueConfirmed===null&&q.proof.judgments.every(j=>j.effective===null)));}
 }
});
test('source mechanisms remain occurrence-specific, not inferred quality labels',()=>{
 const cases=read('transformation-opposition-challenge-v1.json').cases;
 const get=id=>{const c=cases.find(x=>x.id===id);return reviewFormationQuality(chartFromText(c.pillars)).candidates.filter(x=>c.occurrenceIds.includes(x.candidateId));};
 assert.ok(get('ql-05').some(c=>c.issues.some(q=>q.kind==='other-transformation'&&q.assumedOtherCandidateId==='stem.combine:year-month')));
 assert.ok(get('ql-06').some(c=>c.issues.some(q=>q.actorId==='month:stem'&&q.rescue.some(r=>r.kind==='other-combination'&&r.assumedCandidateId==='stem.combine:year-month'))));
 assert.ok(get('ql-07').some(c=>c.issues.some(q=>q.actorId==='month:stem'&&q.rescue.some(r=>r.kind==='control'))));
 assert.ok(get('ql-08').some(c=>c.issues.some(q=>q.actorId==='year:stem'&&q.rescue.some(r=>r.kind==='mediation'))));
 assert.ok(get('ql-09').some(c=>c.issues.some(q=>q.kind==='competition'&&q.rescue.some(r=>r.kind==='other-combination'))));
 assert.ok(get('ql-10').some(c=>c.issues.some(q=>q.kind==='competition'&&q.actorId==='month:stem'&&q.rescue.some(r=>r.kind==='control'))));
});
