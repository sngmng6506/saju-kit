import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewFormationScope} from './formation-scope-v1.mjs';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
const packet=JSON.parse(readFileSync(new URL('./cross-author-following-intake-v1.json',import.meta.url),'utf8'));
const s='甲乙丙丁戊己庚辛壬癸',b='子丑寅卯辰巳午未申酉戌亥';
const ks='갑을병정무기경신임계',kb='자축인묘진사오미신유술해';
const chart=(ps,partial)=>({pillars:Object.fromEntries(ps.map((v,j)=>{
 const stem=ks[s.indexOf(v[0])],branch=kb[b.indexOf(v[1])];
 return [['year','month','day','hour'][j],partial&&j===3?null:{stem,branch,text:stem+branch}];
}))});
function inspect(c,partial=false){
 const saju=chart(c.pillars,partial),before=JSON.stringify(saju),x=reviewFormationScope({saju,birthBasis:'verified-chart'});
 assert.equal(JSON.stringify(saju),before);
 assert.equal(x.status,partial?'partial':'diagnostic');
 assert.equal(x.selectedFamily,null);assert.equal(x.decisionAuthority,false);
 assert.equal(x.day.independentSupportConfirmed,null);
 assert.ok(x.actions.every(e=>e.effective===null));
 assert.ok(x.formations.every(f=>f.transformationConfirmed===null));
 const day=stemInfo(saju.pillars.day.stem).element;
 const group=x.formations.filter(f=>f.layer==='branch'&&f.structurallyComplete&&['complete-three','complete-seasonal'].includes(f.classification)&&elementRelation(day,f.target).type==='control'&&elementRelation(day,f.target).direction==='left-to-right');
 const count=(role,layer)=>x.actors.filter(a=>a.role===role&&a.layer===layer).length;
 return {roots:x.day.uncontestedRootIds.length,contested:x.day.contestedRootIds.length,wealthGroups:group.length,peer:count('peer','visible'),resource:count('resource','visible'),hiddenResource:count('resource','hidden')};
}
for(const c of packet.cases)for(const partial of [false,true]){
 test(c.id+(partial?' partial':' complete')+' retains observation boundary',()=>{
  inspect(c,partial);
 });
}
test('source-scoped contrasts remain descriptive, not formation decisions',()=>{
 const row=id=>inspect(packet.cases.find(c=>c.id===id));
 const wealth=['W-F1','W-F2','X-F1','X-F2'].map(row);
 assert.deepEqual(wealth.map(r=>r.roots),[0,0,0,0]);
 assert.deepEqual(wealth.map(r=>r.contested),[1,1,0,0]);
 assert.deepEqual(wealth.map(r=>r.wealthGroups),[1,1,0,0]);
 assert.equal(row('W-K1').peer,1);assert.equal(row('W-K1').resource,0);assert.equal(row('W-K1').hiddenResource,0);
 for(const id of ['X-K1','X-K2','X-K3']){assert.equal(row(id).resource,1);assert.ok(row(id).hiddenResource>0);}
 const conflict=packet.cases.find(c=>c.id==='X-K1');
 assert.equal(conflict.formation,'not-formed');assert.equal(conflict.alternateClaims[0].formation,'formed');
 assert.ok(packet.cases.every(c=>c.independentGold===false));
});
