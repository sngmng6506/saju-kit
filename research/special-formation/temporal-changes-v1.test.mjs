import test from 'node:test';
import assert from 'node:assert/strict';
import {getWolun,getSaju,getTemporalPillars,analyzePatternOutcomeV10,analyzePatternOutcomeAssistantExtension,PATTERN_OUTCOME_V10_VERSION,PATTERN_OUTCOME_ASSISTANT_EXTENSION_VERSION} from '../../src/index.js';
import {analyzeBranchGroupsV2} from '../../src/core/extended-relations.js';
import {analyzeTemporalChanges,observeMinimalGroupSupports} from './temporal-changes-v1.mjs';
import {analyzeUsefulElementObjectives} from './useful-element-objectives-v1.mjs';
const p=text=>({stem:text[0],branch:text[1],text});
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((k,i)=>[k,ps[i]?p(ps[i]):null]))});
const t=(id,text)=>({id,pillar:p(text)});
const find=rows=>rows.find(g=>g.type==='branch.threeHarmony'&&g.members.join('')==='신자진');
test('redundant alternative layers are not individually mandatory',()=>{
 const saju=chart(['갑자','병인','경오','임술']);
 const transits=[t('daeun','경신'),t('seun','임신'),t('wolun','무진'),t('ilun','경진')],before=JSON.stringify({saju,transits});
 const g=find(observeMinimalGroupSupports({saju,transits}));
 assert.deepEqual(g.minimalLayerSets,[['daeun','wolun'],['seun','wolun'],['daeun','ilun'],['seun','ilun']]);
 assert.deepEqual(g.mandatoryLayers,[]);assert.equal(g.alternativesObserved,true);assert.equal(g.effective,null);
 assert.equal(JSON.stringify({saju,transits}),before);
});
test('natal membership admits empty support; same-stem different layers stay separate',()=>{
 const saju=chart(['경신','갑자','무진','임술']);
 const g=find(observeMinimalGroupSupports({saju,transits:[t('seun','경신'),t('ilun','경신')]}));
 assert.deepEqual(g.minimalLayerSets,[[]]);assert.equal(g.newMembership,false);
 assert.deepEqual(g.occurrences.filter(o=>o.branch==='신').map(o=>o.id),['year','seun','ilun']);
});
test('one required layer and two alternatives; partial only describes observed inventory',()=>{
 const saju=chart(['갑자','병인','경오',null]),transits=[t('daeun','경신'),t('seun','임신'),t('wolun','무진')];
 const g=find(observeMinimalGroupSupports({saju,transits}));
 assert.deepEqual(g.minimalLayerSets,[['daeun','wolun'],['seun','wolun']]);assert.deepEqual(g.mandatoryLayers,['wolun']);assert.equal(g.scope,'observed-layer-inventory-only');
 assert.throws(()=>observeMinimalGroupSupports({saju,transits:[transits[0],transits[0]]}),/invalid temporal layer/);
});
test('separate group-witness and F3 participant namespaces',()=>{
 const saju=chart(['기묘','신미','임인','신해']),args={saju,birthBasis:'verified-chart'};
 const p=analyzePatternOutcomeV10({...args,policy:PATTERN_OUTCOME_V10_VERSION}),b=analyzeUsefulElementObjectives(args);
 const g=p.access.groups.find(g=>g.element==='wood'&&g.kind==='complete-three');assert.ok(g);
 assert.ok(p.reviews.some(q=>q.rules.some(r=>r.kind==='damage'&&r.witnesses.some(w=>w.roles.obstacle===g.id))));
 assert.ok(!b.formation.actors.some(a=>a.id===g.id));
 // F3 participants are assistant candidates, not every damage endpoint.
 assert.ok(!b.synthesis.candidates.some(c=>c.participants.some(a=>a.occurrenceId===g.id)));
 const s=chart(['병자','기해','계묘','기미']);
 const e=analyzePatternOutcomeAssistantExtension({saju:s,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_ASSISTANT_EXTENSION_VERSION});
 const links=e.assistantExtension.candidates.flatMap(q=>q.branchDependencies.flatMap(d=>d.alternatives));
 assert.ok(links.length>0);assert.ok(links.every(x=>x.groupId.startsWith('group:')&&x.transformationConfirmed===null));
});
const at=x=>({...x,timeBasis:'UTC+09:00'});
const prev=x=>{const d=new Date(Date.UTC(x.y,x.m-1,x.d,x.hh,x.mm)-60000);return at({y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes()});};
const births=[{y:1980,m:2,d:9,hh:12,mm:0},{y:2000,m:6,d:15,hh:12,mm:0},{y:1992,m:11,d:12,hh:8,mm:30}];
const counts={comparisons:0,layerEnter:0,layerExit:0,arrivalEnter:0,arrivalExit:0,contactEnter:0,contactExit:0,objectiveEnter:0,objectiveExit:0,groupEnter:0,groupExit:0,groupRetained:0,groupRetainedChanged:0,alternateSupportRecords:0};
const checkPartition=d=>assert.equal(new Set([...d.retained,...d.entered,...d.exited]).size,d.retained.length+d.entered.length+d.exited.length);
for(const [i,birth] of births.entries())test('endpoint identities across calendar boundaries '+i,()=>{
 const boundaries=[at(getWolun(2026,1).startsAt),at(getWolun(2026,5).startsAt),at({y:2026,m:6,d:15,hh:0,mm:0})];
 for(const [j,to] of boundaries.entries()){
  const from=prev(to),args={birth,birthBasis:'verified-chart',gender:i===1?'여':'남',from,to},before=JSON.stringify(args),r=analyzeTemporalChanges(args),d=r.delta;
  assert.equal(r.status,'diagnostic');assert.equal(r.decisionAuthority,false);assert.equal(r.actualOutcomeChange,null);assert.equal(r.actualForceChange,null);assert.equal(JSON.stringify(args),before);
  for(const k of ['layers','arrivals','pairs','contacts','objectiveArrivalRefs'])checkPartition(d[k]);
  const changed=d.layers.entered.map(k=>JSON.parse(k)[1]).sort();
  const expected=j===0?['seun','wolun']:j===1?['wolun']:['ilun'];
  if(j<2&&from.d!==to.d)expected.push('ilun');
  assert.deepEqual(changed,expected.sort());assert.equal(d.layers.exited.length,changed.length);
  checkPartition(d.groups.membership);assert.equal(d.groups.retained.length,d.groups.membership.retained.length);
  for(const g of d.groups.retained){checkPartition(g.occurrenceDelta);checkPartition(g.minimalSupportDelta);assert.equal(g.effectiveChange,null);}
  counts.comparisons++;for(const [name,k] of [['layer','layers'],['arrival','arrivals'],['contact','contacts'],['objective','objectiveArrivalRefs']]){counts[name+'Enter']+=d[k].entered.length;counts[name+'Exit']+=d[k].exited.length;}
  counts.groupEnter+=d.groups.membership.entered.length;counts.groupExit+=d.groups.membership.exited.length;counts.groupRetained+=d.groups.retained.length;
  counts.groupRetainedChanged+=d.groups.retained.filter(g=>g.occurrenceDelta.entered.length||g.occurrenceDelta.exited.length).length;
  counts.alternateSupportRecords+=[...d.groups.from,...d.groups.to].filter(g=>g.alternativesObserved).length;
 }
});
test('real calendar natal membership persists while a daily member enters or exits',()=>{
 let birth,group;
 // Deterministic synthetic calendar search, not a source label or tuned policy.
 for(let day=1;day<=28&&!birth;day++)for(const hh of [0,4,8,12,16,20]){
  const b={y:2000,m:6,d:day,hh,mm:0},s=getSaju(b);
  const g=analyzeBranchGroupsV2(Object.values(s.pillars).map(p=>p.branch)).find(g=>g.type==='branch.threeHarmony');
  if(g){birth=b;group=g;break;}
 }
 assert.ok(birth&&group);
 let to;
 for(let day=2;day<=28;day++){
  const a=at({y:2026,m:6,d:day,hh:0,mm:0});
  const b=prev(a);
  if(group.members.includes(getTemporalPillars(a).ilun.pillar.branch)!==group.members.includes(getTemporalPillars(b).ilun.pillar.branch)){to=a;break;}
 }
 assert.ok(to);
 const r=analyzeTemporalChanges({birth,birthBasis:'verified-chart',gender:'남',from:prev(to),to}),id=JSON.stringify([group.type,group.members]);
 const g=r.delta.groups.retained.find(x=>x.id===id);assert.ok(g);
 assert.ok(g.occurrenceDelta.entered.length||g.occurrenceDelta.exited.length);
 assert.deepEqual(g.minimalSupportDelta,{retained:['[]'],entered:[],exited:[]});
 counts.retainedGroupControl=1;
});
test('same endpoint is idempotent and scope limitations stay explicit',()=>{
 const birth=births[0],to=at({y:2026,m:6,d:15,hh:12,mm:0}),args={birth,birthBasis:'verified-chart',from:to,to};
 const r=analyzeTemporalChanges(args);
 assert.equal(r.scope.fromDecade,'not-requested');
 for(const k of ['layers','arrivals','pairs','contacts','objectiveArrivalRefs']){assert.deepEqual(r.delta[k].entered,[]);assert.deepEqual(r.delta[k].exited,[]);}
 const partial=analyzeTemporalChanges({...args,birth:{y:birth.y,m:birth.m,d:birth.d},gender:'남'});
 assert.equal(partial.status,'partial');assert.equal(partial.scope.fromDecade,'unavailable');
 const provisional=analyzeTemporalChanges({...args,birthBasis:'provisional-chart'});assert.equal(provisional.delta,null);
 assert.throws(()=>analyzeTemporalChanges({...args,from:to,to:prev(to)}),/reversed temporal interval/);
});
test.after(()=>console.log('D6_CHANGE_TOTALS '+JSON.stringify(counts)));
