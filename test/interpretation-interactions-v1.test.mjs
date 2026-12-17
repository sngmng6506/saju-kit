import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart as full,analyzeInterpretationInteractions as analyze,analyzeInterpretationLayers as layers,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy,birth:{y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],includeTouqingReview:true};
const r=full({...input,includeInterpretationInteractions:true}),b=r.modules.interpretationBrief,x=r.modules.interpretationInteractions;
const resolve=(o,p)=>p.split('/').slice(1).reduce((v,k)=>v?.[k],o);
test('exact surface chains and closed cycles, no effective outcome',()=>{
 const n=x.natal,edges=new Map(n.patterns.flatMap(p=>p.edges).map(e=>[e.id,e]));
 assert.ok(n.connections.some(c=>c.kind==='directed-chain'&&c.patternIds.includes('surface:hurting-wears-resource')&&c.patternIds.includes('surface:killing-generates-resource')));
 assert.ok(n.cycles.some(c=>c.patternIds.includes('surface:hurting-controls-officer')&&c.patternIds.includes('surface:officer-generates-resource')));
 const aliases=new Set(r.modules.classicalPatterns.structureContrast.inventory.surfaceAliases.map(a=>a.occurrenceId));
 for(const p of n.patterns){
  assert.ok(resolve(b,p.briefPointer));
  for(const e of p.edges){
   assert.ok(aliases.has(e.from)&&aliases.has(e.to));assert.equal(resolve(r,e.sourcePointer).id,e.id);
   for(const w of e.witnessPointers)assert.ok(resolve(r,w).edgeReviewIds.includes(e.id));
  }
 }
 for(const c of n.connections)for(const w of c.witnesses){
  const a=edges.get(w.leftEdgeId),d=edges.get(w.rightEdgeId);
  assert.ok(w.sharedActorIds.every(id=>[a.from,a.to].includes(id)&&[d.from,d.to].includes(id)));
  if(c.kind==='directed-chain')assert.ok(a.to===d.from||d.to===a.from);
  assert.equal(w.actualEffect,null);
 }
 for(const cycle of n.cycles){assert.equal(new Set(cycle.actorIds).size,3);const es=cycle.edgeIds.map(id=>edges.get(id));es.forEach((e,i)=>assert.equal(e.to,es[(i+1)%3].from));assert.equal(cycle.actualEffect,null);}
});
test('temporal contrasts never cross candidate or frame, and exact latent links',()=>{
 const f=x.frames[0];assert.ok(f.variants.some(v=>v.contrasts.length));assert.ok(f.latentProjectionLinks.length>0);
 for(const v of f.variants)for(const c of v.contrasts){
  assert.ok(c.positivePointer.startsWith(v.briefPointer+'/'));assert.ok(c.damagePointer.startsWith(v.briefPointer+'/'));
  const a=resolve(b,c.positivePointer),d=resolve(b,c.damagePointer);assert.ok(['support','rescue'].includes(a.kind));assert.equal(d.kind,'damage');
  assert.deepEqual(new Set(c.requiredTransitLayers),new Set([...a.requiredTransitLayers,...d.requiredTransitLayers]));assert.equal(c.actualEffect,null);
 }
 for(const l of f.latentProjectionLinks){assert.ok(resolve(b,l.latentPointer).example.actorIds.includes(l.hiddenActorId));assert.equal(resolve(b,l.projectionPointer).hiddenActorId,l.hiddenActorId);assert.equal(resolve(b,l.projectionPointer).state,'new-external-exact-projection-observed');}
 assert.ok(f.tensionPointers.every(p=>resolve(b,p)));
});
test('opt-in preserves previous packet and rejects disabled or invalid dependency',()=>{
 const p=analyze(input);assert.deepEqual({brief:p.brief,plan:p.plan,layers:p.layers},layers(input));
 assert.deepEqual(p.interactions,x);assert.equal(full({...input,includeInterpretationLayers:true}).modules.interpretationInteractions,undefined);
 for(const k of [{includeInterpretationInteractions:'true'},{includeInterpretationLayers:false},{includeInterpretationPlan:false},{includeInterpretationBrief:false}])assert.throws(()=>analyze({...input,...k}));
 const restricted=analyze({...input,birthBasis:'provisional-chart'});assert.equal(restricted.interactions.natal,null);assert.deepEqual(restricted.interactions.frames,[]);
 const noHour=analyze({policy,birth:{y:1997,m:6,d:28,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart'});assert.equal(noHour.interactions.status,'partial');assert.deepEqual(noHour.interactions.frames,[]);
});
test('24 chart sample: exact references, no duplicate pair IDs, no hidden-only features',()=>{
 for(let i=0;i<24;i++){
  const a=analyze({policy,birth:{y:1980+i,m:i%12+1,d:3+i%25,hh:i%23,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:i%2?'여':'남',...(i%2?{targets:input.targets}:{})});
  const n=a.interactions.natal;assert.equal(new Set(n.connections.map(c=>c.id)).size,n.connections.length);assert.equal(new Set(n.cycles.map(c=>c.id)).size,n.cycles.length);
  for(const p of n.patterns)assert.ok(a.layers.featuredStructures.some(f=>f.id===p.id));
  for(const f of a.interactions.frames)for(const v of f.variants)for(const g of v.groups)assert.ok(resolve(a.brief,g.briefPointer));
 }
});
