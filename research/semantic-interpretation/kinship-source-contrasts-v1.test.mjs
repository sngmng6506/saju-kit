import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeKinshipSourceContrasts} from './kinship-source-contrasts-v1.mjs';
import {analyzeKinship} from './kinship-v1.mjs';
import {getSaju} from '../../src/core/calendar.js';
const p=text=>({stem:text[0],branch:text[1],text});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,ps[i]?p(ps[i]):null]))});
const run=(saju,convention='classical-female-chart',birthBasis='verified-chart')=>analyzeKinshipSourceContrasts({saju,convention,birthBasis});
const pairs=['갑을','병정','무기','경신','임계'];
const totals={dayStems:0,conventionRuns:0,primaryActorRefs:0,alternativeActorRefs:0,spouseContrasts:0,sonContrasts:0,daughterContrasts:0,fallback:{true:0,false:0,null:0}};
const find=(r,clause)=>r.alternatives.find(x=>x.sourceRef.clause===clause);
function verify(r,row,stems){
 assert.deepEqual(row.targetStems,stems);
 const matches=r.actors.filter(a=>!a.isSelf&&stems.includes(a.stem));
 assert.deepEqual(row.actorIds,matches.map(a=>a.id));
 assert.equal(row.observed,stems.length?(matches.length?true:r.completeHour?false:null):null);
 assert.equal(row.effective,null);
}
for(const [i,pair] of pairs.entries())for(const [j,day] of [...pair].entries())test(day+' literal versus relative source contrast',()=>{
 const saju=chart(['갑자','을묘',day+(j?'축':'자'),'경신']),before=JSON.stringify(saju);
 const male=run(saju,'classical-male-chart'),female=run(saju);
 const previous=analyzeKinship({saju,birthBasis:'verified-chart',convention:'classical-male-chart',policy:'sanming-kinship-absolute-v1'});
 const base={ancestor:[],father:[pairs[(i+2)%5][0]],mother:[pairs[(i+4)%5][1]],siblings:[...pair]};
 for(const [r,child,spouse] of [[male,pairs[(i+3)%5],pairs[(i+2)%5][1]],[female,pairs[(i+1)%5],pairs[(i+3)%5][0]]]){
  const expected={...base,spouse:[spouse],children:[...child],'son-symbol':[child[0]],'daughter-symbol':[child[1]]};
  assert.equal(r.status,'diagnostic');assert.equal(r.decisionAuthority,false);assert.equal(r.actualFamily,null);assert.equal(r.relationshipQuality,null);
  assert.deepEqual(r.actors,previous.actors);
  assert.equal(new Set(r.actors.map(a=>a.id)).size,r.actors.length);
  for(const row of r.primary){verify(r,row,expected[row.role]);assert.equal(row.actualPerson,null);totals.primaryActorRefs+=row.actorIds.length;}
  for(const row of r.alternatives){assert.equal(row.selected,null);assert.equal(row.effective,null);totals.alternativeActorRefs+=row.actorIds?.length??0;}
  for(const row of r.palaces){assert.ok(row.available);assert.equal(row.branchContacts.length,3);assert.ok(row.branchContacts.every(c=>c.effect===null));}
  const conflict=find(r,'same-polarity-parent-alternative');assert.equal(conflict.scope,'unresolved-source-wording');for(const k of ['condition','targetStems','targetTenGods','actorIds','observed','selected','effective'])assert.equal(conflict[k],null);
  totals.conventionRuns++;
 }
 for(const old of previous.roles){const row=male.primary.find(x=>x.role===old.role);assert.deepEqual(row.targetStems,old.targetStems);assert.equal(row.observed,old.observed);assert.deepEqual(row.actorIds,male.actors.filter(a=>old.visibleIds.includes(a.id)||old.hiddenIds.includes(a.id)).map(a=>a.id));}
 const specs=[['relative-spouse-contrast','spouse',pairs[(i+3)%5][1-j],'spouseContrasts',j===0],['relative-output-son','son-symbol',pairs[(i+1)%5][j],'sonContrasts',j===1],['relative-output-daughter','daughter-symbol',pairs[(i+1)%5][1-j],'daughterContrasts',j===1]];
 for(const [clause,role,stem,count,diff] of specs){
  const row=find(female,clause);verify(female,row,[stem]);assert.equal(row.condition,true);assert.equal(row.scope,role==='spouse'?(day==='갑'?'explicit-jia-example':'analogical-extension'):'explicit-general-clause');
  assert.equal(row.targetStems[0]!==female.primary.find(x=>x.role===role).targetStems[0],diff);if(diff)totals[count]++;
  assert.equal(find(male,clause),undefined);
 }
 assert.equal(JSON.stringify(saju),before);totals.dayStems++;
});
const fallbackCases=[
 ['observed complete', ['무인','임신','갑오','병인'],true],
 ['mother present', ['무인','임신','갑자','병인'],false],
 ['father hidden', ['경신','임신','갑오','병오'],true], // Shen contains Wu; verify hidden evidence.
 ['alternate absent',['무오','병오','갑오','병인'],false],
 ['partial unknown',['무인','임신','갑오',null],null],
 ['partial opposed',['무인','임신','갑자',null],false],
 ['outside named scope',['무인','임신','병오','병인'],false],
 ['yin day named scope',['무인','임신','을묘','병인'],true]
];
for(const [label,ps,expected] of fallbackCases)test('fallback '+label,()=>{
 const r=run(chart(ps)),x=find(r,'jia-yi-ren-mother-fallback');
 assert.equal(x.condition,expected);assert.equal(x.selected,null);assert.equal(x.scope,'explicit-jia-yi-only');
 const observe=stem=>r.actors.some(a=>!a.isSelf&&a.stem===stem)?true:r.completeHour?false:null;
 assert.deepEqual(x.premises,{jiaOrYi:['갑','을'].includes(ps[2][0]),primaryMotherAbsent:observe('계')===null?null:!observe('계'),fatherObserved:observe('무'),alternateMotherObserved:observe('임')});
 assert.deepEqual(x.targetStems,x.premises.jiaOrYi?['임']:[]);verify(r,x,x.targetStems);
 totals.fallback[String(expected)]++;
});
test('missing/provisional scope and explicit convention',()=>{
 const saju=chart(['갑자','갑자','갑자',null]),r=run(saju);
 assert.equal(r.status,'partial');assert.equal(r.palaces.at(-1).available,false);assert.equal(r.palaces.at(-1).branchContacts,null);
 assert.ok(r.actors.every(a=>a.position!=='hour'));
 for(const row of r.primary)if(!row.actorIds.length)assert.equal(row.observed,null);
 const q=run(saju,'classical-female-chart','provisional-chart');assert.equal(q.status,'unavailable');for(const k of ['actors','palaces','primary','alternatives'])assert.equal(q[k],null);
 assert.throws(()=>run(saju,'unknown'),/explicit/);assert.throws(()=>run(saju,'classical-female-chart','unknown'),/birth basis/);
});
test('calendar control and independent policy arrays',()=>{
 const saju=getSaju({y:2000,m:6,d:15,hh:12,mm:0}),r=run(saju),b=run(saju);
 assert.deepEqual(r,b);r.palaces[0].roles.push('probe');r.primary[0].targetStems.push('갑');assert.deepEqual(run(saju),b);
});
test.after(()=>console.log('E1_CONTRAST_TOTALS '+JSON.stringify(totals)));
