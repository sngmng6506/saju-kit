import test from 'node:test';
import assert from 'node:assert/strict';
import {enumerateTemporalRoutes} from './temporal-new-routes-v1.mjs';
const actor=(id,position,stem,element,tenGod,layer='visible')=>({id,position,stem,element,tenGod,layer});
const day=actor('visible:day','day','갑','wood','비견');
const food=actor('hidden:month:병','month','병','fire','식신','hidden');
const owl=actor('visible:year','year','임','water','편인');
const arrival=(layer,stem,element,tenGod,location='stem')=>({layer,arrivals:[{stem,element,tenGod,location}]});
const input={family:'food',candidateId:'p',actors:[day,food,owl],anchorIds:[food.id]};
test('incoming wealth creates food wealth and exact rescue without replacing anchor',()=>{
 const rows=enumerateTemporalRoutes({...input,arrivals:[arrival('seun','무','earth','편재')]});
 assert.equal(rows.length,2);
 const s=rows.find(x=>x.ruleId==='food-wealth'),r=rows.find(x=>x.ruleId==='food-wealth-rescue');
 assert.ok(s&&r);assert.deepEqual(r.requiredTransitLayers,['seun']);
 assert.equal(r.threat.ruleId,'food-owl');assert.ok(r.threat.witnessId.includes(owl.id));
 assert.ok(rows.every(x=>x.effective===null&&x.participants.some(a=>a.actorId===food.id)));
});
test('hidden arrivals are not promoted and no-arrival baseline emits no routes',()=>{
 assert.deepEqual(enumerateTemporalRoutes({...input,arrivals:[]}),[]);
 assert.deepEqual(enumerateTemporalRoutes({...input,arrivals:[arrival('seun','무','earth','편재','hidden-stem')]}),[]);
});
test('new damage and rescue retain exact cross-layer dependencies',()=>{
 const rows=enumerateTemporalRoutes({...input,actors:[day,food],arrivals:[arrival('daeun','임','water','편인'),arrival('seun','무','earth','편재')]});
 const d=rows.find(x=>x.ruleId==='food-owl'),r=rows.find(x=>x.ruleId==='food-wealth-rescue');
 assert.ok(d&&r);assert.equal(r.threat.witnessId,d.witnessId);
 assert.deepEqual(r.requiredTransitLayers,['daeun','seun']);
});
test('day reference remains natal in killing control and incoming stem cannot replace month anchor',()=>{
 const k=actor('hidden:month:경','month','경','metal','편관','hidden');
 const rows=enumerateTemporalRoutes({family:'killing',candidateId:'k',actors:[day,k],anchorIds:[k.id],arrivals:[arrival('seun','병','fire','식신')]});
 const s=rows.find(x=>x.ruleId==='killing-food');assert.ok(s);
 assert.equal(s.participants.find(x=>x.role==='day').actorId,day.id);
 assert.equal(s.participants.find(x=>x.role==='target').actorId,k.id);
 assert.equal(s.edges.length,3);
});
