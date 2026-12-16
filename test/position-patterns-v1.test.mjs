import test from 'node:test';
import assert from 'node:assert/strict';
import {projectPositionPatterns as project} from '../src/features/auxiliary/position-patterns-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {analyzeClassicalPatterns,expandClassicalPatterns,CLASSICAL_PATTERNS_VERSION} from '../src/features/auxiliary/classical-patterns-v1.js';
import {getSaju} from '../src/core/calendar.js';
import {tenGodForStem} from '../src/core/natal.js';
import {stemInfo,branchElement,elementRelation} from '../src/core/elements.js';
import {getHiddenStems} from '../src/core/hidden-stems.js';
import {listFunctionalPatterns} from '../src/features/auxiliary/functional-patterns-v1.js';
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const input={policy:COMPREHENSIVE_CHART_VERSION,birth,birthBasis:'verified-chart',gender:'남'};
const pillar=text=>({stem:text[0],branch:text[1],text});
const chart={pillars:{year:pillar('정축'),month:pillar('병오'),day:pillar('신축'),hour:pillar('임진')}};
const position=(chart,opts={})=>project(chart,{birthBasis:'verified-chart',...opts});
function checkNull(obj){
 if(!obj||typeof obj!=='object')return;
 for(const [k,v] of Object.entries(obj)){
  if(k.startsWith('actual'))assert.equal(v,null,k);
  else if(k==='selectionAuthority')assert.equal(v,false);
  else checkNull(v);
 }
}
test('visible hour element uniqueness is independent of hidden occurrence uniqueness',()=>{
 const r=position(chart),h=r.hourSingleElement;
 assert.equal(r.surfaceInventory.length,8);
 assert.equal(h.label,'시상일위 상관 구조');
 assert.equal(h.status,'structural-match');
 assert.equal(h.anchor.tenGod,'상관');
 assert.equal(h.visibleStems.elementCount,1);
 assert.equal(h.surfaceEight.elementCount,1);
 assert.equal(h.surfaceEight.elementUnique,true);
 assert.equal(h.expandedOccurrences.elementCount,4);
 assert.equal(h.expandedOccurrences.elementUnique,false);
 assert.equal(h.expandedOccurrences.tenGodUnique,true);
 assert.equal(h.classicalNameContext,null);
 checkNull(r);
});
test('same-element repetition is not the same as same ten-god repetition',()=>{
 const changed={pillars:{...chart.pillars,year:pillar('계축')}};
 const r=position(changed).hourSingleElement;
 assert.equal(r.status,'not-matched');
 assert.equal(r.surfaceEight.elementCount,2);
 assert.equal(r.surfaceEight.tenGodCount,1);
 const branchRepeat={pillars:{...chart.pillars,hour:pillar('임자')}};
 const b=position(branchRepeat).hourSingleElement;
 assert.equal(b.visibleStems.elementUnique,true);
 assert.equal(b.surfaceEight.elementUnique,false);
 assert.equal(b.surfaceEight.elementCount,2);
 assert.ok(b.surfaceEight.sameElementIds.includes('surface:branch:hour'));
 const sameDay={pillars:{...chart.pillars,hour:pillar('신축')}};
 assert.equal(position(sameDay).hourSingleElement.surfaceEight.elementUnique,false);
});
test('same-pillar surface resource and hurting officer retained without duplicate hidden alias',()=>{
 const r=position(chart),h=r.pillarPatterns.find(p=>p.id==='hour:hurting-wears-resource');
 assert.equal(h.label,'시주 상관패인');
 assert.equal(h.visibility,'surface');
 assert.equal(h.status,'structural-match');
 assert.equal(h.witnesses.length,1);
 assert.deepEqual(h.witnesses[0].participants.map(a=>[a.glyph,a.tenGod,a.layer]),[['진','정인','branch'],['임','상관','visible']]);
 assert.deepEqual(h.witnesses[0].participants.map(a=>a.nativeActorId),['hidden:hour:무','visible:hour']);
 assert.equal(r.pillarPatterns.find(p=>p.id==='hour:hurting-generates-wealth').visibility,'hidden-only');
 assert.equal(r.pillarPatterns.find(p=>p.id==='hour:food-generates-wealth').visibility,'hidden-only');
 assert.ok(r.pillarPatterns.every(p=>p.position!=='day'||p.witnesses.every(w=>w.participants.every(a=>a.id!=='visible:day'))));
});
test('existing native witness is linked only by ordered exact participant IDs',()=>{
 const source={patterns:[{id:'hurting-wears-resource',status:'native-route-linked',witnesses:[
  {participantIds:['hidden:month:기','visible:hour']},
  {participantIds:['visible:hour','hidden:hour:무']},
  {participantIds:['hidden:hour:무','visible:hour']}
 ]}]};
 const h=position(chart,{functional:source}).pillarPatterns.find(p=>p.id==='hour:hurting-wears-resource');
 assert.equal(h.status,'native-route-linked');
 assert.deepEqual(h.witnesses[0].nativeWitnessIndices,[2]);
 const wrong={patterns:[{...source.patterns[0],witnesses:source.patterns[0].witnesses.slice(0,2)}]};
 const w=position(chart,{functional:wrong}).pillarPatterns.find(p=>p.id==='hour:hurting-wears-resource');
 assert.equal(w.sourcePatternStatus,'native-route-linked');
 assert.equal(w.status,'structural-match');
 assert.deepEqual(w.witnesses[0].nativeWitnessIndices,[]);
});
test('no hour is undetermined; provisional analysis does not expose derived patterns',()=>{
 const partial=position({pillars:{...chart.pillars,hour:null}});
 assert.equal(partial.status,'partial');
 assert.equal(partial.hourSingleElement.status,'undetermined');
 assert.equal(partial.hourSingleElement.surfaceEight,null);
 assert.ok(partial.pillarPatterns.every(p=>p.position!=='hour'));
 const restricted=position(chart,{birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');
 assert.deepEqual(restricted.surfaceInventory,[]);
 assert.equal(restricted.hourSingleElement,null);
 assert.deepEqual(restricted.pillarPatterns,[]);
});
test('comprehensive and full/compact classical API retain source catalog and exact local evidence',()=>{
 const r=analyzeComprehensiveChart({...input,includeInterpretationContext:true,includeHypothesisSynthesis:true});
 const c=r.modules.classicalPatterns,p=c.positionPatterns;
 const source=c.patterns.find(x=>x.id==='hurting-wears-resource');
 const h=p.pillarPatterns.find(x=>x.id==='hour:hurting-wears-resource');
 assert.equal(source.status,'structural-match');
 assert.equal(h.status,'structural-match');
 assert.equal(h.sourcePatternStatus,source.status);
 assert.equal(h.witnesses[0].nativeWitnessIndices.length,0);
 assert.equal(c.summary.evaluated,c.catalogSize);
 const context=r.modules.interpretationContext;
 assert.ok(context.references.some(x=>x.pointer.endsWith('/classicalPatterns/positionPatterns')&&x.independentEvidence===false));
 assert.deepEqual(p.hourSingleElement.layerReading,project(chart,{birthBasis:'verified-chart'}).hourSingleElement.layerReading);
 for(const tail of ['/positionPatterns/hourSingleElement/layerReading','/positionPatterns/layerSummary'])
  assert.ok(context.references.some(x=>x.pointer.endsWith(tail)&&x.method==='position-patterns'&&x.independentEvidence===false),tail);
 const args={birth,birthBasis:'verified-chart',policy:CLASSICAL_PATTERNS_VERSION};
 const compact=analyzeClassicalPatterns({...args,format:'compact'});
 const full=analyzeClassicalPatterns({...args,format:'full'});
 assert.deepEqual(expandClassicalPatterns(compact),full);
 assert.deepEqual(full.positionPatterns,p);
 const all=analyzeClassicalPatterns({...args,format:'full',includeNonMatches:true});
 assert.deepEqual(all.positionPatterns,full.positionPatterns);
 assert.equal(all.patterns.length,all.catalogSize);
 checkNull(p);
});
test('60 varied synthetic charts: surface counts and same-pillar pairs agree with direct reference',()=>{
 const rules=listFunctionalPatterns().filter(r=>r.roles.length===2);
 const keys=['year','month','day','hour'];
 for(let i=0;i<60;i++){
  const b={y:1980+i,m:(i*5)%12+1,d:(i*7)%27+1,hh:(i*3)%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
  const c=getSaju(b),p=c.pillars,r=position(c),h=r.hourSingleElement;
  const e=stemInfo(p.hour.stem).element;
  assert.equal(h.surfaceEight.elementCount,keys.flatMap(k=>[stemInfo(p[k].stem).element,branchElement(p[k].branch)]).filter(x=>x===e).length);
  assert.equal(h.expandedOccurrences.elementCount,keys.flatMap(k=>[stemInfo(p[k].stem).element,...getHiddenStems(p[k].branch).map(h=>h.element)]).filter(x=>x===e).length);
  const expected=[];
  for(const k of keys.filter(k=>k!=='day')){
   const a=tenGodForStem(p.day.stem,p[k].stem),main=getHiddenStems(p[k].branch).find(x=>x.role==='principal'),b=tenGodForStem(p.day.stem,main.stem);
   for(const rule of rules){
    const sides=[[a,b],[b,a]];
    if(sides.some((s,j)=>rule.roles.every((v,i)=>v.includes(s[i]))&&rule.edges.every(([from,to,kind])=>{
     const els=j?[main.element,stemInfo(p[k].stem).element]:[stemInfo(p[k].stem).element,main.element];
     const rel=elementRelation(els[from],els[to]);return rel.type===kind&&rel.direction==='left-to-right';
    })))expected.push(k+':'+rule.id);
   }
  }
  assert.deepEqual(r.pillarPatterns.filter(x=>x.visibility==='surface').map(x=>x.id).sort(),expected.sort());
  checkNull(r);
 }
});
test('layer reading separates transparent stems, surface branch roots and hidden qi depth',()=>{
 const l=position(chart).hourSingleElement.layerReading;
 assert.equal(l.tier,'surface-unique-hidden-present');
 assert.deepEqual(l.layers,{transparentStems:[],surfaceBranches:[],hiddenOnly:['hidden:year:계','hidden:day:계','hidden:hour:계']});
 assert.deepEqual(l.occurrences.map(o=>[o.id,o.depth,o.ownPillar]),[['hidden:year:계','hidden-residual',false],['hidden:day:계','hidden-residual',false],['hidden:hour:계','hidden-middle',true]]);
 assert.deepEqual(l.roots,{ownPillar:['hidden:hour:계'],monthBranch:[],strongestDepth:'hidden-middle'});
 assert.equal(l.sameTenGodIds.length,0);
 assert.equal(l.mixedPolarityIds.length,3);
 assert.equal(l.effectiveForce,null);
 assert.ok(l.occurrences.every(o=>o.readings.includes('anchor-root')&&o.readings.includes('repetition-candidate')));
 // A same-element branch under the hour stem is a surface root, not a transparent stem repetition.
 const rooted=position({pillars:{...chart.pillars,hour:pillar('임자')}}).hourSingleElement.layerReading;
 assert.equal(rooted.tier,'stem-unique-branch-present');
 assert.deepEqual(rooted.layers.transparentStems,[]);
 assert.deepEqual(rooted.layers.surfaceBranches,['surface:branch:hour']);
 assert.equal(rooted.roots.strongestDepth,'surface');
 assert.equal(rooted.occurrences.find(o=>o.layer==='branch').nativeActorId,'hidden:hour:계');
 assert.ok(rooted.occurrences.every(o=>o.id!=='hidden:hour:계'));
 const repeated=position({pillars:{...chart.pillars,year:pillar('계축')}}).hourSingleElement.layerReading;
 assert.equal(repeated.tier,'stem-repeated');
 assert.deepEqual(repeated.layers.transparentStems,['visible:year']);
 assert.equal(repeated.occurrences.find(o=>o.id==='visible:year').reading,'transparent-repetition');
 const clear=position({pillars:{year:pillar('갑인'),month:pillar('병인'),day:pillar('갑인'),hour:pillar('경오')}}).hourSingleElement;
 assert.equal(clear.status,'structural-match');
 assert.equal(clear.layerReading.tier,'unique-all-layers');
 assert.equal(clear.layerReading.roots.strongestDepth,null);
 assert.equal(position({pillars:{...chart.pillars,hour:null}}).hourSingleElement.layerReading,null);
});
test('same-pillar patterns are ordered surface, middle, residual and summarized without independent votes',()=>{
 const r=position(chart),p=r.pillarPatterns;
 const order=['surface','hidden-middle','hidden-residual'];
 assert.ok(p.every((x,i)=>!i||order.indexOf(p[i-1].strongestDepth)<=order.indexOf(x.strongestDepth)));
 assert.ok(p.every(x=>x.witnesses.every(w=>(w.visibility==='surface')===(w.depth==='surface'))));
 assert.equal(p.find(x=>x.id==='hour:hurting-wears-resource').strongestDepth,'surface');
 assert.equal(p.find(x=>x.id==='hour:hurting-generates-wealth').strongestDepth,'hidden-residual');
 assert.ok(r.layerSummary.surface.includes('hour:hurting-wears-resource'));
 assert.ok(r.layerSummary.hiddenResidual.includes('hour:hurting-generates-wealth'));
 assert.equal(r.layerSummary.independentEvidence,false);
 const all=[...r.layerSummary.surface,...r.layerSummary.hiddenMiddle,...r.layerSummary.hiddenResidual];
 assert.deepEqual(all.sort(),p.map(x=>x.id).sort());
 for(const x of p)assert.equal(x.hiddenSupplement,x.visibility==='surface'&&x.witnesses.some(w=>w.visibility==='hidden-only'));
 assert.equal(position(chart,{birthBasis:'provisional-chart'}).layerSummary,null);
});
