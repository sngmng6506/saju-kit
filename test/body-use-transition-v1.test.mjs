import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeBodyUseTransition,BODY_USE_TRANSITION_VERSION} from '../src/entrypoints/service.js';
import {projectBodyUseTransition} from '../src/features/service/body-use-transition-v1.js';
import {elementRelation,stemInfo} from '../src/core/elements.js';
import {tenGodForStem} from '../src/core/natal.js';
import {getHiddenStems} from '../src/core/hidden-stems.js';
import {stemCombination} from '../src/core/relations.js';
import {branchRelationsV2} from '../src/core/extended-relations.js';
const pos=['year','month','day','hour'];
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const pillars={year:{stem:'정',branch:'축'},month:{stem:'병',branch:'오'},day:{stem:'신',branch:'축'},hour:{stem:'임',branch:'진'}};
const p=(id,stem,branch)=>({id,pillar:{stem,branch,text:stem+branch}});
function fixture(){
 const actors=pos.map(position=>({id:'visible:'+position,position,layer:'visible',stem:pillars[position].stem,...stemInfo(pillars[position].stem)}));
 const tp=[p('daeun','계','묘'),p('seun','정','미')],arrivals=tp.map(t=>({id:'transit:'+t.id+':visible',transitLayer:t.id,layer:'visible',stem:t.pillar.stem,...stemInfo(t.pillar.stem)}));
 const all=[...actors,...arrivals],slot=a=>a.position??a.transitLayer,branch=a=>pillars[slot(a)]?.branch??tp.find(t=>t.id===slot(a)).pillar.branch;
 const pair=(a,b)=>({left:slot(a),right:slot(b),stemRelation:elementRelation(a.element,b.element),stemCombination:stemCombination(a.stem,b.stem),branchSignals:branchRelationsV2(branch(a),branch(b))});
 const view=(a,rows,transit)=>({position:a.position,available:true,anchorId:a.id,relations:rows.map(b=>({...transit?{arrivalId:b.id,relativeTenGod:tenGodForStem(a.stem,b.stem)}:{targetId:b.id,tenGod:tenGodForStem(a.stem,b.stem)},elementRelation:elementRelation(a.element,b.element)}))});
 const roots=actors.map(a=>({position:a.position,stem:a.stem,positions:pos.map(position=>({position,branch:pillars[position].branch,stage:'관대',exposedToClash:false,matches:getHiddenStems(pillars[position].branch).filter(h=>h.element===a.element).map(h=>({stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element'}))}))}));
 return {version:'stem-reading-evidence-v1-preview',status:'diagnostic',completeHour:true,referencePositions:pos,transitLayers:['daeun','seun'],primaryEvidence:{actors,views:actors.map(a=>view(a,actors.filter(b=>b.id!==a.id),false)),pairs:actors.flatMap((a,i)=>actors.slice(i+1).map(b=>pair(a,b)))},
 structuralEvidence:{season:{seasonElement:'fire',monthPrincipalElement:'fire'},roots},frames:[{target,status:'diagnostic',availableLayers:['daeun','seun'],missingLayers:[],primaryEvidence:{arrivals,pillars:tp,views:actors.map(a=>view(a,arrivals,true)),pairs:[...arrivals.flatMap(a=>actors.map(b=>pair(a,b))),pair(arrivals[0],arrivals[1])]}}]};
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
 assert.equal(r.natal.views.length,4);
 assert.deepEqual(find(r.frames[0].views,'day').arrivalRoles.map(x=>x.relativeTenGod),['식신','편관']);
 const single=analyzeBodyUseTransition({...input,transitLayers:['seun'],referencePositions:['month']});
 assert.deepEqual(single.frames[0].availableLayers,['seun']);assert.deepEqual(single.natal.views.map(v=>v.position),['month']);
 assert.equal(single.frames[0].views[0].arrivalRoles.length,1);
 const partial=analyzeBodyUseTransition({...input,birth:{...input.birth,hh:null,mm:null},targets:[]});
 assert.equal(find(partial.natal.views,'hour').available,false);
 assert.equal(analyzeBodyUseTransition({...input,birthBasis:'provisional-chart'}).natal,null);
 assert.throws(()=>analyzeBodyUseTransition({...input,includeLatent:true}));
});
