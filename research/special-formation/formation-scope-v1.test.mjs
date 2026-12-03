import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const packet=JSON.parse(readFileSync(new URL('./following-intake-v1.json',import.meta.url),'utf8'));
const s='甲乙丙丁戊己庚辛壬癸',b='子丑寅卯辰巳午未申酉戌亥';
const ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해';
function chart(ps,partial=false){
 return {pillars:Object.fromEntries(ps.map((v,j)=>{
  const stem=ks[s.indexOf(v[0])],branch=kb[b.indexOf(v[1])];
  return [['year','month','day','hour'][j],partial&&j===3?null:{stem,branch,text:stem+branch}];
 }))};
}
for(const c of packet.cases)for(const partial of [false,true]){
 test(c.id+(partial?' partial':' complete')+' retains evidence and authority boundaries',()=>{
  const saju=chart(c.pillars,partial),before=JSON.stringify(saju);
  const x=reviewFormationScope({saju,birthBasis:'verified-chart'});
  const ids=new Set(x.actors.map(a=>a.id)),edgeIds=new Set(x.actions.map(a=>a.id)),formIds=new Set(x.formations.map(a=>a.id));
  assert.equal(x.status,partial?'partial':'diagnostic');
  assert.equal(x.completeHour,!partial);
  assert.equal(JSON.stringify(saju),before);
  assert.equal(ids.size,x.actors.length);
  assert.equal(edgeIds.size,x.actions.length);
  assert.ok(x.actions.every(e=>ids.has(e.from)&&ids.has(e.to)&&e.effective===null));
  assert.equal(x.hypotheses.length,10);
  assert.ok(x.hypotheses.every(h=>h.formationStatus==='unresolved'&&h.selectionAuthority===false&&h.quality===null&&h.obligations.every(o=>o.status==='unresolved')&&h.focusActorIds.every(a=>ids.has(a))&&h.otherActorIds.every(a=>ids.has(a))&&h.incidentActionIds.every(a=>edgeIds.has(a))&&h.formationRefs.every(a=>formIds.has(a))));
  assert.equal(x.selectedFamily,null);
  assert.equal(x.ordinaryOverride,false);
  assert.equal(x.decisionAuthority,false);
  assert.equal(x.h7.actualTransformation,null);
  assert.equal(x.roleInventory.flatMap(a=>[...a.visibleIds,...a.hiddenIds]).length,x.actors.length-1);
  assert.equal(x.day.independentSupportConfirmed,null);
  assert.ok(x.actors.every(a=>a.effectiveForce===null)&&x.formations.every(f=>f.transformationConfirmed===null));
  if(partial)assert.ok(x.roleInventory.every(a=>a.observed!==false));
 });
}
test('rooted output contexts retain output hypothesis without promotion',()=>{
 for(const id of ['O02','O03','O04','O05']){
  const x=reviewFormationScope({saju:chart(packet.cases.find(c=>c.id===id).pillars),birthBasis:'verified-chart'});
  assert.ok(x.day.uncontestedRootIds.length);
  assert.equal(x.hypotheses.find(h=>h.family==='follow-output').formationStatus,'unresolved');
 }
});
test('provisional and unspecified birth basis do not issue hypotheses',()=>{
 const saju=chart(packet.cases[0].pillars);
 assert.equal(reviewFormationScope({saju,birthBasis:'provisional-chart'}).hypotheses.length,0);
 assert.throws(()=>reviewFormationScope({saju}),TypeError);
});
