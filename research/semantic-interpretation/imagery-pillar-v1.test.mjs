import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {listPillarImagery,getPillarImagery,analyzePillarImagery,projectPillarImagery,PILLAR_IMAGERY_VERSION,IMAGERY_CONVENTION,lookupNayin,analyzeImageryKnowledge,IMAGERY_KNOWLEDGE_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {stemInfo,branchElement,elementRelation} from '../../src/core/elements.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {lifeStage} from '../../src/core/root-dynamics.js';
const opts={policy:PILLAR_IMAGERY_VERSION,convention:IMAGERY_CONVENTION,birthBasis:'verified-chart'};
test('all 60 legal pillars, 30 images, native parity and aliases',()=>{
 const r=listPillarImagery();assert.equal(r.entries.length,60);assert.equal(r.nayinImages.length,30);assert.equal(r.vocabulary.length,22);
 const expected='海中金 爐中火 大林木 路傍土 劍鋒金 山頭火 澗下水 城頭土 白鑞金 楊柳木 井泉水 屋上土 霹靂火 松柏木 長流水 沙中金 山下火 平地木 壁上土 金泊金 覆燈火 天河水 大驛土 釵釧金 桑柘木 大溪水 沙中土 天上火 石榴木 大海水'.split(' ');
 assert.deepEqual(r.nayinImages.map(n=>n.sourceName),expected);
 const phases=['incipient','emerging','flourishing','manifest','harvest','return'];
 let mismatches=0;
 for(let i=0;i<60;i++){
  const p=pillarFromIndex(i),e=r.entries[i],n=lookupNayin(p),image=r.nayinImages[Math.floor(i/2)],h=getHiddenStems(p.branch),s=stemInfo(p.stem).element,b=branchElement(p.branch);
  assert.deepEqual(e.pillar,p);assert.deepEqual(e.nayin,n);assert.equal(e.nayinImageId,image.id);assert.equal(image.nativeHanja,n.hanja);assert.equal(image.element,n.element);
  assert.equal(image.branchPhase.id,phases[Math.floor(i%12/2)]);assert.equal(image.oppositeImageId,r.nayinImages[(Math.floor(i/2)+15)%30].id);assert.equal(e.oppositePillarId,'pillar:'+pillarFromIndex(i+30).text);
  assert.deepEqual(e.surface.relation,elementRelation(s,b));assert.equal(e.seat.lifeStage,lifeStage(p.stem,p.branch));
  assert.deepEqual(e.seat.hidden,h.map(x=>({...x,stemKnowledgeId:'stem:'+x.stem,relativeTenGod:tenGodForStem(p.stem,x.stem),relation:elementRelation(s,x.element)})));
  assert.deepEqual(e.seat.exactRootRoles,h.filter(x=>x.stem===p.stem).map(x=>x.role));assert.deepEqual(e.seat.sameElementRootRoles,h.filter(x=>x.element===s).map(x=>x.role));
  assert.equal(e.actualImage,null);assert.equal(e.seat.effectiveRoot,null);
  assert.deepEqual(getPillarImagery(p.text).entry,e);assert.deepEqual(getPillarImagery(p.text).nayinImage,image);
  for(const id of [e.stemKnowledgeId,e.branchKnowledgeId,...e.seat.hidden.map(h=>h.stemKnowledgeId)])assert.ok(r.vocabulary.some(k=>k.id===id));
  mismatches+=Number(n.element!==s&&n.element!==b);
 }
 assert.ok(mismatches>0);assert.equal(getPillarImagery('갑축'),null);assert.equal(getPillarImagery('甲子'),null);
 const first=getPillarImagery('갑자');assert.equal(first.entry.nayin.element,'metal');first.entry.seat.hidden.length=0;assert.ok(getPillarImagery('갑자').entry.seat.hidden.length>0);
 console.log('V44_PILLAR_CATALOG '+JSON.stringify({pillars:60,nayinImages:30,aliases:r.nayinImages.filter(i=>i.namingVariant).length,surfaceDistinct:mismatches}));
});
test('120 natal charts: exact local/canonical distinction and source closure',()=>{
 const count={charts:0,partial:0,slots:0,bindings:0,relativeDifferences:0},seen=new Set(),images=new Set();
 for(let i=0;i<120;i++){
  const birth={y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:i%12===0?null:(i*5+3)%23,mm:i%12===0?null:0};
  const p=getSaju(birth).pillars,r=analyzePillarImagery({...opts,birth});
  assert.deepEqual(r.knowledge,analyzeImageryKnowledge({...opts,birth,policy:IMAGERY_KNOWLEDGE_VERSION}));
  const used=new Set(),usedImages=new Set();
  for(const slot of r.slots){
   const q=p[slot.position];assert.equal(slot.available,!!q);if(!q){assert.equal(slot.pillarId,null);assert.deepEqual(slot.seatBindings,[]);continue;}
   const e=r.entries.find(x=>x.id===slot.pillarId);assert.deepEqual(e.pillar,{stem:q.stem,branch:q.branch,text:q.text});assert.deepEqual(e,getPillarImagery(q.text).entry);
   used.add(e.id);usedImages.add(e.nayinImageId);seen.add(e.id);images.add(e.nayinImageId);
   assert.deepEqual(slot.seatBindings.map(x=>x.actorId),slot.hiddenActorIds);
   for(const h of slot.seatBindings){assert.equal(h.canonicalTenGod,tenGodForStem(p.day.stem,h.stem));assert.equal(h.seatRelativeTenGod,tenGodForStem(q.stem,h.stem));assert.equal(h.actualEffect,null);count.bindings++;count.relativeDifferences+=Number(h.canonicalTenGod!==h.seatRelativeTenGod);}
   count.slots++;
  }
  assert.deepEqual(r.entries.map(x=>x.id).sort(),[...used].sort());assert.deepEqual(r.nayinImages.map(x=>x.id).sort(),[...usedImages].sort());assert.equal(r.actualOutcome,null);assert.equal(r.selectionAuthority,false);
  count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.relativeDifferences>0);
 console.log('V44_PILLAR_NATAL '+JSON.stringify({...count,observedPillars:seen.size,observedImages:images.size}));
});
test('projection and selected/restricted contract',()=>{
 const birth={y:1990,m:5,d:15,hh:12,mm:0},c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const o={...opts,positions:['month']};assert.deepEqual(projectPillarImagery(c,o),analyzePillarImagery({...o,birth}));
 const r=analyzePillarImagery({...o,birth});assert.equal(r.slots.length,1);assert.equal(r.entries.length,1);assert.equal(r.nayinImages.length,1);
 const q=analyzePillarImagery({...opts,birth,birthBasis:'provisional-chart'});assert.equal(q.status,'restricted');for(const k of ['slots','entries','nayinImages'])assert.deepEqual(q[k],[]);
 const partial=analyzePillarImagery({...opts,birth:{...birth,hh:null,mm:null},positions:['hour']});assert.equal(partial.status,'partial');assert.deepEqual(partial.entries,[]);assert.deepEqual(partial.nayinImages,[]);
 for(const x of [{policy:'bad'},{convention:'bad'},{positions:['bad']},{target:{}}])assert.throws(()=>analyzePillarImagery({...opts,birth,...x}));
});
