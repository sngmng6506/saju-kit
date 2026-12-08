import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzePalaceStars,projectPalaceStars,listPalaceStarDefinitions,PALACE_STARS_VERSION,PALACE_STARS_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {projectPalaceStarChart} from '../../src/features/service/palace-stars-v1.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
const opts={policy:PALACE_STARS_VERSION,convention:PALACE_STARS_CONVENTION},birthBasis='verified-chart';
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const fixture=xs=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,{stem:xs[i][0],branch:xs[i][1],text:xs[i]}]))});
test('school examples distinguish subject prototype from actual-day relation',()=>{
 // Source 3094 uses Ren day/Geng month/Ding hour; source 3094 also uses Jia day/Ji month.
 const a=projectPalaceStarChart(fixture(['계사','경신','임오','정미']),birthBasis);
 const star=(r,id)=>r.palaces.find(x=>x.id===id).occupants[0];
 assert.equal(star(a,'day-stem').schoolTenGod,'식신');assert.equal(star(a,'day-stem').canonicalTenGod,'비견');
 assert.equal(star(a,'month-stem').schoolTenGod,'편인');assert.equal(star(a,'hour-stem').schoolTenGod,'정재');
 const b=projectPalaceStarChart(fixture(['계사','기미','갑자','경오']),birthBasis);
 assert.equal(star(b,'day-stem').schoolTenGod,'편재');assert.equal(star(b,'month-stem').schoolTenGod,'정재');
 assert.equal(b.palaces.find(x=>x.id==='day-branch').occupants.find(x=>x.stem==='계').schoolTenGod,'정인');
 const defs=listPalaceStarDefinitions();assert.equal(defs.length,8);
 assert.deepEqual(defs.find(x=>x.id==='month-branch').palaceStars,['정관','편관']);
 assert.deepEqual(defs.find(x=>x.id==='day-stem').palaceStars,['비견','겁재']);
 assert.equal(defs.filter(x=>x.comparison?.basis==='secondary-attribution-only').length,2);
 defs[0].palaceStars.length=0;assert.equal(listPalaceStarDefinitions()[0].palaceStars.length,1);
});
test('120 natal cases: palace, occurrence and canonical star parity, missing-hour scope',()=>{
 const counts={charts:0,palaces:0,occupants:0,subjectDifferences:0,partial:0};const dayStems=new Set(),branchSet=new Set();
 for(let i=0;i<120;i++){
 const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
 const chart=getSaju(birth),r=analyzePalaceStars({birth,birthBasis,...opts});
 assert.equal(r.palaces.length,8);assert.equal(r.actualOutcome,null);assert.equal(r.selectionAuthority,false);assert.equal(r.completeHour,chart.pillars.hour!==null);
 for(const p of r.palaces){
  const q=chart.pillars[p.position];assert.equal(p.available,!!q);
  if(!q){assert.deepEqual(p.occupants,[]);assert.equal(p.principalActorId,null);continue;}
  const expected=p.layer==='stem'?[{id:'visible:'+p.position,stem:q.stem,hiddenRole:null}]:getHiddenStems(q.branch).map(h=>({id:'hidden:'+p.position+':'+h.stem,stem:h.stem,hiddenRole:h.role}));
  assert.deepEqual(p.occupants.map(({id,stem,hiddenRole})=>({id,stem,hiddenRole})),expected);
  assert.equal(p.principalActorId,expected.find(a=>a.hiddenRole==='principal')?.id??null);
  for(const a of p.occupants){
   assert.equal(a.canonicalTenGod,tenGodForStem(chart.pillars.day.stem,a.stem));
   assert.equal(a.referenceStem,p.id==='day-stem'?'경':chart.pillars.day.stem);
   assert.equal(a.schoolTenGod,tenGodForStem(a.referenceStem,a.stem));
   assert.equal(a.matchesPalaceStar,p.palaceStars.includes(a.schoolTenGod));
   assert.equal(a.actualTrait,null);
   if(a.schoolTenGod!==a.canonicalTenGod){assert.equal(p.id,'day-stem');counts.subjectDifferences++;}
   counts.occupants++;
  }
  if(p.layer==='branch')branchSet.add(q.branch);counts.palaces++;
 }
 dayStems.add(chart.pillars.day.stem);counts.charts++;counts.partial+=Number(!r.completeHour);
 }
 assert.equal(dayStems.size,10);assert.equal(branchSet.size,12);
 console.log('V42_PALACE_STARS '+JSON.stringify({...counts,dayStems:dayStems.size,branches:branchSet.size}));
});
test('public reuse, explicit school opt-in and restricted input',()=>{
 const birth=birthFor(3),input={birth,birthBasis,...opts};
 const c=analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectPalaceStars(c,opts),analyzePalaceStars(input));
 const restricted=analyzeComprehensiveChart({birth,birthBasis:'provisional-chart',policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectPalaceStars(restricted,opts).palaces,[]);
 assert.deepEqual(analyzePalaceStars({...input,birthBasis:'provisional-chart'}).palaces,[]);
 for(const x of [{policy:'bad'},{convention:undefined},{convention:'ha'},{birthBasis:'bad'},{target:{}}])assert.throws(()=>analyzePalaceStars({...input,...x}));
});
