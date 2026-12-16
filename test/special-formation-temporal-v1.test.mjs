import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {projectSpecialTemporalObservations as observe,projectSpecialCandidateTemporal as review} from '../src/features/service/special-formation-temporal-v1.js';
import {observeTransitLayers} from '../src/features/transit/evidence.js';
import {interpretSpecialUsefulRole} from '../src/features/interpretation/special-useful-role-v1.js';
import {analyzeBranchGroupsV2} from '../src/core/extended-relations.js';
const input={policy:COMPREHENSIVE_CHART_VERSION,birth:{y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',includeHypothesisSynthesis:true,targets:[{y:2087,m:6,d:13,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
const pillar=text=>({stem:text[0],branch:text[1],text});
function read(r,p){return p.split('/').slice(1).reduce((o,k)=>{assert.ok(o!=null&&Object.hasOwn(o,k),p);return o[k];},r);}
function checkPointers(result,obj){
 if(!obj||typeof obj!=='object')return;
 for(const [k,v] of Object.entries(obj)){
  if(k.toLowerCase().endsWith('pointer')&&typeof v==='string')read(result,v);
  else if(k.toLowerCase().endsWith('pointers')&&Array.isArray(v))v.forEach(p=>read(result,p));
  else checkPointers(result,v);
 }
}
function assertNullAuthority(obj){
 if(!obj||typeof obj!=='object')return;
 for(const [k,v] of Object.entries(obj)){
  if(k.startsWith('actual'))assert.equal(v,null,k);
  else if(k==='selectionAuthority')assert.equal(v,false);
  else assertNullAuthority(v);
 }
}
function envelope(pillars,layers){
 const n=observeTransitLayers({pillars},layers,{crossLayerRepetitionOnly:true});
 const arrivals=n.layers.flatMap(l=>[{id:'transit:'+l.id+':visible',transitLayer:l.id,layer:'visible',stem:l.stem.stem,element:l.stem.element,hiddenRole:null},...l.branch.hiddenStems.map(h=>({id:'transit:'+l.id+':hidden:'+h.stem,transitLayer:l.id,layer:'hidden',stem:h.stem,element:h.element,hiddenRole:h.role}))]);
 return {chart:{pillars},natalReferences:{packet:[]},temporal:{shared:{packet:{}},frames:[{packet:{temporal:{status:'diagnostic',layers,arrivals,daeun:{status:'observed'}}}}]}};
}
test('huaqi replays exact natal day pair and only visible incoming competing partner',()=>{
 const r=analyzeComprehensiveChart(input),h=r.modules.hypothesisSynthesis,f=h.frames[0],s=f.candidateRoutes.find(c=>c.candidateId.startsWith('special:huaqi:')).specialReview;
 assert.equal(s.status,'conditional-review');
 assert.equal(s.pairReview.target,'water');
 assert.deepEqual(s.pairReview.participants.map(a=>a.actorId),['visible:month','visible:day']);
 assert.equal(s.pairReview.h7Status,'not-evaluated');
 assert.deepEqual(s.pairReview.competingPartners.map(p=>[p.natalActorId,p.arrivalId]),[['visible:day','transit:wolun:visible']]);
 assert.equal(s.layerReviews.find(l=>l.transitLayer==='daeun').status,'maintenance-review');
 const seun=s.layerReviews.find(l=>l.transitLayer==='seun');
 assert.equal(seun.visibleStatus,'conditional-review');
 assert.equal(seun.status,'opposition-review');
 assert.ok(seun.arrivalSignals.some(a=>a.stem==='기'&&a.hiddenRole==='principal'&&a.direction==='opposition'));
 assert.ok(s.crossLayerTensions.some(t=>t.supportLayer==='daeun'&&t.oppositionLayer==='seun'));
 assert.ok(s.conditionReviews.find(c=>c.id==='day-pair-effective-transformation').sourcePointers.length);
 assert.equal(s.conditionReviews.find(c=>c.id==='source-specific-sufficiency').state,'unresolved');
 for(const p of s.pairReview.competingPartners){
  const q=read(r,p.sourcePointer);
  assert.equal(q.stemCombination.associatedElement,s.pairReview.target);
  assert.equal(q.right,p.natalActorId.split(':')[1]);
  assert.equal(q.left,p.transitLayer);
 }
 checkPointers(r,h);assertNullAuthority(s);assertNullAuthority(f.specialTemporalObservations);
});
test('following candidate uses its own role policy, roots, quality and exact obligations even when not preferred',()=>{
 const r=analyzeComprehensiveChart({...input,birth:{y:1985,m:1,d:1,hh:0,mm:30,calendar:'solar',timezone:'Asia/Seoul'},targets:[{y:2016,m:6,d:13,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 const c=r.modules.parallelFormationReview.candidates.find(c=>c.family==='follow-output');
 assert.equal(c.nativeScreen.status,'review');
 const h=r.modules.hypothesisSynthesis,f=h.frames[0],s=f.candidateRoutes.find(x=>x.candidateId===c.id).specialReview;
 assert.equal(s.status,'conditional-review');
 assert.equal(s.pairReview,null);
 assert.equal(s.followingReview.nativeQualityStatus,c.followingQuality[0].status);
 assert.ok(s.followingReview.adversePrincipalHiddenArrivalIds.length);
 assert.ok(s.followingReview.daySupportAccessCandidates.some(r=>r.match==='exact-stem'));
 for(const l of s.layerReviews)for(const a of l.arrivalSignals){
  const role=c.usefulRoleCandidates.roles.find(x=>x.element===a.element);
  assert.equal(role.role,a.functionalRole);assert.equal(role.stance,a.role);
 }
 assert.ok(s.conditionReviews.find(c=>c.id==='output-led-flow').arrivalIds.length);
 assert.ok(s.conditionReviews.find(c=>c.id==='wealth-reception').arrivalIds.length);
 assert.ok(s.conditionReviews.every(c=>c.actualSatisfied===null));
 checkPointers(r,h);assertNullAuthority(s);
});
test('all five existing following role profiles are replayed independently; unknown profiles not guessed',()=>{
 const pillars={year:pillar('정해'),month:pillar('정미'),day:pillar('갑자'),hour:pillar('병진')};
 const layers=[{id:'daeun',pillar:pillar('을묘')},{id:'seun',pillar:pillar('정묘')},{id:'wolun',pillar:pillar('무오')},{id:'ilun',pillar:pillar('경신')}];
 const o=observe(envelope(pillars,layers),0);
 const scope={status:'diagnostic',actors:[{id:'visible:day',position:'day',layer:'visible',rootState:null,uncontestedRootIds:[],contestedRootIds:[]}],formations:[],hypotheses:[]};
 const families=['follow-wealth','follow-officer-killing','follow-output','follow-prosperity','follow-strong'];
 for(const family of families){
  const role=interpretSpecialUsefulRole({family,dayElement:'wood'});
  const c={family,nativeScreen:{},usefulRoleCandidates:role,directions:{support:[...role.useful.candidateElements,...role.favorableElements],opposition:role.unfavorableElements,mixed:[]},followingQuality:[]};
  const s=review(c,o,{scope,pillars,frameIndex:0,candidateIndex:0});
  assert.equal(s.status,'conditional-review');
  for(const signal of s.layerReviews.flatMap(l=>l.arrivalSignals)){
   const expected=role.roles.find(r=>r.element===signal.element);
   assert.equal(signal.functionalRole,expected.role);
   assert.equal(signal.direction,['useful','favorable'].includes(expected.stance)?'support':expected.stance==='adverse'?'opposition':'unassigned');
  }
  assertNullAuthority(s);
 }
 assert.equal(review({family:'follow-qi',nativeScreen:{}},o,{scope,pillars,frameIndex:0,candidateIndex:0}).status,'policy-unavailable');
});
test('minimal transit sets preserve alternative independent completions, not only common mandatory layers',()=>{
 const pillars={year:pillar('정해'),month:pillar('정미'),day:pillar('갑자'),hour:pillar('병진')};
 const layers=[{id:'daeun',pillar:pillar('을묘')},{id:'seun',pillar:pillar('정묘')},{id:'wolun',pillar:pillar('무오')},{id:'ilun',pillar:pillar('경신')}];
 const o=observe(envelope(pillars,layers),0),g=o.branchGroups.find(g=>g.members.join('')==='해묘미');
 assert.equal(g.newMembership,true);
 assert.deepEqual(g.requiredTransitLayers,[]);
 assert.deepEqual(g.minimalTransitLayerSets,[['daeun'],['seun']]);
 assert.equal(g.actualTransformation,null);
 // Already-complete natal groups retain the empty witness; they are not new.
 const prior={...pillars,hour:pillar('정묘')};
 const existing=observe(envelope(prior,layers),0).branchGroups.find(g=>g.members.join('')==='해묘미');
 assert.equal(existing.newMembership,false);
 assert.deepEqual(existing.minimalTransitLayerSets,[[]]);
});
test('no gender explicitly omits daeun; shared and per-frame temporal pointers remain valid',()=>{
 const {gender,...withoutGender}=input;
 const r=analyzeComprehensiveChart({...withoutGender,targets:[...input.targets,{...input.targets[0],d:14}]});
 const h=r.modules.hypothesisSynthesis;
 assert.equal(h.frames.length,2);
 for(const f of h.frames){
  assert.ok(f.specialTemporalObservations.missingLayers.includes('daeun'));
  assert.equal(f.specialTemporalObservations.daeunStatus,'not-requested');
  const s=f.candidateRoutes.find(c=>c.specialReview).specialReview;
  assert.ok(s.layerReviews.every(l=>l.transitLayer!=='daeun'));
  assertNullAuthority(s);
 }
 checkPointers(r,h);
});
test('restricted and partial inputs cannot leak candidate temporal reasoning; ordinary defaults unchanged',()=>{
 const a=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart'}).modules.hypothesisSynthesis;
 assert.equal(a.status,'restricted');assert.deepEqual(a.frames,[]);
 const b=analyzeComprehensiveChart({...input,birth:{...input.birth,hh:null,mm:null}}).modules.hypothesisSynthesis;
 assert.equal(b.status,'partial');assert.deepEqual(b.frames,[]);
 const old=analyzeComprehensiveChart({...input,includeHypothesisSynthesis:false});
 assert.equal(old.modules.hypothesisSynthesis,undefined);
});
test('24 diverse synthetic sampled charts preserve exact native layers and source pointers',()=>{
 let reviewed=0;
 for(let i=0;i<24;i++){
  const birth={y:1985+i,m:(i*5)%12+1,d:(i*7)%27+1,hh:(i*3)%24,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
  const r=analyzeComprehensiveChart({...input,birth,targets:[{y:birth.y+30,m:6,d:13,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
  const h=r.modules.hypothesisSynthesis;checkPointers(r,h);
  for(const f of h.frames)for(const c of f.candidateRoutes.filter(c=>c.specialReview)){
   reviewed++; assertNullAuthority(c.specialReview);
   assert.equal(c.specialReview.layerReviews.length,f.specialTemporalObservations.layers.length);
   const s=c.specialReview;
   for(const g of s.branchGroupReviews)for(const set of g.minimalTransitLayerSets){
    const natal=Object.values(r.modules.unified.chart.pillars).map(p=>p.branch);
    const ts=f.specialTemporalObservations.layers;
    const present=layers=>analyzeBranchGroupsV2([...natal,...ts.filter(t=>layers.includes(t.id)).map(t=>t.pillar.branch)]).some(x=>x.type===g.type&&x.members.join('')===g.members.join(''));
    assert.ok(present(set));assert.ok(set.every(l=>!present(set.filter(x=>x!==l))));
   }
  }
 }
 assert.ok(reviewed>0);
});
test('distinct natal day pairs keep their own exact competing-partner identities',()=>{
 const pillars={year:pillar('병자'),month:pillar('병오'),day:pillar('신축'),hour:pillar('임진')};
 const layers=[{id:'daeun',pillar:pillar('신묘')},{id:'seun',pillar:pillar('병오')},{id:'wolun',pillar:pillar('정미')}];
 const o=observe(envelope(pillars,layers),0);
 const scope={status:'diagnostic',actors:Object.keys(pillars).map(position=>({id:'visible:'+position,position,layer:'visible',rootState:null,uncontestedRootIds:[],contestedRootIds:[]})),formations:['year','month'].map(p=>({id:'stem.combine:'+p+'-day',layer:'stem',dayParticipates:true,positions:[p,'day']})),hypotheses:[]};
 for(const [i,p] of ['year','month'].entries()){
  const c={family:'huaqi',nativeScreen:{formationId:'stem.combine:'+p+'-day',target:'water',supportingElements:['metal'],opposingElements:['earth'],h7Status:'not-evaluated'},directions:{support:['metal','water'],opposition:['earth'],mixed:[]}};
  const r=review(c,o,{scope,pillars,frameIndex:0,candidateIndex:i});
  assert.deepEqual(r.pairReview.participants.map(a=>a.position),[p,'day']);
  assert.deepEqual(r.pairReview.competingPartners.map(a=>[a.natalActorId,a.arrivalId]),[['visible:'+p,'transit:daeun:visible'],['visible:day','transit:seun:visible']]);
  assertNullAuthority(r);
 }
});
