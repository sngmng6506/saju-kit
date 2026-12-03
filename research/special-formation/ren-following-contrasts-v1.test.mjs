import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const intake=read('./following-intake-v1.json');
const contrast=read('./ren-following-contrasts-v1.json');
const ordinary=read('../../test/fixtures/ordinary-xu-v1.json');
const s='甲乙丙丁戊己庚辛壬癸',b='子丑寅卯辰巳午未申酉戌亥';
const ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해';
const chart=ps=>({pillars:Object.fromEntries(ps.map((v,j)=>{
 const stem=ks[s.indexOf(v[0])],branch=kb[b.indexOf(v[1])];
 return [['year','month','day','hour'][j],{stem,branch,text:stem+branch}];
}))});

// These are deliberately simplistic veto hypotheses to falsify against
// the author's examples, not a proposed classification policy.
function inspect(c){
 const x=reviewFormationScope({saju:chart(c.pillars),birthBasis:'verified-chart'});
 const principal=x.actors.filter(a=>a.layer==='hidden'&&a.position==='month'&&a.hiddenRole==='principal');
 assert.equal(principal.length,1);
 assert.equal(x.decisionAuthority,false);
 assert.equal(x.selectedFamily,null);
 return {
  V1:x.day.uncontestedRootIds.length>0,
  V2:x.actors.some(a=>a.layer==='visible'&&['peer','resource'].includes(a.role)),
  V3:!x.actors.some(a=>a.layer==='visible'&&a.role==='wealth'),
  V4:principal[0].role!=='output',
  hiddenWealth:x.actors.filter(a=>a.layer==='hidden'&&a.role==='wealth').map(a=>a.id)
 };
}
test('frozen author contrasts falsify the four blanket vetoes on exposed examples',()=>{
 const rows=contrast.rows.map(c=>({...c,...inspect(intake.cases.find(x=>x.id===c.id))}));
 const expected={
  V1:['F01','J03','O02','O03','O04','O05'],
  V2:['F02','F03','F05','J02','J03','J04','J05','O01','O02','O03','O05'],
  V3:['O03','O05'],
  V4:['O05']
 };
 for(const v of contrast.literalVetoTests){
  const eligible=rows.filter(r=>v.families.includes(r.family));
  assert.equal(eligible.length,['V1','V2'].includes(v.id)?15:5);
  assert.deepEqual(eligible.filter(r=>r[v.id]).map(r=>r.id),expected[v.id]);
 }
 assert.ok(rows.filter(r=>['O03','O05'].includes(r.id)).every(r=>r.hiddenWealth.length));
 assert.ok(rows.every(r=>r.independentGold===false));
});
test('weak ordinary comparators are descriptive controls, not negative gold',()=>{
 const rows=contrast.negativeControls.ids.map(id=>({id,...inspect(ordinary.cases.find(c=>c.id===id))}));
 assert.deepEqual(rows.filter(r=>r.V1).map(r=>r.id),['XU13']);
 assert.equal(rows.filter(r=>r.V2).length,5);
 assert.deepEqual(rows.filter(r=>r.V3).map(r=>r.id),['XU14']);
 assert.equal(rows.filter(r=>r.V4).length,5);
});
