import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {listImageryKnowledge,getImageryKnowledge,analyzeImageryKnowledge,projectImageryKnowledge,IMAGERY_KNOWLEDGE_VERSION,IMAGERY_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {tenGodForStem} from '../../src/core/natal.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {describeTenGod} from '../../src/features/interpretation/ten-god-knowledge-v1.js';
const opts={policy:IMAGERY_KNOWLEDGE_VERSION,convention:IMAGERY_CONVENTION,birthBasis:'verified-chart'};
test('complete source-faceted catalog, distinct source types and detached access',()=>{
 const r=listImageryKnowledge();assert.equal(r.entries.length,32);assert.equal(new Set(r.entries.map(x=>x.id)).size,32);
 const celestial=['우레','바람','태양','별','노을','구름','달','서리','가을 이슬','봄비'];
 const geographic=['먹물 연못','버드나무 언덕','넓은 골짜기','푸른 숲','풀과 늪','큰 역참','봉화대','꽃 정원','큰 도읍','절의 종','불태운 들판','천상의 강'];
 assert.deepEqual(r.entries.filter(x=>x.category==='stem').map(x=>x.facets[0].labels[0]),celestial);
 assert.deepEqual(r.entries.filter(x=>x.category==='branch').map(x=>x.facets[0].labels[0]),geographic);
 for(const x of r.entries){
  assert.deepEqual(getImageryKnowledge(x.id),{...x,sources:r.sources.filter(s=>x.facets.some(f=>f.sourceId===s.id))});
  assert.ok(x.facets.every(f=>r.sources.some(s=>s.id===f.sourceId)));
  if(x.category==='ten-god'){assert.deepEqual(x.nativeKnowledge,describeTenGod(x.symbol));assert.equal(x.facets[0].sourceId,'native-ten-god');}
 }
 assert.equal(getImageryKnowledge('bad'),null);
 r.entries[0].facets[0].labels[0]='changed';assert.equal(getImageryKnowledge('stem:갑').facets[0].labels[0],'우레');
});
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
test('120 charts: exact occurrence and source closure, observed catalog coverage',()=>{
 const count={charts:0,partial:0,slots:0,visible:0,hidden:0,references:0};const cells=new Set();
 for(let i=0;i<120;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const p=getSaju(birth).pillars,r=analyzeImageryKnowledge({...opts,birth}),refs=new Set();
  assert.equal(r.actualOutcome,null);assert.equal(r.selectionAuthority,false);
  assert.equal(r.slots.length,4);assert.equal(r.completeHour,p.hour!==null);
  for(const s of r.slots){
   const q=p[s.position];assert.equal(s.available,!!q);
   if(!q){assert.equal(s.stemActorId,null);assert.equal(s.branchKnowledgeId,null);assert.deepEqual(s.hiddenActorIds,[]);continue;}
   const expected=[{id:'visible:'+s.position,stem:q.stem,role:null},...getHiddenStems(q.branch).map(h=>({id:'hidden:'+s.position+':'+h.stem,stem:h.stem,role:h.role}))];
   assert.equal(s.stemActorId,expected[0].id);assert.deepEqual(s.hiddenActorIds,expected.slice(1).map(a=>a.id));
   assert.equal(s.branchKnowledgeId,'branch:'+q.branch);refs.add(s.branchKnowledgeId);count.references++;count.slots++;
   for(const a of expected){
    const row=r.actors.find(x=>x.id===a.id),god=tenGodForStem(p.day.stem,a.stem);
    assert.equal(row.stem,a.stem);assert.equal(row.hiddenRole,a.role);assert.equal(row.tenGod,god);assert.equal(row.dayReference,a.id==='visible:day');
    assert.equal(row.stemKnowledgeId,'stem:'+a.stem);assert.equal(row.tenGodKnowledgeId,'ten-god:'+god);assert.equal(row.actualExpression,null);
    refs.add(row.stemKnowledgeId);refs.add(row.tenGodKnowledgeId);count.references+=2;count[a.role===null?'visible':'hidden']++;
   }
  }
  assert.equal(r.actors.length,r.slots.filter(s=>s.available).reduce((n,s)=>n+1+s.hiddenActorIds.length,0));
  assert.deepEqual(r.knowledge.map(k=>k.id).sort(),[...refs].sort());
  for(const k of r.knowledge){cells.add(k.id);assert.ok(k.facets.every(f=>r.sources.some(s=>s.id===f.sourceId)));}
  count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.equal(cells.size,32);
 console.log('V44_IMAGERY '+JSON.stringify({...count,observedEntries:cells.size}));
});
test('selected positions, comprehensive reuse, missing and provisional gates',()=>{
 const birth=birthFor(3),o={...opts,positions:['month']};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectImageryKnowledge(c,o),analyzeImageryKnowledge({...o,birth}));
 const q=analyzeImageryKnowledge({...o,birth});assert.ok(q.actors.every(a=>a.position==='month'));assert.deepEqual(q.slots.map(s=>s.position),['month']);
 const partial=analyzeImageryKnowledge({...opts,birth:{...birth,hh:null,mm:null},positions:['hour']});assert.equal(partial.status,'partial');assert.deepEqual(partial.actors,[]);assert.deepEqual(partial.knowledge,[]);
 const restricted=analyzeImageryKnowledge({...opts,birth,birthBasis:'provisional-chart'});assert.equal(restricted.status,'restricted');for(const k of ['slots','actors','knowledge','sources'])assert.deepEqual(restricted[k],[]);
 for(const x of [{policy:'bad'},{convention:'bad'},{positions:[]},{positions:['bad']},{positions:['day','day']},{target:{}}])assert.throws(()=>analyzeImageryKnowledge({...opts,birth,...x}));
});
