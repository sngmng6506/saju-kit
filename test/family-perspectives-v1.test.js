import test from 'node:test';
import {tenGodForStem} from '../src/core/natal.js';
import {lifeStage} from '../src/core/root-dynamics.js';
import {stemInfo,elementRelation} from '../src/core/elements.js';
import {projectInterpretationContext} from '../src/features/service/interpretation-context-v1.js';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
const birth={y:2000,m:6,d:15,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const base={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'여',kinshipConvention:'classical-female-chart',includeFamilyPerspectives:true};
test('family evidence uses native occurrences and explicit source policy',()=>{
 const result=analyzeComprehensiveChart({...base,targets:[target]});
 const f=result.modules.familyPerspectives;
 assert.equal(f.status,'diagnostic');
 assert.equal(f.actualFamily,null);
 assert.equal(f.palaces.length,4);
 assert.ok(f.sources.length>0);
 const actors=new Set(f.actors.map(a=>a.id)),edges=new Set(f.edges.map(a=>a.id)),views=new Set(f.bodyViews.map(a=>a.actorId));
 for(const source of f.sources){
  assert.ok(source.parentRelation);
  for(const row of source.primary)for(const id of row.actorIds){assert.ok(actors.has(id));assert.ok(views.has(id));}
  for(const p of [...source.familyPairs,...source.spouseAndNatalFamily,...source.spouseFamilies.flatMap(x=>x.relations)]){
   for(const q of p.relations){assert.ok(actors.has(q.leftActorId));assert.ok(actors.has(q.rightActorId));assert.equal(q.effective,null);for(const id of q.relativeEdgeIds)assert.ok(edges.has(id));if(q.sharedPhysicalSlot)assert.deepEqual(q.relativeEdgeIds,[]);}
  }
  for(const family of source.spouseFamilies){assert.equal(family.actualFamily,null);assert.ok(views.has(family.spouseActorId));for(const role of family.roles){assert.equal(role.scope,'editorial-recursive-symbolic-extension');assert.equal(role.actualPerson,null);}}
 }
 for(const v of f.bodyViews){assert.equal(v.actualStrength,null);assert.equal(v.selectedUse,null);assert.ok(actors.has(v.actorId));assert.equal(v.roles.some(x=>x.actorId===v.actorId),false);}
 assert.equal(f.frames.length,1);
 const t=f.frames[0],arrivals=new Set(t.arrivals.map(a=>a.id)),all=new Set([...actors,...arrivals]);
 assert.equal(t.layers.length,4);
 for(const v of t.views){assert.ok(views.has(v.actorId));for(const row of v.arrivalRoles)assert.ok(arrivals.has(row.actorId));for(const p of v.recoveryCandidates)for(const q of p.paths){assert.ok(all.has(q.helperActorId)&&all.has(q.threatActorId));assert.ok(q.requiredTransitLayers.length);assert.equal(q.actualRecovery,null);}}
 assert.equal(t.actualImpact,null);
});
test('missing hour and provisional birth do not create family facts',()=>{
 const {hh,mm,...dayOnly}=birth;
 const partial=analyzeComprehensiveChart({...base,birth:dayOnly}).modules.familyPerspectives;
 assert.equal(partial.status,'partial');assert.equal(partial.palaces.find(p=>p.position==='hour').available,false);
 assert.ok(partial.actors.every(a=>a.position!=='hour'));
 const restricted=analyzeComprehensiveChart({...base,birthBasis:'provisional-chart'}).modules.familyPerspectives;
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.bodyViews,[]);assert.deepEqual(restricted.frames,[]);
});
test('body-use transition is an explicit additive option',()=>{
 const {kinshipConvention,includeFamilyPerspectives,...legacy}=base;
 const ordinary=analyzeComprehensiveChart(legacy);
 assert.equal(ordinary.modules.familyPerspectives,undefined);
 assert.equal(ordinary.modules.bodyUseTransition,undefined);
 assert.equal(analyzeComprehensiveChart({...legacy,kinshipConvention}).modules.familyPerspectives,undefined);
 assert.throws(()=>analyzeComprehensiveChart({...legacy,includeFamilyPerspectives:'yes'}));
 const result=analyzeComprehensiveChart({...legacy,includeBodyUseTransition:true});
 assert.ok(result.modules.bodyUseTransition.natal.views.length);
 assert.equal(result.modules.bodyUseTransition.actualOutcome,null);
});

test('relative family star is assessed in its own palace without invented occurrences',()=>{
 for(const convention of ['classical-female-chart','classical-male-chart']){
  const result=analyzeComprehensiveChart({...base,kinshipConvention:convention,targets:[target]});
  const f=result.modules.familyPerspectives,chart=result.modules.unified.chart.pillars;
  const primary=f.rolePalaceReferences.find(x=>x.role==='spouse'&&x.priority==='primary');
  const alternative=f.rolePalaceReferences.find(x=>x.role==='spouse'&&x.priority==='alternative');
  assert.equal(primary.tenGod,convention==='classical-female-chart'?'정관':'정재');
  assert.equal(alternative.tenGod,convention==='classical-female-chart'?'편관':'편재');
  assert.equal(primary.palace.position,'day');
  assert.equal(primary.palace.stage,lifeStage(primary.stem,chart.day.branch));
  assert.equal(primary.palace.stageOfSelf,lifeStage(chart.day.stem,chart.day.branch));
  const ids=new Set(f.actors.map(a=>a.id)),bodyIds=new Set(f.bodyViews.map(a=>a.actorId));
  for(const ref of f.rolePalaceReferences){
   assert.equal(tenGodForStem(chart.day.stem,ref.stem),ref.tenGod);
   assert.equal(ref.positions.length,4);
   assert.equal(ref.symbolicReferenceOnly,ref.actorIds.length===0);
   assert.equal(ref.selectedUse,null);
   assert.equal(ref.actualPerson,null);
   for(const id of ref.actorIds){assert.ok(ids.has(id));assert.ok(bodyIds.has(id));}
   for(const id of ref.inOwnPalaceActorIds)assert.ok(ref.palace.occupants.some(a=>a.actorId===id&&a.stem===ref.stem));
   for(const cell of ref.positions)for(const a of cell.occupants){assert.ok(ids.has(a.actorId));assert.equal(a.relativeTenGod,tenGodForStem(ref.stem,a.stem));}
  }
  const frame=f.frames[0];
  assert.equal(frame.rolePalaceTransits.length,f.rolePalaceReferences.length);
  for(const tr of frame.rolePalaceTransits){
   const ref=f.rolePalaceReferences.find(x=>x.id===tr.referenceId);
   assert.ok(ref);assert.ok(tr.palaceContacts.every(c=>c.position===ref.palacePosition));assert.equal(tr.actualImpact,null);
   for(const a of tr.arrivals)assert.equal(a.relativeTenGod,tenGodForStem(ref.stem,frame.arrivals.find(x=>x.id===a.actorId).stem));
  }
 }
});
test('unavailable hour does not manufacture child palace or unknown roots',()=>{
 const {hh,mm,...dayOnly}=birth;
 const result=analyzeComprehensiveChart({...base,birth:dayOnly});
 for(const ref of result.modules.familyPerspectives.rolePalaceReferences.filter(x=>x.role==='children')){
  assert.equal(ref.palace.available,false);assert.equal(ref.palace.stage,null);assert.deepEqual(ref.palace.occupants,[]);
  if(!ref.actorIds.length)assert.equal(ref.presence,'undetermined');
 }
});

test('family conditional review separates literal hidden stems, palace context and recovery hypotheses',()=>{
 const f=analyzeComprehensiveChart({...base,targets:[target]}).modules.familyPerspectives;
 const r=f.conditionalReview;
 assert.equal(r.version,'family-conditional-review-v1-preview');
 assert.equal(r.completeScope,true);
 const ids=new Set(f.actors.map(a=>a.id)),edges=new Map(f.edges.map(e=>[e.id,e])),byActor=new Map(f.actors.map(a=>[a.id,a])),byPressure=new Map(r.pressures.map(p=>[p.id,p]));
 for(const a of f.actors)assert.equal(a.element,stemInfo(a.stem).element);
 for(const e of f.edges){
  const a=byActor.get(e.from),b=byActor.get(e.to);
  assert.equal(elementRelation(a.element,b.element).direction,'left-to-right');
  assert.equal(e.kind,elementRelation(a.element,b.element).type);
  assert.notEqual(a.position+':'+a.layer,b.position+':'+b.layer);
  assert.equal(e.effective,null);
 }
 for(const row of r.roleReviews){
  const ref=f.rolePalaceReferences.find(x=>x.id===row.referenceId);
  assert.equal(row.context.palace.stage,ref.palace.stage);
  assert.deepEqual(row.bodyReviewIds,ref.actorIds);
  assert.equal(row.selectedUse,null);
  for(const clue of row.clues)assert.equal(clue.actualState,null);
 }
 for(const p of r.pressures){
  assert.equal(edges.get(p.id).kind,'control');
  for(const path of p.paths){
   const a=byActor.get(p.sourceActorId),b=byActor.get(p.targetActorId),h=byActor.get(path.helperActorId);
   assert.equal(new Set([a,b,h].map(x=>x.position+':'+x.layer)).size,3);
   assert.ok(path.actionEdgeIds.every(id=>edges.has(id)));
   assert.equal(path.actualRecovery,null);
   assert.ok(path.requirements.every(x=>x.satisfied===null));
  }
 }
 for(const row of r.bodyReviews)for(const c of row.candidates){
  assert.ok(ids.has(c.useActorId));assert.ok(c.pressureIds.every(id=>byPressure.has(id)));
  for(const recovery of c.recoveryCandidates)assert.ok(byPressure.get(recovery.pressureId).paths.some(p=>p.id===recovery.pathId));
  assert.equal(c.conditionalOutcome.selectedUse,null);
 }
 assert.equal(r.frames.length,1);assert.equal(r.actualOutcome,null);
});
test('known mu-o chart retains differing spouse palace and month evidence without inferring actual weakness',()=>{
 const f=analyzeComprehensiveChart({...base,birth:{y:1983,m:11,d:26},gender:'남',kinshipConvention:'classical-male-chart'}).modules.familyPerspectives;
 const r=f.conditionalReview,ref=r.roleReviews.find(x=>x.role==='spouse'&&x.priority==='primary');
 assert.equal(r.completeScope,false);
 assert.equal(ref.context.palace.stage,'절');
 assert.equal(ref.context.positions.find(x=>x.position==='month').stage,'제왕');
 assert.equal(ref.context.observations.monthPrincipalSupport,true);
 assert.equal(ref.context.observations.otherPalaceSubstantialRoot,true);
 assert.equal(ref.context.observations.ownPalaceSubstantialRoot,null);
 assert.equal(ref.context.observations.ownPalaceLiteralSubstantialRoot,false);
 assert.equal(ref.context.observations.seasonSupport,true);
 const pressure=r.pressures.find(p=>p.id==='visible:year>hidden:day:정');
 assert.ok(pressure.paths.some(p=>p.kind==='mediation'&&p.helperActorId==='hidden:month:갑'));
 const parent=r.pressures.find(p=>p.id==='hidden:year:임>hidden:day:정');
 assert.equal(parent.combinationCandidate.associatedElement,'wood');
 assert.equal(parent.combinationCandidate.transformationConfirmed,null);
 assert.equal(ref.actualState,null);
 assert.ok(r.bodyReviews.every(x=>x.actualStrength===null&&x.selectedUse===null));
 const restricted=analyzeComprehensiveChart({...base,birthBasis:'provisional-chart'}).modules.familyPerspectives;
 assert.equal(restricted.conditionalReview,null);
});

test('balanced context preserves native envelope and covers all domains using resolvable evidence',()=>{
 const args={...base,includeBodyUseTransition:true,targets:[target]};
 const legacy=analyzeComprehensiveChart(args);
 const result=analyzeComprehensiveChart({...args,includeInterpretationContext:true});
 const ctx=result.modules.interpretationContext;
 assert.equal(ctx.version,'balanced-interpretation-context-v1-preview');
 assert.equal(ctx.domainCoverage.length,12);
 assert.equal(ctx.actualOutcome,null);
 assert.equal(ctx.selectionAuthority,false);
 const {interpretationContext:ignored,...modules}=result.modules;
 assert.deepEqual(modules,legacy.modules);
 const map=new Map(ctx.references.map(x=>[x.id,x]));
 assert.equal(new Set(ctx.references.map(x=>x.pointer)).size,ctx.references.length);
 for(const x of ctx.references){
  const v=x.pointer.slice(1).split('/').map(k=>k.replaceAll('~1','/').replaceAll('~0','~')).reduce((o,k)=>o[k],result);
  assert.notEqual(v,null);assert.notEqual(v,undefined);
  assert.equal(x.independentEvidence,false);
 }
 for(const d of ctx.domainCoverage)for(const id of [...d.evidenceIds,...d.contextIds])assert.ok(map.has(id));
 assert.deepEqual(new Set(ctx.interpretationPriority.sections.flatMap(s=>s.domainIds)),new Set(ctx.domainCoverage.map(d=>d.id)));
 for(const x of ctx.sharedMethodContexts)assert.equal(x.kind,'shared-element-context-not-agreement');
 for(const x of [...ctx.crossMethodAgreement,...ctx.crossMethodConflict,...ctx.sharedMethodContexts])for(const id of x.evidenceIds)assert.ok(map.has(id));
 assert.ok(ctx.evidenceAggregation.methods.find(m=>m.id==='family').evidenceIds.length);
 assert.ok(ctx.evidenceAggregation.methods.find(m=>m.id==='body-use').evidenceIds.length);
 assert.throws(()=>analyzeComprehensiveChart({...base,includeInterpretationContext:'yes'}));
});
test('balanced context distinguishes missing, partial and restricted scope',()=>{
 const partial=analyzeComprehensiveChart({...base,birth:{y:1983,m:11,d:26},gender:'남',kinshipConvention:'classical-male-chart',includeInterpretationContext:true}).modules.interpretationContext;
 assert.equal(partial.status,'partial');
 assert.equal(partial.domainCoverage.find(x=>x.id==='temporal').reason?.startsWith('no-requested-temporal-frames'),true);
 assert.equal(partial.crossMethodAgreement.length,0);
 const restricted=analyzeComprehensiveChart({...base,birthBasis:'provisional-chart',includeInterpretationContext:true}).modules.interpretationContext;
 assert.equal(restricted.status,'restricted');
 assert.ok(restricted.domainCoverage.every(d=>d.status==='restricted'&&!d.evidenceIds.length));
 assert.ok(restricted.references.every(x=>['observation','limitation'].includes(x.kind)));
});

test('editorial priority is invariant to family volume and retains adverse route closure',()=>{
 const envelope={status:'diagnostic',birthBasis:'verified-chart',completeHour:true,limitations:[],moduleStatuses:{unified:'diagnostic'},modules:{
  unified:{chart:{pillars:{},structure:{}},natal:{packet:{judgment:{},routes:[{id:'a',candidateId:'c',kind:'support'},{id:'b',candidateId:'c',kind:'damage'}],conditions:[{routeId:'b'}],recoveryLinks:[{threatId:'b',recoveryId:'a'}],methodReview:{scope:'ordinary-context',strengthComparison:{balanceDirection:'weak',patternDirection:'strong',state:'conflicting'},scenarios:[{candidateId:'c',assumedDirection:'weak',elements:[{element:'wood',contexts:[{method:'balance'},{method:'climate'}],patternSupportRouteIds:['a'],patternAdverseRouteIds:['b'],reviewRequired:true}]}]}},domainContext:{candidates:[{candidateId:'c',routes:[{routeId:'a',domains:['wealth']}]}]}}},cycles:{modules:{}},classicalPatterns:{patterns:[]}}};
 const original=structuredClone(envelope);
 const a=projectInterpretationContext(envelope);
 assert.deepEqual(envelope,original);
 const b=projectInterpretationContext({...envelope,modules:{...envelope.modules,familyPerspectives:{rolePalaceReferences:Array.from({length:300},(_,i)=>({id:i})),conditionalReview:{roleReviews:[{}],pressures:[{}],bodyReviews:[{}]}}}});
 assert.deepEqual(a.interpretationPriority.sections,b.interpretationPriority.sections);
 assert.equal(a.crossMethodAgreement.length,0);
 assert.equal(a.sharedMethodContexts.length,1);
 assert.ok(a.crossMethodConflict.some(x=>x.kind==='different-reported-direction'));
 const paths=a.domainCoverage.find(d=>d.id==='wealth').evidenceIds.map(id=>a.references.find(x=>x.id===id).pointer);
 assert.ok(paths.includes('/modules/unified/natal/packet/routes/1'));
 assert.ok(paths.includes('/modules/unified/natal/packet/recoveryLinks/0'));
});
