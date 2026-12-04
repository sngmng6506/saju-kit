import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeNatalStructure} from '../../src/core/natal.js';
import {elementRelation} from '../../src/core/elements.js';
import {STEMS,BRANCHES,monthPillarForYear} from '../../src/core/ganji.js';

const fixture=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const cases=Object.fromEntries(Object.entries({liu:'zp-3750-10',chang:'zp-3750-06',jia:'zp-3756-04'}).map(([k,id])=>[k,fixture.cases.find(c=>c.id===id).pillars]));
const positions=['year','month','day','hour'];
const run=ps=>analyzeNatalStructure({saju:{pillars:Object.fromEntries(positions.map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))}});
const actors=r=>positions.flatMap(p=>r.pillars[p]?[{id:'visible:'+p,...r.pillars[p].stem},...r.pillars[p].branch.hiddenStems.map(h=>({id:'hidden:'+p+':'+h.stem,...h}))]:[]);
const v=p=>'visible:'+p;
const god=(r,p)=>r.pillars[p].stem.tenGod;
const principal=r=>r.pillars.month.branch.hiddenStems.find(x=>x.role==='principal');
function directed(r,a,b,kind){
 const byId=new Map(actors(r).map(x=>[x.id,x]));
 assert.ok(byId.has(a)&&byId.has(b));
 const e=elementRelation(byId.get(a).element,byId.get(b).element);
 assert.equal(e.type,kind);assert.equal(e.direction,'left-to-right');
}
test('classical fixtures retain pillar and month/hour stem correspondence',()=>{
 for(const ps of Object.values(cases)){
  assert.equal(run(ps).metadata.completeHour,true);
  assert.equal(monthPillarForYear(1984+STEMS.indexOf(ps[0][0]),BRANCHES.indexOf(ps[1][1])).text,ps[1]);
  assert.equal(STEMS[(2*(STEMS.indexOf(ps[2][0])%5)+BRANCHES.indexOf(ps[3][1]))%10],ps[3][0]);
 }
});
test('Liu: literal relations survive intervening food placement',()=>{
 const r=run(cases.liu);
 assert.deepEqual(['year','month','hour'].map(p=>god(r,p)),['편재','식신','편관']);
 assert.equal(principal(r).tenGod,'식신');
 directed(r,v('year'),v('hour'),'generate');
 directed(r,v('month'),v('year'),'generate');
 directed(r,v('month'),v('hour'),'control');
});
test('Chang: distinct resource paths and residual wealth remain visible in evidence',()=>{
 const r=run(cases.chang),a=actors(r);
 assert.equal(principal(r).tenGod,'식신');
 assert.equal(god(r,'hour'),'편관');
 assert.deepEqual(a.filter(x=>x.id.startsWith('visible:')&&x.tenGod==='편인').map(x=>x.id),[v('year'),v('month')]);
 for(const p of ['year','month']){
  directed(r,v('hour'),v(p),'generate');
  directed(r,v(p),v('day'),'generate');
  directed(r,v(p),'hidden:month:을','control');
 }
 assert.ok(!a.some(x=>x.id.startsWith('visible:')&&['정재','편재'].includes(x.tenGod)));
 const w=a.find(x=>x.id==='hidden:hour:정');
 assert.equal(w.tenGod,'편재');assert.equal(w.role,'residual');
});
test('Jia: two distinct killings and their literal control edges',()=>{
 const r=run(cases.jia);
 assert.deepEqual(['year','month','hour'].map(p=>god(r,p)),['편관','식신','편관']);
 for(const p of ['year','hour']){
  directed(r,v('month'),v(p),'control');
  directed(r,v(p),v('day'),'control');
 }
 directed(r,v('day'),v('month'),'generate');
});
test('partial charts do not manufacture hour actors',()=>{
 for(const ps of Object.values(cases)){
  const r=run([...ps.slice(0,3),null]);
  assert.equal(r.metadata.completeHour,false);
  assert.equal(r.pillars.hour,null);
  assert.ok(actors(r).every(x=>!x.id.includes(':hour')));
 }
});
