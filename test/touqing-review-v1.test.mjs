import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {projectTouqingReview} from '../src/features/service/touqing-review-v1.js';
import {projectStructureContrast} from '../src/features/auxiliary/structure-contrast-v1.js';
import {observeTransitLayers} from '../src/features/transit/evidence.js';
const pillar=text=>({stem:text[0],branch:text[1],text});
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},input={policy:COMPREHENSIVE_CHART_VERSION,birth,birthBasis:'verified-chart',gender:'남',includeInterpretationContext:true};
const target={y:2087,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const r=analyzeComprehensiveChart({...input,targets:[target],includeTouqingReview:true}),review=r.modules.touqingReview;
const read=(obj,p)=>p.split('/').slice(1).reduce((a,k)=>a[k],obj);
function make(pillars,layers){
 const o=observeTransitLayers({pillars},layers,{crossLayerRepetitionOnly:true});
 const arrivals=o.layers.flatMap(l=>[{id:'transit:'+l.id+':visible',transitLayer:l.id,layer:'visible',stem:l.stem.stem,element:l.stem.element,hiddenRole:null},...l.branch.hiddenStems.map(h=>({id:'transit:'+l.id+':hidden:'+h.stem,transitLayer:l.id,layer:'hidden',stem:h.stem,element:h.element,hiddenRole:h.role}))]);
 const structureContrast=projectStructureContrast({saju:{pillars}},{birthBasis:'verified-chart'});
 return {status:'diagnostic',modules:{classicalPatterns:{structureContrast},unified:{chart:{pillars},natal:{packet:{judgment:{ordinaryClassification:{status:'hypothesis'}}}},natalReferences:{packet:[]},temporal:{shared:{packet:{}},frames:[{target,packet:{temporal:{status:'diagnostic',layers,arrivals}},temporalContext:{rows:[]}}]}}}};
}
test('actual comprehensive request binds exact incoming stems and source actor IDs; native routes are shared-arrival context only',()=>{
 assert.equal(review.status,'diagnostic');
 const f=review.frames[0];assert.ok(f.projectionReviews.length);assert.ok(f.sameElementContacts.length);
 for(const p of f.projectionReviews){
  const h=read(r,p.hiddenSourcePointer),a=read(r,p.arrivalSourcePointer);
  assert.equal(h.id,p.hiddenActorId);assert.equal(a.id,p.arrivalId);assert.equal(a.layer,'visible');assert.equal(a.stem,h.stem);
  for(const x of p.sharedArrivalNativeRoutes){const q=read(r,x.sourcePointer);assert.ok(q.evidence.participants.some(k=>k.actorId==='transit:'+p.transitLayer+':stem'&&k.stem===a.stem));assert.ok(q.evidence.requiredTransitLayers.includes(p.transitLayer));}
 }
 for(const p of f.sameElementContacts){const h=read(r,p.hiddenSourcePointer),a=read(r,p.arrivalSourcePointer);assert.equal(a.element,h.element);assert.notEqual(a.stem,h.stem);}
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/touqingReview'));
 assert.equal(f.actualTransition,null);assert.equal(f.monthReview.actualTransition,null);
});
test('new exact projection, prior projection, day reference and same element remain distinct',()=>{
 const pillars={year:pillar('정축'),month:pillar('병오'),day:pillar('신축'),hour:pillar('임진')};
 const o=projectTouqingReview(make(pillars,[{id:'daeun',pillar:pillar('을묘')},{id:'seun',pillar:pillar('정미')},{id:'wolun',pillar:pillar('신유')},{id:'ilun',pillar:pillar('갑진')}])).frames[0];
 assert.ok(o.projectionReviews.some(x=>x.hiddenActorId==='hidden:hour:을'&&x.state==='new-external-exact-projection-observed'));
 assert.ok(o.projectionReviews.some(x=>x.hiddenActorId==='hidden:month:정'&&x.state==='already-projected-repetition'));
 assert.ok(o.projectionReviews.some(x=>x.hiddenActorId==='hidden:day:신'&&x.state==='day-reference-match-incoming'));
 assert.ok(o.sameElementContacts.some(x=>x.hiddenActorId==='hidden:hour:을'&&x.arrivalStem==='갑'));
 assert.equal(o.monthReview.status,'no-month-change-trigger-observed');
});
test('only newly completed full branch groups are reviewed; alternate minimum layer sets are retained',()=>{
 const pillars={year:pillar('정해'),month:pillar('정미'),day:pillar('갑자'),hour:pillar('병진')};
 const layers=[{id:'daeun',pillar:pillar('을묘')},{id:'seun',pillar:pillar('정묘')}];
 const o=projectTouqingReview(make(pillars,layers)).frames[0];
 const g=o.groupReviews.find(x=>x.members.join('')==='해묘미');
 assert.deepEqual(g.minimalTransitLayerSets,[['daeun'],['seun']]);assert.ok(g.natalPositions.includes('month'));
 assert.equal(o.monthReview.status,'conditional-formation-change-review');assert.equal(g.actualTransformation,null);
 const already=projectTouqingReview(make({...pillars,hour:pillar('정묘')},layers)).frames[0];
 assert.ok(!already.groupReviews.some(x=>x.members.join('')==='해묘미'));
 const onlyPair=projectTouqingReview(make({...pillars,year:pillar('정축')},layers)).frames[0];
 assert.ok(!onlyPair.groupReviews.some(x=>x.members.join('')==='해묘미'));
});
test('no target is no implicit forecast; restricted result retains no frame; no gender does not invent daeun',()=>{
 assert.equal(analyzeComprehensiveChart(input).modules.touqingReview,undefined);
 assert.equal(analyzeComprehensiveChart({...input,targets:[target]}).modules.touqingReview,undefined);
 assert.throws(()=>analyzeComprehensiveChart({...input,includeTouqingReview:true}));
 const restricted=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',targets:[target],includeTouqingReview:true}).modules.touqingReview;
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.frames,[]);
 const {gender,...without}=input;
 const f=analyzeComprehensiveChart({...without,targets:[target],includeTouqingReview:true}).modules.touqingReview.frames[0];
 assert.ok(f.missingLayers.includes('daeun'));assert.ok(f.projectionReviews.every(x=>x.transitLayer!=='daeun'));
});
