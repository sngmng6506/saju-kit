import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';

const fixture=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const sourceCase=(Array.isArray(fixture)?fixture:fixture.cases).find(c=>c.id==='zp-3750-10');
const positions=['year','month','day','hour'];
const run=ps=>analyzePatternOutcomeV10({
 saju:{pillars:Object.fromEntries(positions.map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))},
 birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION
});
// Source-specific test predicate, not a public policy or an effect proof.
// Reuse exact locality references rather than recomputing element relations.
function matches(r){
 const m=r.efficacyReview.mechanismReview;
 const actors=new Map(m.roleCapacity.occurrences.map(a=>[a.id,a]));
 const edges=new Map(m.localityContext.relations.map(e=>[e.edgeId,e]));
 const foodCandidates=r.reviews.filter(q=>q.family==='food'&&q.status!=='out-of-scope');
 const result=[];
 for(const e of edges.values()){
  const w=actors.get(e.from),k=actors.get(e.to);
  if(e.kind!=='generate'||e.order!=='source-before-target'||!['정재','편재'].includes(w?.tenGod)||k?.tenGod!=='편관')continue;
  for(const i of e.intervenors){
   const f=actors.get(i.id);
   if(f?.tenGod!=='식신'||f.dayReference)continue;
   const a=i.roles.intervenorToSourceGenerate,b=i.roles.intervenorToTargetControl;
   if(a?.from!==f.id||a.to!==w.id||b?.from!==f.id||b.to!==k.id)continue;
   for(const q of foodCandidates){
    if(!q.anchorIds.includes(f.id))continue;
    result.push({candidateId:q.candidateId,food:f.id,wealth:w.id,killing:k.id,edges:[a.edgeId,e.edgeId,b.edgeId]});
   }
  }
 }
 return result;
}
test('classical Liu chart retains exact placement without proving blocked wealth supply',()=>{
 assert.deepEqual(sourceCase.pillars,['계유','신유','기묘','을해']);
 const r=run(sourceCase.pillars),m=r.efficacyReview.mechanismReview;
 assert.equal(m.localityContext.status,'diagnostic');
 const rows=matches(r);
 assert.ok(rows.some(x=>x.food==='visible:month'&&x.wealth==='visible:year'&&x.killing==='visible:hour'));
 const e=m.localityContext.relations.find(e=>e.edgeId==='visible:year>visible:hour');
 assert.equal(e.effective,null);assert.equal(e.noninterferenceConfirmed,null);
 assert.equal(e.localityEffectConfirmed,null);
 assert.equal(r.decisionReview.status,'abstained');
});
test('synthetic reversed and nonintervening layouts do not match directed source clause',()=>{
 // Structural permutations only, not claims of calendar-valid births.
 for(const ps of [['을해','신유','기묘','계유'],['신유','계유','기묘','을해']]){
  const r=run(ps);
  assert.equal(r.efficacyReview.mechanismReview.localityContext.status,'diagnostic');
  assert.deepEqual(matches(r),[]);
 }
});
test('missing hour cannot establish the complete placement motif',()=>{
 const r=run([...sourceCase.pillars.slice(0,3),null]);
 assert.equal(r.efficacyReview.mechanismReview.localityContext.status,'partial');
 assert.deepEqual(matches(r),[]);
});
