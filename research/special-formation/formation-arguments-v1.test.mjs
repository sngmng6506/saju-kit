import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewFormationArguments} from './formation-arguments-v1.mjs';

const intake=JSON.parse(readFileSync(new URL('./following-intake-v1.json',import.meta.url),'utf8'));
const ordinary=JSON.parse(readFileSync(new URL('../../test/fixtures/ordinary-xu-v1.json',import.meta.url),'utf8'));
const controls=['XU07','XU10','XU12','XU13','XU14'].map(id=>ordinary.cases.find(c=>c.id===id));
const s='甲乙丙丁戊己庚辛壬癸',b='子丑寅卯辰巳午未申酉戌亥';
const ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해';
function chart(ps,partial=false){
 return {pillars:Object.fromEntries(ps.map((v,j)=>{
  const stem=ks[s.indexOf(v[0])],branch=kb[b.indexOf(v[1])];
  return [['year','month','day','hour'][j],partial&&j===3?null:{stem,branch,text:stem+branch}];
 }))};
}
for(const c of [...intake.cases,...controls])for(const partial of [false,true]){
 test(c.id+(partial?' partial':' complete')+' keeps literal argument and quality axes separate',()=>{
  const saju=chart(c.pillars,partial),before=JSON.stringify(saju);
  const x=reviewFormationArguments({saju,birthBasis:'verified-chart'});
  const sets={actorIds:new Set(x.evidence.actors.map(a=>a.id)),actionIds:new Set(x.evidence.actions.map(a=>a.id)),formationIds:new Set(x.evidence.formations.map(a=>a.id)),rootIds:new Set(x.evidence.actors.filter(a=>a.layer==='hidden').map(a=>a.id))};
  assert.equal(x.status,partial?'partial':'diagnostic');
  assert.equal(x.completeHour,!partial);
  assert.equal(JSON.stringify(saju),before);
  assert.equal(x.arguments.length,9);
  assert.equal(x.qualityReviews.length,7);
  assert.equal(x.selectedFamily,null);
  assert.equal(x.ordinaryOverride,false);
  assert.equal(x.decisionAuthority,false);
  assert.ok(x.arguments.every(a=>a.formationStatus==='unresolved'&&!a.decisionAuthority));
  assert.ok(x.qualityReviews.every(a=>a.value===null&&a.status==='unresolved'&&!a.decisionAuthority));
  assert.ok(!x.arguments.some(a=>a.family==='false-follow'));
  for(const a of x.arguments){
   const pids=new Set(a.premises.map(p=>p.id));
   for(const o of a.obligations){
    assert.equal(o.status,'unresolved');
    assert.ok(o.premiseIds.every(v=>pids.has(v)));
    assert.equal(o.binding,o.premiseIds.length?'context-only':'unbound');
   }
  }
  for(const a of [...x.arguments,...x.qualityReviews])for(const p of a.premises){
   assert.equal(p.sufficiency,'unresolved');
   assert.equal(p.effectiveConclusion,null);
   for(const refs of [p.positive,p.negative])for(const [key,set] of Object.entries(sets)){
    assert.ok(refs[key].every(v=>set.has(v)));
    assert.equal(new Set(refs[key]).size,refs[key].length);
   }
   const pos=Object.values(p.positive).some(a=>a.length),neg=Object.values(p.negative).some(a=>a.length);
   assert.equal(p.observation,pos&&neg?'both-observed':pos?'positive-observed':neg?'negative-observed':partial?'unknown':'neither-observed');
  }
  const unbound=x.arguments.flatMap(a=>a.obligations.filter(o=>o.binding==='unbound').map(o=>o.id));
  assert.deepEqual(unbound,['source-specific-sufficiency','maintenance-and-rescue']);
  if(!partial&&c.id.startsWith('XU'))assert.ok(x.arguments.find(a=>a.family==='follow-officer-killing').premises.some(p=>p.observation==='both-observed'));
  if(!partial&&['O02','O03','O04','O05'].includes(c.id))assert.ok(x.evidence.day.uncontestedRootIds.length);
 });
}
test('provisional birth yields no argument or quality review',()=>{
 const x=reviewFormationArguments({saju:chart(intake.cases[0].pillars),birthBasis:'provisional-chart'});
 assert.deepEqual(x.arguments,[]);
 assert.deepEqual(x.qualityReviews,[]);
});
