import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeBodyUseTransition,BODY_USE_TRANSITION_VERSION} from '../src/entrypoints/service.js';
import {projectBodyUseTransition} from '../src/features/service/body-use-transition-v1.js';
import {attachBodyUseForceReview} from '../src/features/service/body-use-force-review-v1.js';
import {attachBodyUseOutcomeReview} from '../src/features/service/body-use-outcome-review-v1.js';
import {analyzeStemForceEvidence} from '../src/core/stem-force.js';
import {observeRelativeForce} from '../src/core/relative-force.js';
import {elementRelation,stemInfo} from '../src/core/elements.js';
import {tenGodForStem} from '../src/core/natal.js';
import {getHiddenStems} from '../src/core/hidden-stems.js';
import {stemCombination} from '../src/core/relations.js';
import {branchRelationsV2} from '../src/core/extended-relations.js';
import {lifeStage} from '../src/core/root-dynamics.js';
const pos=['year','month','day','hour'];
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const pillars={year:{stem:'정',branch:'축',text:'정축'},month:{stem:'병',branch:'오',text:'병오'},day:{stem:'신',branch:'축',text:'신축'},hour:{stem:'임',branch:'진',text:'임진'}};
const p=(id,stem,branch)=>({id,pillar:{stem,branch,text:stem+branch}});
function fixture(){
 const actors=pos.map(position=>({id:'visible:'+position,position,layer:'visible',stem:pillars[position].stem,...stemInfo(pillars[position].stem)}));
 const tp=[p('daeun','계','묘'),p('seun','정','미')],arrivals=tp.map(t=>({id:'transit:'+t.id+':visible',transitLayer:t.id,layer:'visible',stem:t.pillar.stem,...stemInfo(t.pillar.stem)}));
 const all=[...actors,...arrivals],slot=a=>a.position??a.transitLayer,branch=a=>pillars[slot(a)]?.branch??tp.find(t=>t.id===slot(a)).pillar.branch;
 const pair=(a,b)=>({left:slot(a),right:slot(b),stemRelation:elementRelation(a.element,b.element),stemCombination:stemCombination(a.stem,b.stem),branchSignals:branchRelationsV2(branch(a),branch(b))});
 const view=(a,rows,transit)=>({position:a.position,available:true,anchorId:a.id,relations:rows.map(b=>({...transit?{arrivalId:b.id,relativeTenGod:tenGodForStem(a.stem,b.stem)}:{targetId:b.id,tenGod:tenGodForStem(a.stem,b.stem)},elementRelation:elementRelation(a.element,b.element)}))});
 const roots=actors.map(a=>({position:a.position,stem:a.stem,positions:pos.map(position=>({position,branch:pillars[position].branch,stage:'관대',exposedToClash:false,matches:getHiddenStems(pillars[position].branch).filter(h=>h.element===a.element).map(h=>({stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element'}))}))}));
 return {version:'stem-reading-evidence-v1-preview',status:'diagnostic',completeHour:true,referencePositions:pos,transitLayers:['daeun','seun'],primaryEvidence:{pillars,actors,views:actors.map(a=>view(a,actors.filter(b=>b.id!==a.id),false)),pairs:actors.flatMap((a,i)=>actors.slice(i+1).map(b=>pair(a,b)))},
 structuralEvidence:{season:{seasonElement:'fire',monthPrincipalElement:'fire'},roots},frames:[{target,status:'diagnostic',availableLayers:['daeun','seun'],missingLayers:[],structuralEvidence:{arrivalRootContext:arrivals.map(a=>({actorId:a.id,roots:pos.flatMap(position=>{const matches=getHiddenStems(pillars[position].branch).filter(h=>h.element===a.element).map(h=>({stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element'}));return matches.length?[{slotId:position,scope:'natal',branch:pillars[position].branch,matches}]:[];})}))},primaryEvidence:{arrivals,pillars:tp,views:actors.map(a=>view(a,arrivals,true)),pairs:[...arrivals.flatMap(a=>actors.map(b=>pair(a,b))),pair(arrivals[0],arrivals[1])]}}]};
}
const find=(views,position)=>views.find(v=>v.position===position);
test('same physical relationship changes role with the body, not effect',()=>{
 const x=projectBodyUseTransition(fixture()),day=find(x.natal.views,'day'),hour=find(x.natal.views,'hour');
 const a=day.roles.find(r=>r.actorId==='visible:hour'),b=hour.roles.find(r=>r.actorId==='visible:day');
 assert.equal(a.role,'output');assert.equal(a.relativeTenGod,'상관');assert.equal(b.role,'support');assert.equal(b.relativeTenGod,'정인');assert.equal(a.relationId,b.relationId);
 assert.equal(x.natal.relations.length,6);
 assert.equal(day.actualStrength,null);assert.equal(hour.selectedUse,null);
 assert.equal(day.strengthContext.monthPrincipalToBody.type,'control');
 assert.equal(day.strengthContext.monthPrincipalToBody.direction,'left-to-right');
 assert.deepEqual(day.strengthContext.roots.filter(r=>r.matches.some(m=>m.match==='exact-stem')).map(r=>r.slotId),['year','day']);
});
test('arriving food controls killing; protect/mediate paths and clash roots remain conditional',()=>{
 const x=projectBodyUseTransition(fixture()),f=x.frames[0],d=find(f.views,'day'),h=find(f.views,'hour'),all=[...x.natal.relations,...f.relations];
 assert.deepEqual(d.arrivalRoles.map(r=>[r.relativeTenGod,r.role]),[['식신','output'],['편관','pressure']]);
 assert.deepEqual(h.arrivalRoles.map(r=>[r.relativeTenGod,r.role]),[['겁재','peer'],['정재','wealth']]);
 const threat=d.pressureReviews.find(r=>r.threatActorId==='transit:seun:visible'),path=threat.paths.find(p=>p.helperActorId==='transit:daeun:visible'&&p.kind==='protection');
 assert.deepEqual(path.requiredTransitLayers,['daeun','seun']);assert.equal(path.actualEffect,null);
 for(const r of f.views)for(const p of r.pressureReviews.flatMap(p=>p.paths))assert.ok(p.relationIds.every(id=>all.some(a=>a.id===id)));
 assert.ok(d.strengthContext.roots.filter(r=>['year','day'].includes(r.slotId)).every(r=>r.clashRelationIds.length>0&&r.actualRootEffect===null));
 assert.ok(d.useScenarios.flatMap(s=>s.candidates).every(c=>c.actualUse===null&&c.requirements.every(r=>r.satisfied===null)));
 assert.equal(d.roles.length,0);assert.equal(f.relations.length,9);
 assert.equal(x.actualOutcome,null);
});
test('restricted, unavailable and omitted references remain explicit',()=>{
 const a=fixture();a.status='restricted';assert.equal(projectBodyUseTransition(a).natal,null);
 const b=fixture();b.frames[0].primaryEvidence=null;b.frames[0].status='unavailable';b.frames[0].availableLayers=[];b.frames[0].missingLayers=['daeun','seun'];
 assert.deepEqual(projectBodyUseTransition(b).frames[0].views,[]);
 const c=fixture();c.primaryEvidence.views=c.primaryEvidence.views.filter(v=>v.position==='day');c.referencePositions=['day'];
 assert.deepEqual(projectBodyUseTransition(c).natal.views.map(v=>v.position),['day']);
 const d=fixture();d.primaryEvidence.actors[0].layer='hidden';assert.throws(()=>projectBodyUseTransition(d));
});
test('native API integration and scope: real chart, missing hour and explicit layer',()=>{
 const input={policy:BODY_USE_TRANSITION_VERSION,birth:{y:1997,m:6,d:28,hh:8,mm:0,calendar:'solar'},birthBasis:'verified-chart',gender:'남',targets:[target]};
 const r=analyzeBodyUseTransition(input);
 assert.equal(r.natal.views.length,4);assert.ok(r.forceReview.natal.evidence.profiles['visible:day']);assert.ok(r.outcomeReview.natal.views.length===4);assert.equal(r.forceReview.frames[0].evidence.scope,'sampled-frame-not-native-locality-screen');
 assert.deepEqual(find(r.frames[0].views,'day').arrivalRoles.map(x=>x.relativeTenGod),['식신','편관']);
 const single=analyzeBodyUseTransition({...input,transitLayers:['seun'],referencePositions:['month']});
 assert.deepEqual(single.frames[0].availableLayers,['seun']);assert.deepEqual(single.natal.views.map(v=>v.position),['month']);
 assert.equal(single.frames[0].views[0].arrivalRoles.length,1);
 assert.equal(single.frames[0].views[0].lifeStages.rows.length,5);
 assert.equal(single.frames[0].views[0].lifeStages.rows.at(-1).slotId,'seun');
 const partial=analyzeBodyUseTransition({...input,birth:{...input.birth,hh:null,mm:null},targets:[]});
 assert.equal(find(partial.natal.views,'hour').available,false);
 assert.equal(find(partial.natal.views,'hour').lifeStages,null);
 assert.equal(find(partial.natal.views,'day').lifeStages.rows.length,3);
 assert.equal(analyzeBodyUseTransition({...input,birthBasis:'provisional-chart'}).natal,null);
 assert.throws(()=>analyzeBodyUseTransition({...input,includeLatent:true}));
});

test('actual native force evidence is retained and frame capacity is separately scoped',()=>{
 const reading=fixture(),t=projectBodyUseTransition(reading),force=analyzeStemForceEvidence({saju:{pillars}}),relative=observeRelativeForce(force);
 const r=attachBodyUseForceReview(t,reading,force,relative),n=r.forceReview.natal,f=r.forceReview.frames[0];
 for(const a of t.natal.actors)assert.deepEqual(n.evidence.profiles[a.id].axes,relative.profiles[a.id].axes);
 for(const e of n.evidence.relations){const old=relative.edges.find(x=>x.id===e.nativeEdgeId);assert.deepEqual(e.blockers,old.blockers);assert.equal(e.screen,old.screen);}
 assert.equal(f.evidence.profiles['visible:day'].axes.anySubstantial,false);
 assert.equal(f.evidence.profiles['visible:day'].effectiveForce,null);
 assert.deepEqual(f.evidence.profiles['visible:day'].rootClashExposed,['day','year']);
 assert.ok(f.evidence.profiles['transit:daeun:visible'].axes.anySubstantial);
 const d=find(f.views,'day'),p=d.protectionReviews.find(q=>q.threatActorId==='transit:seun:visible').paths.find(q=>q.helperActorId==='transit:daeun:visible'&&q.kind==='protection');
 assert.equal(p.helperRole,'output');assert.ok(p.requirements.some(x=>x.id==='body-can-sustain-helper-role'&&x.satisfied===null));
 assert.equal(p.actionRelationIds.length,1);assert.equal(p.actualSufficiency,null);
 assert.ok(f.evidence.relations.every(e=>e.nativeEdgeId===null&&e.actualEffect===null));
 assert.ok(n.views.every(v=>v.actualSuccess===null));
 const limited=fixture();limited.frames[0].status='partial';limited.frames[0].missingLayers=['wolun'];const q=attachBodyUseForceReview(projectBodyUseTransition(limited),limited,force,relative).forceReview.frames[0];
 assert.equal(q.evidence.completeScope,false);assert.ok(q.evidence.relations.every(e=>e.screen==='unresolved'&&e.relative.relation==='unresolved'));
});

test('body-use outcome preserves opposing clues and both body/use pressure with exact recovery refs',()=>{
 const reading=fixture(),force=analyzeStemForceEvidence({saju:{pillars}}),rel=observeRelativeForce(force);
 const r=attachBodyUseOutcomeReview(attachBodyUseForceReview(projectBodyUseTransition(reading),reading,force,rel)),n=r.outcomeReview.natal,f=r.outcomeReview.frames[0].review;
 const day=find(f.views,'day'),food=day.candidates.find(c=>c.useActorId==='transit:daeun:visible'),kill=day.candidates.find(c=>c.useActorId==='transit:seun:visible');
 assert.equal(food.clues.find(c=>c.id==='use-exceeds-body-clue').state,'supported');
 assert.equal(food.clues.find(c=>c.id==='body-use-opposition-clue').state,'opposed');
 const p=f.pressures.find(q=>q.sourceActorId==='transit:seun:visible'&&q.targetActorId==='visible:day');
 assert.ok(p&&kill.pressureIds.includes(p.id));
 assert.ok(kill.pressureIds.some(id=>f.pressures.some(q=>q.id===id&&q.targetActorId==='transit:seun:visible')));
 const rescue=food.recoveryCandidates.find(q=>q.pressureId===p.id&&q.helperIsUse);
 assert.ok(rescue);assert.equal(rescue.actualRecovery,null);assert.ok(rescue.requirements.some(q=>q.id==='body-capacity-sufficient'));
 const alternative=kill.recoveryCandidates.find(q=>q.pressureId===p.id&&!q.helperIsUse&&q.helperRole==='output');
 assert.ok(alternative);assert.ok(alternative.requirements.some(q=>q.id==='body-capacity-sufficient'));
 for(const scope of [n,f]){
  const pressureIds=new Set(scope.pressures.map(p=>p.id));assert.equal(pressureIds.size,scope.pressures.length);
  for(const v of scope.views)for(const c of v.candidates){
   assert.ok(c.pressureIds.every(id=>pressureIds.has(id)));
   for(const q of c.recoveryCandidates){const pressure=scope.pressures.find(p=>p.id===q.pressureId);assert.ok(pressure.paths.some(p=>p.id===q.pathId));assert.ok(q.collateralPressureIds.every(id=>pressureIds.has(id)));}
   assert.equal(c.conditionalOutcome.actualState,null);assert.ok(c.conditionalOutcome.success.requirements.every(q=>q.satisfied===null));
   assert.ok(c.conditionalOutcome.failure.every(x=>x.actualFailure===null&&x.requirements.every(q=>q.satisfied===null)));
  }
 }
 assert.equal(r.outcomeReview.actualSuccess,null);assert.equal(r.outcomeReview.actualFailure,null);
});
test('partial scope does not turn missing roots or missing helper into negative proof',()=>{
 const reading=fixture();reading.frames[0].status='partial';reading.frames[0].missingLayers=['wolun'];
 const force=analyzeStemForceEvidence({saju:{pillars}}),r=attachBodyUseOutcomeReview(attachBodyUseForceReview(projectBodyUseTransition(reading),reading,force,observeRelativeForce(force)));
 const f=r.outcomeReview.frames[0].review,food=find(f.views,'day').candidates.find(c=>c.useActorId==='transit:daeun:visible');
 assert.equal(food.clues.find(c=>c.id==='use-exceeds-body-clue').state,'unresolved');
 assert.ok(f.pressures.every(p=>p.paths.every(q=>q.screen==='unresolved')));
 assert.ok(f.pressures.filter(p=>!p.paths.length).every(p=>p.pathState==='undetermined'));
 assert.equal(attachBodyUseOutcomeReview({status:'restricted'}).outcomeReview,null);
});

test('body-specific life stages cover every known branch independently of roots',()=>{
 const reading=fixture(),r=projectBodyUseTransition(reading);
 for(const v of r.natal.views){
  assert.equal(v.lifeStages.rows.length,4);
  assert.deepEqual(v.lifeStages.rows.map(x=>x.stage),pos.map(p=>lifeStage(v.body.stem,pillars[p].branch)));
  assert.ok(v.lifeStages.rows.every(x=>x.actualEffect===null));
  assert.equal(v.lifeStages.actualStrength,null);
 }
 for(const v of r.frames[0].views){
  assert.equal(v.lifeStages.rows.length,6);
  assert.deepEqual(v.lifeStages.rows.slice(4).map(x=>x.stage),['묘','미'].map(b=>lifeStage(v.body.stem,b)));
  assert.ok(v.strengthContext.roots.filter(x=>x.scope==='transit').every(x=>x.stage===lifeStage(v.body.stem,x.branch)));
 }
 const day=r.frames[0].views.find(v=>v.position==='day');
 assert.deepEqual(day.lifeStages.rows.map(x=>x.stage),['양','병','양','묘','절','쇠']);
 assert.ok(day.lifeStages.rows.length>day.strengthContext.roots.length);
});
