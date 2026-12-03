import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeKinship} from './kinship-v1.mjs';
import {getSaju} from '../../src/core/calendar.js';
const p=text=>({stem:text[0],branch:text[1],text});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,ps[i]?p(ps[i]):null]))});
const policies=['ziping-kinship-relative-v1','sanming-kinship-absolute-v1'];
const input=(saju,policy,birthBasis='verified-chart')=>({saju,policy,birthBasis,convention:'classical-male-chart'});
const stemPairs=['갑을','병정','무기','경신','임계'];
const totals={comparisons:0,differentFather:0,differentMother:0,differentSpouse:0,actorRefs:0,partialUnknown:0};
for(const [i,pair] of stemPairs.entries())for(const [j,day] of [...pair].entries())test(day+' source assignment and local evidence',()=>{
 const saju=chart(['갑자','을묘',day+(j?'축':'자'),'경신']),before=JSON.stringify(saju);
 const [a,b]=policies.map(policy=>analyzeKinship(input(saju,policy)));
 const relative={father:stemPairs[(i+2)%5][j],mother:stemPairs[(i+4)%5][1-j],spouse:stemPairs[(i+2)%5][1-j],siblings:day,children:stemPairs[(i+3)%5]};
 const absolute={father:stemPairs[(i+2)%5][0],mother:stemPairs[(i+4)%5][1],spouse:stemPairs[(i+2)%5][1],siblings:pair,children:stemPairs[(i+3)%5]};
 for(const [result,expected] of [[a,relative],[b,absolute]]){
  assert.equal(result.status,'diagnostic');assert.equal(result.actualFamily,null);assert.equal(result.decisionAuthority,false);
  assert.equal(new Set(result.actors.map(x=>x.id)).size,result.actors.length);
  for(const x of result.roles){
   const stems=[...(expected[x.role]??'')];assert.deepEqual(x.targetStems,stems);
   const matches=result.actors.filter(q=>!q.isSelf&&stems.includes(q.stem));
   assert.deepEqual(x.visibleIds,matches.filter(q=>q.layer==='visible').map(q=>q.id));
   assert.deepEqual(x.hiddenIds,matches.filter(q=>q.layer==='hidden').map(q=>q.id));
   assert.deepEqual(x.samePalaceIds,matches.filter(q=>x.palacePositions.includes(q.position)).map(q=>q.id));
   assert.equal(x.observed,stems.length?matches.length>0:null);
   assert.equal(x.actualPerson,null);assert.equal(x.effective,null);assert.equal(x.relationshipQuality,null);
   totals.actorRefs+=matches.length;
  }
  for(const z of result.palaces){assert.equal(z.contacts.length,3);assert.ok(z.contacts.every(q=>q.effect===null));}
 }
 assert.equal(JSON.stringify(saju),before);
 for(const role of ['father','mother','spouse']){
  const differs=JSON.stringify(a.roles.find(x=>x.role===role).targetStems)!==JSON.stringify(b.roles.find(x=>x.role===role).targetStems);
  assert.equal(differs,j===1);if(differs)totals['different'+role[0].toUpperCase()+role.slice(1)]++;
 }
 totals.comparisons++;
});
test('partial zero is unknown and provisional suppresses interpretation',()=>{
 const saju=chart(['갑자','갑자','갑자',null]);
 for(const policy of policies){
  const a=analyzeKinship(input(saju,policy));assert.equal(a.status,'partial');assert.equal(a.palaces.at(-1).available,false);assert.equal(a.palaces.at(-1).contacts,null);
  assert.ok(a.actors.every(x=>x.position!=='hour'));
  for(const x of a.roles)if(!x.visibleIds.length&&!x.hiddenIds.length){assert.equal(x.observed,null);totals.partialUnknown++;}
  const b=analyzeKinship(input(saju,policy,'provisional-chart'));assert.equal(b.status,'unavailable');assert.equal(b.roles,null);assert.equal(b.palaces,null);assert.equal(b.actors,null);
 }
});
test('calendar-realizable input, policy arrays independent, explicit convention',()=>{
 const saju=getSaju({y:2000,m:6,d:15,hh:12,mm:0});
 for(const policy of policies){
  const a=analyzeKinship(input(saju,policy)),b=analyzeKinship(input(saju,policy));assert.deepEqual(a,b);
  a.palaces[0].roleIds.push('test');assert.ok(!analyzeKinship(input(saju,policy)).palaces[0].roleIds.includes('test'));
 }
 assert.throws(()=>analyzeKinship({...input(saju,policies[0]),convention:undefined}),/explicit/);
 assert.throws(()=>analyzeKinship({...input(saju,policies[0]),policy:'unknown'}),/unsupported/);
 assert.throws(()=>analyzeKinship({...input(saju,policies[0]),birthBasis:'invalid'}),/invalid birth/);
 assert.throws(()=>analyzeKinship(input(chart(['갑축','을묘','갑자',null]),policies[0])));
});
test.after(()=>console.log('KINSHIP_TOTALS '+JSON.stringify(totals)));
