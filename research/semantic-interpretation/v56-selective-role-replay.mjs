import {stemCombination,branchPairRelations} from '../../src/core/relations.js';
import {elementRelation} from '../../src/core/elements.js';
import {analyzePatternPolicy} from '../../src/features/pattern/pipeline.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {projectSelectiveRoleConditions} from '../../src/features/pattern/selective-role-conditions.js';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],order=['year','month','day','hour'];
const control=(a,b)=>{const r=elementRelation(a.element,b.element);return r.type==='control'&&r.direction==='left-to-right';};
const generate=(a,b)=>{const r=elementRelation(a.element,b.element);return r.type==='generate'&&r.direction==='left-to-right';};
const pairKey=(a,b)=>key([a.id,b.id].sort());
const peer=['비견','겁재'],output=['식신','상관'],wealth=['정재','편재'];
// Separate literal operation, target occurrence, and proposed preserved role.
// Neither combination nor branch clash deletes a participant.
function review(saju,r){
 const all=r.routeReview.occurrences,visible=all.filter(a=>a.layer==='visible'),hidden=all.filter(a=>a.layer==='hidden');
 const pairs=visible.flatMap((a,i)=>visible.slice(i+1).filter(b=>stemCombination(a.stem,b.stem)).map(b=>({id:pairKey(a,b),a,b})));
 const clash=order.flatMap((a,i)=>order.slice(i+1).filter(b=>saju.pillars[a]&&saju.pillars[b]&&branchPairRelations(saju.pillars[a].branch,saju.pillars[b].branch).some(x=>x.type==='branch.clash')).map(b=>({id:key([a,b]),positions:[a,b]})));
 const contexts=[];
 const roots=a=>a.layer==='visible'?a.roots.map(z=>({position:z.position,stem:z.stem,role:z.role,match:z.match,clashExposed:z.clashExposed})): [{position:a.position,stem:a.stem,role:a.role,match:'exact-stem',clashExposed:a.clashExposed}];
 const describe=a=>({id:a.id,stem:a.stem,tenGod:a.tenGod,layer:a.layer,roots:roots(a),otherCombinationIds:pairs.filter(p=>p.a.id===a.id||p.b.id===a.id).map(p=>p.id),actualRole:null});
 const add=(motif,mechanism,roles,detail,conditions)=>{
  if(new Set(Object.values(roles).map(a=>a.id)).size!==Object.keys(roles).length)return;
  const candidateIds=r.selection.candidates.filter(c=>c.stems.includes(roles.preserved.stem)&&c.family===(motif==='combine-killing-preserve-wealth'?'wealth':motif==='control-officer-preserve-killing'?'killing':'officer')).map(c=>c.id);
  contexts.push({id:key([motif,Object.entries(roles).map(([k,a])=>[k,a.id]),detail.contactId??null]),motif,mechanism,roles:Object.fromEntries(Object.entries(roles).map(([k,a])=>[k,a.id])),participants:Object.values(roles).map(describe),candidateIds,detail,conditions,actualRestriction:null,actualPreservation:null,actualSelection:null});
 };
 // 合煞存財: external pair, literal wealth-to-killing route, separate wealth.
 for(const p of pairs){
 const k=[p.a,p.b].find(a=>a.tenGod==='편관'&&!a.dayReference),h=[p.a,p.b].find(a=>peer.includes(a.tenGod)&&!a.dayReference);
 if(!k||!h||k.id===h.id)continue;
 for(const w of visible.filter(a=>wealth.includes(a.tenGod)&&!a.dayReference&&generate(a,k))){
 const compete=pairs.filter(q=>q.id!==p.id&&[q.a.id,q.b.id].some(id=>id===k.id||id===h.id)).map(q=>q.id);
 const span=Math.abs(order.indexOf(k.position)-order.indexOf(h.position));
 const lo=Math.min(order.indexOf(k.position),order.indexOf(h.position)),hi=Math.max(order.indexOf(k.position),order.indexOf(h.position));
 const intervening=visible.filter(a=>order.indexOf(a.position)>lo&&order.indexOf(a.position)<hi).flatMap(a=>[k,h].filter(b=>control(a,b)).map(b=>({from:a.id,to:b.id})));
 add('combine-killing-preserve-wealth','external-stem-combination',{helper:h,restricted:k,preserved:w},{contactId:p.id,span,competingPairIds:compete,interveningControls:intervening,wealthFeedsKilling:true,helperControlsWealth:control(h,w)},['combination-operation-effective','killing-role-restricted','wealth-role-preserved','peer-wealth-pressure-reviewed']);
 }
 }
 // 去官留煞: a visible output controls a visible officer; month hidden
 // killing is a different occurrence, not an automatically freed role.
 for(const o of visible.filter(a=>a.tenGod==='정관'))for(const h of visible.filter(a=>output.includes(a.tenGod)&&control(a,o)))for(const k of hidden.filter(a=>a.position==='month'&&a.tenGod==='편관')){
 add('control-officer-preserve-killing','direct-stem-control',{helper:h,restricted:o,preserved:k},{contactId:key([h.id,o.id,'control']),sameElement:k.element===o.element,helperAlsoControlsPreserved:control(h,k),preservedClashExposed:k.clashExposed},['officer-control-effective','killing-hidden-access','selective-control-justified','killing-role-preserved']);
 }
 // 去煞留官: physical month hidden killing exposed by clash. Retained
 // visible officer can share same-element root at the very same branch.
 for(const c of clash.filter(c=>c.positions.includes('month')))for(const k of hidden.filter(a=>a.position==='month'&&a.tenGod==='편관'))for(const o of visible.filter(a=>a.tenGod==='정관')){
 const exposedRoots=roots(o).filter(z=>c.positions.includes(z.position));
 add('clash-killing-preserve-officer','branch-clash-exposure',{restricted:k,preserved:o},{contactId:c.id,clashPositions:c.positions,preservedRootExposure:exposedRoots,sharedMonthRootContext:exposedRoots.some(z=>z.position==='month'),otherRootContexts:roots(o).filter(z=>!c.positions.includes(z.position))},['clash-effect-on-killing','officer-root-preservation','selective-removal-justified','officer-role-preserved']);
 }
 assert.equal(new Set(contexts.map(x=>x.id)).size,contexts.length);
 return contexts;
}
const fixture=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const rows=fixture.cases.map(c=>{
 const saju={pillars:Object.fromEntries(order.map((p,i)=>[p,{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
 const r=analyzePatternPolicy({saju,birthBasis:'verified-chart',policy:'pattern-useful-element-v10'},10);
 const contexts=review(saju,r);
 const occ=r.routeReview.occurrences;
 const visible=occ.filter(a=>a.layer==='visible');
 const combos=visible.flatMap((a,i)=>visible.slice(i+1).filter(b=>stemCombination(a.stem,b.stem)).map(b=>({id:pairKey(a,b),type:'stem.combine',slots:[a.position,b.position]})));
 const clashes=order.flatMap((a,i)=>order.slice(i+1).filter(b=>branchPairRelations(saju.pillars[a].branch,saju.pillars[b].branch).some(x=>x.type==='branch.clash')).map(b=>({id:key([a,b]),type:'branch.clash',slots:[a,b]})));
 const actors=occ.map(a=>({...a,scope:'natal',slot:a.position,roots:(a.layer==='visible'?a.roots:[{position:a.position,stem:a.stem,role:a.role,match:'exact-stem',clashExposed:a.clashExposed}]).map(x=>({...x,id:key([x.position,x.stem]),slot:x.position,clashRefs:clashes.filter(c=>c.slots.includes(x.position)).map(c=>c.id)}))}));
 const comparison=projectSelectiveRoleConditions({actors,contacts:[...combos,...clashes],candidates:r.selection.candidates,completeScope:r.completeHour});
 assert.deepEqual(comparison.map(x=>x.id).sort(),contexts.map(x=>x.id).sort(),'shared comparator preserves natal replay '+c.id);
 for(const q of comparison){
 const old=contexts.find(x=>x.id===q.id);
 assert.deepEqual(q.candidateIds,old.candidateIds);
 assert.equal(q.actualPreservation,null);
 if(q.mechanism==='direct-stem-control')assert.equal(q.comparison.preservedSameOperationContext,old.detail.helperAlsoControlsPreserved);
 if(q.mechanism==='branch-clash-exposure'){assert.equal(q.comparison.preservedSameOperationContext,old.detail.preservedRootExposure.length>0);assert.ok(q.comparison.sharedExposedPhysicalRootIds.length);}
 }
 return {id:c.id,motif:c.annotation.motif,contexts,comparison};
});
const exact=(id,motif,roles)=>{const row=rows.find(r=>r.id===id),matches=row.contexts.filter(c=>c.motif===motif&&Object.entries(roles).every(([k,v])=>c.roles[k]===v));assert.equal(matches.length,1,id);return matches[0];};
const mao=exact('mao-wealth','combine-killing-preserve-wealth',{helper:'visible:year',restricted:'visible:month',preserved:'visible:hour'});
const yue=exact('zp-3752-06','control-officer-preserve-killing',{helper:'visible:year',restricted:'visible:month',preserved:'hidden:month:병'});
const shen=exact('zp-3752-07','clash-killing-preserve-officer',{restricted:'hidden:month:정',preserved:'visible:year'});
assert.equal(yue.detail.helperAlsoControlsPreserved,true);
assert.equal(shen.detail.sharedMonthRootContext,true);
assert.ok(mao.detail.helperControlsWealth);
const all=rows.flatMap(r=>r.contexts),counts={};
for(const c of all){counts[c.motif]=(counts[c.motif]??0)+1;assert.equal(c.actualRestriction,null);assert.equal(c.actualPreservation,null);assert.equal(c.actualSelection,null);}
console.log('V56_SELECTIVE_ROLE_REPLAY '+key({charts:rows.length,counts,chartsWithContexts:rows.filter(r=>r.contexts.length).length,sharedClashRoot:all.filter(c=>c.detail.sharedMonthRootContext).length,alsoControlsPreserved:all.filter(c=>c.detail.helperAlsoControlsPreserved).length,examples:{mao,yue,shen},scope:'structural-source-contrast-not-confirmed-removal'}));
