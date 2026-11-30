import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeShinsal,analyzeSaju,getSaju,getYeokmaBranch,movementV6} from '../src/index.js';
import {twelveForBranch,voidBranches} from '../src/features/shinsal/rules.js';
import {pillarFromIndex,BRANCHES} from '../src/core/ganji.js';
const run=(saju,birthBasis='verified-chart')=>analyzeShinsal({saju,birthBasis,policy:'shinsal-observations-v1'});
const p=s=>({stem:s[0],branch:s[1],text:s});
const chart=(year,month,day,hour)=>({pillars:{year:p(year),month:p(month),day:p(day),hour:hour?p(hour):null}});
test('all 144 twelve-star cells are bijective and preserve existing movement conventions',()=>{
 for(const b of BRANCHES){
  const rows=twelveForBranch(b);
  assert.equal(new Set(rows.map(r=>r.branch)).size,12);
  assert.equal(new Set(rows.map(r=>r.id)).size,12);
  assert.equal(rows.find(r=>r.id==='yeokma').branch,getYeokmaBranch(b));
  assert.equal(rows.find(r=>r.id==='jisal').branch,movementV6.getJisalBranch(b));
 }
 assert.deepEqual(twelveForBranch('자').map(r=>r.branch),[...'사오미신유술해자축인묘진']);
});
test('all 60 day pillars have exactly the two branches absent in their ten-day cycle',()=>{
 for(let i=0;i<60;i++){
  const p=pillarFromIndex(i),present=new Set(Array.from({length:10},(_,j)=>pillarFromIndex(Math.floor(i/10)*10+j).branch));
  assert.deepEqual(new Set(voidBranches(p)),new Set(BRANCHES.filter(b=>!present.has(b))));
 }
 assert.deepEqual(voidBranches(pillarFromIndex(0)),['술','해']);
});
test('source conventions preserve basis and position, no duplicate dohwa',()=>{
 const r=run(chart('정축','병오','신축','임진'));
 assert.equal(r.status,'observed');
 assert.deepEqual(r.observations.filter(o=>o.id==='baekho').map(o=>o.target.position),['year']);
 assert.equal(r.observations.filter(o=>o.id==='hwagae'&&o.target.position==='day').length,2);
 assert.ok(r.observations.some(o=>o.id==='cheonEul'&&o.target.position==='month'));
 assert.ok(!r.observations.some(o=>o.id==='yangin'));
 assert.ok(r.observations.filter(o=>o.id==='nyeonsal').every(o=>o.aliases.includes('도화살')));
 const g=run(chart('경진','갑자','경술','병자'));
 assert.deepEqual(g.observations.filter(o=>o.id==='goegang').map(o=>o.target.position),['day']);
 assert.equal(r.score,null);assert.equal(r.effectsConfirmed,false);
});
test('partial and provisional charts do not infer missing positions; no caller authority',()=>{
 const c=chart('정축','병오','신축',null),before=JSON.stringify(c),r=run(c);
 assert.equal(r.status,'partial');assert.deepEqual(r.missingPositions,['hour']);assert.ok(r.observations.every(o=>o.target.position!=='hour'));
 assert.ok(r.rules.some(r=>r.missingPositions.includes('hour')));
 const u=run(c,'provisional-chart');assert.equal(u.status,'unavailable');assert.equal(u.voidBranches,null);assert.deepEqual(u.observations,[]);
 assert.equal(JSON.stringify(c),before);
 assert.throws(()=>analyzeShinsal({saju:c,birthBasis:'verified-chart',policy:'unknown'}));
 assert.throws(()=>run(chart('갑축','병오','신축',null)));
});
test('facade shinsal module preserves independent result',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0},r=analyzeSaju({birth,birthBasis:'verified-chart',modules:['shinsal']});
 assert.deepEqual(r.modules.shinsal.result,run(getSaju(birth)));
 assert.deepEqual(Object.keys(r.modules),['shinsal']);
});
