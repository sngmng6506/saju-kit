// Research-only: compare independently composed native and public packets.
// Counts structural information, not semantic value or predictive accuracy.
import assert from 'node:assert/strict';
import {analyzeCompoundExplanation,COMPOUND_EXPLANATION_VERSION} from 'saju-kit/service';
import {auditNativeRetention} from './v29-native-retention.mjs';
import {writeFileSync} from 'node:fs';
import {getSaju,getDayPillar,hourPillar} from '../../src/core/calendar.js';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {buildTraditionalJudgment,TRADITIONAL_JUDGMENT_VERSION} from '../../src/features/interpretation/traditional-judgment-v11.js';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from 'saju-kit/service';
const positions=['year','month','day','hour'];
function realize(ps){
 for(let y=1900;y<=2100;y++){
  if(![y-1,y].some(z=>pillarFromIndex(z-1984).text===ps[0]))continue;
  for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
   if(getDayPillar({y,m,d}).text!==ps[2])continue;
   for(let hh=0;hh<=22;hh+=2){if(hourPillar(ps[2][0],hh).text!==ps[3])continue;const birth={y,m,d,hh,mm:0};
    let s;try{s=getSaju(birth);}catch(e){if(['clock-policy-open','time-required'].includes(e.code))continue;throw e;}
    if(positions.every((p,i)=>s.pillars[p]?.text===ps[i]))return birth;
   }
  }
 }
 return null;
}
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const cases=[
 {id:'placement',birth:realize(['계유','신유','기묘','을해']),sourceFixture:'zp-3750-10'},
 {id:'transition',birth:realize(['신묘','신묘','계유','기미']),sourceFixture:'zp-3750-06'},
 {id:'role-tension',birth:realize(['기유','병자','갑신','경오'])},
 {id:'basic',birth},
 {id:'partial',birth:{y:2000,m:2,d:9}},
 {id:'provisional',birth,birthBasis:'provisional-chart'},
 {id:'temporal',birth,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'}
];
function packet(c){const {id,sourceFixture,...input}=c;return analyzeInterpretationSynthesisService({birthBasis:'verified-chart',...input,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});}
const missing=new Set(['special','family-unresolved','ordinary']);
outer:for(const m of [1,3,5,7,9,11,2,4,6,8,10,12])for(const hh of [2,14,8,20])for(const d of [15,3,24]){
 const c={birth:{y:2000,m,d,hh,mm:0}},p=packet(c);
 if(missing.has(p.status)){cases.push({...c,id:p.status==='ordinary'?'ordinary-selected':p.status});missing.delete(p.status);}
 if(!missing.size)break outer;
}

assert.deepEqual([...missing],[]);
assert.equal(cases.length,10);
const panel=cases.map(c=>({...c,panel:'targeted'}));
for(const y of [1980,1990,2000,2010,2020])for(const m of Array.from({length:12},(_,i)=>i+1))for(const hh of [0,6,12,18])panel.push({id:[y,m,hh].join('-'),panel:'calendar',birth:{y,m,d:15,hh,mm:0}});
const key=(candidateId,r)=>JSON.stringify([candidateId,r.ruleId,r.witnessId]);
assert.throws(()=>analyzeCompoundExplanation({birth,birthBasis:'verified-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION}),e=>e.code==='compound-explanation-policy');
const rows=[];
for(const c of panel){
 const publicPacket=packet(c),saju=getSaju(c.birth);
 const {id:fixtureId,sourceFixture,panel:panelName,...input}=c;
 const preview=analyzeCompoundExplanation({birthBasis:'verified-chart',...input,policy:COMPOUND_EXPLANATION_VERSION});
 assert.equal(preview.version,COMPOUND_EXPLANATION_VERSION);
 assert.deepEqual(preview.packet,publicPacket);
 assert.equal(preview.compound.status,publicPacket.status==='ordinary'?'diagnostic':'out-of-scope');
 assert.equal(preview.compound.candidates.length,publicPacket.units.length);
 assert.equal(preview.compound.effective,null);
 assert.equal(preview.compound.selectionAuthority,false);
 const birth={...saju.solar,hh:c.birth.hh??null,mm:c.birth.mm??null,calendar:'solar',timezone:c.birth.timezone??'Asia/Seoul'};
 const native=buildTraditionalJudgment({saju,birth,birthBasis:c.birthBasis??'verified-chart',policy:TRADITIONAL_JUDGMENT_VERSION});
 const p=native.pattern;
 const result={panel:c.panel,id:c.id,status:publicPacket.status,selectedCandidates:publicPacket.units.length,metrics:{},retention:[],compoundBytes:Buffer.byteLength(JSON.stringify(preview.compound))};
 // Do not expose ordinary diagnostics as special or restricted judgments.
 if(publicPacket.status!=='ordinary'){rows.push(result);continue;}
 result.compoundBreakdown=preview.compound.candidates.map(c=>({dependencies:Buffer.byteLength(JSON.stringify(c.dependencies)),pairDependencies:Buffer.byteLength(JSON.stringify(c.pairDependencies)),allocation:Buffer.byteLength(JSON.stringify(c.allocation)),dictionaries:Buffer.byteLength(JSON.stringify([c.routeDictionary,c.obligationDictionary]))}));
 const selected=new Set(publicPacket.units.map(u=>u.candidateId));
 const byCandidate=(xs,id)=>{const matches=(xs??[]).filter(x=>x.candidateId===id);assert.equal(matches.length,1);return matches[0];};
 const publicRefs=new Set(publicPacket.routes.map(r=>key(r.candidateId,r)));
 assert.equal(publicRefs.size,publicPacket.routes.length);
 const count=(name,items,refs=()=>[])=>{
  const m=result.metrics[name]??={rows:0,allRouteRefsPresent:0,noRouteRefs:0,unmappedRouteRefs:0};
  for(const item of items??[]){
   m.rows++;const rr=refs(item);
   if(!rr.length)m.noRouteRefs++;
   else if(rr.every(x=>publicRefs.has(key(item.candidateId,x))))m.allRouteRefsPresent++;
   else m.unmappedRouteRefs+=rr.filter(x=>!publicRefs.has(key(item.candidateId,x))).length;
  }
 };
 for(const id of selected){
  const q=byCandidate(p.reviews,id),a=byCandidate(p.assistantReview,id),b=byCandidate(p.compoundReview,id),m=byCandidate(p.efficacyReview.mechanismReview.candidates,id);
  result.retention.push(auditNativeRetention(q,a,b,m));
  const pc=byCandidate(preview.compound.candidates,id);
  assert.equal(pc.dependencies.length,a.candidates.filter(x=>x.observedRouteDependencyKeys.length).length);
  assert.equal(pc.pairDependencies.length,a.pairDependencies.length);
  for(const mode of ['observed','supportedOnly']){const nativeAllocation=m.joint.search?.[mode]?.allocationReview;if(nativeAllocation){assert.equal(pc.allocation[mode].feasibleCount,nativeAllocation.feasibleCount);assert.equal(pc.allocation[mode].frontier.length,nativeAllocation.reviewFrontierIds.length);const expected=nativeAllocation.samples.filter(p=>nativeAllocation.reviewFrontierIds.includes(p.id));const bind=r=>{const x=publicPacket.routes.find(x=>key(id,r)===key(x.candidateId,x));assert.ok(x);return {routeId:x.id,state:x.state};};const decode=p=>({support:pc.routeDictionary[p.support],rescues:p.rescues.map(i=>pc.routeDictionary[i]),obligations:Object.fromEntries(Object.entries(p.obligations).map(([k,indices])=>[k,indices.map(i=>pc.obligationDictionary[i])])),netEffectConfirmed:null});assert.deepEqual(pc.allocation[mode].frontier.map(decode),expected.map(p=>({support:bind(p.support),rescues:p.rescues.map(bind),obligations:p.obligations,netEffectConfirmed:null})));}}
  const raw=new Set(q.rules.flatMap(r=>r.witnesses.map(w=>key(id,{ruleId:r.id,witnessId:w.id}))));
  for(const r of publicPacket.routes.filter(r=>r.candidateId===id))assert.ok(raw.has(key(id,r)),'public route missing in native inventory');
  const scoped=xs=>(xs??[]).map(x=>({...x,candidateId:id}));
  count('assistantDependencies',scoped(a.candidates.filter(x=>x.observedRouteDependencyKeys.length)),x=>x.roles);
  count('assistantPairDependencies',scoped(a.pairDependencies));
  count('supportDamageContacts',scoped(b.supportDamage.filter(x=>x.interventionContacts.length)),x=>[x.support,x.damage]);
  count('rescueInterference',scoped(b.rescueInteractions),x=>[x.rescue,x.threat,x.support]);
  count('rescueCollateral',scoped(b.rescueCollateral),x=>[x.rescue,x.threat]);
  count('competingRegulation',scoped(b.competingRegulation),x=>[x.regulation,x.damage]);
  count('exceptionContacts',scoped(b.exceptionContacts),x=>[x.exception,x.damage]);
  count('sharedRescueParticipants',scoped(b.rescueAlternatives.filter(x=>x.sharedParticipantAlternatives.length)),x=>[x.rescue,...x.sharedParticipantAlternatives]);
  const d=m.rolePriority.dependencyReview;
  count('sharedActionsAcrossObjectives',scoped(d.sharedActions.filter(x=>x.interpretation==='shared-across-objectives')));
  count('sharedRoots',scoped(d.sharedRoots));count('sharedDonors',scoped(d.sharedDonors));
  const allocation=m.joint.search?.observed?.allocationReview;
  count('jointAllocationSamples',scoped(allocation?.samples),x=>[x.support,...x.rescues]);
  count('incompleteAllocationSearch',allocation&&!allocation.exhaustive?[{candidateId:id}]:[]);
 }
 rows.push(result);
}
assert.equal(rows.length,250);
const summarize=panel=>{
 const selected=rows.filter(x=>x.panel===panel),metrics={},statuses={};
 for(const x of selected){statuses[x.status]=(statuses[x.status]??0)+1;
  for(const [name,m] of Object.entries(x.metrics)){
   const v=metrics[name]??={charts:0,rows:0,allRouteRefsPresent:0,noRouteRefs:0,unmappedRouteRefs:0};
   v.charts+=Number(m.rows>0);for(const k of Object.keys(m))v[k]+=m[k];
  }
 }
 return {charts:selected.length,statuses,metrics};
};
const retention={};for(const row of rows)for(const x of row.retention)for(const [k,v] of Object.entries(x))retention[k]=(retention[k]??0)+v;
assert.ok(retention.singleChecks>0&&retention.pairChecks>0);
console.log('V29_RETENTION '+JSON.stringify(retention));
const sizes=rows.filter(r=>r.status==='ordinary').map(r=>r.compoundBytes).sort((a,b)=>a-b);
console.log('V29_PROJECTION '+JSON.stringify({packetParity:rows.length,ordinary:sizes.length,medianBytes:(sizes[Math.floor((sizes.length-1)/2)]+sizes[Math.floor(sizes.length/2)])/2,maxBytes:sizes.at(-1),p95Bytes:sizes[Math.ceil(sizes.length*.95)-1],largest:rows.filter(r=>r.status==='ordinary').sort((a,b)=>b.compoundBytes-a.compoundBytes).slice(0,3).map(r=>({id:r.id,bytes:r.compoundBytes,breakdown:r.compoundBreakdown}))}));
const summary={retention,calendar:summarize('calendar'),targeted:summarize('targeted'),limitations:['separate-compositions-not-runtime-overhead-measurement','selected-ordinary-candidates-only','reference-availability-not-semantic-redundancy','native-diagnostics-not-effective-judgment','overlapping-development-panels-not-population-sample']};
console.log('V29_AUDIT '+JSON.stringify(summary));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'});
