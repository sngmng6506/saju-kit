import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/index.js';
import {analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';
import {buildTemporalObjectivesBundle} from './temporal-objectives-v1.mjs';
import {analyzeTemporalWitnessChanges} from './temporal-witness-changes-v1.mjs';
const id=(...xs)=>JSON.stringify(xs);
const at=(y,m,d,hh=0,mm=0)=>({y,m,d,hh,mm,timeBasis:'UTC+09:00'});
// Existing structural fixtures, not new source labels. Find exact pillars
// using the calendar owner rather than assume a synthetic chart is realizable.
const fixtures=[
 {name:'secondary officer',pillars:'임진 을사 계사 신유',years:[1952,2012,2072],month:5,hour:17,rule:'wealth-secondary-officer-resource-rescue'},
 // V4's structural Eul-Hae hour is not calendar-realizable on a Bing day.
 // Keep the Eul projection and use its legal Eul-Mi hour instead.
 {name:'resource regulation',pillars:'무술 을묘 병오 을미',years:[1958,2018,2078],month:3,hour:13,rule:'resource-output-regulation'},
 {name:'winter exception',pillars:'무신 갑자 경오 정축',years:[1908,1968,2028,2088],month:12,hour:1,rule:'hurting-winter-metal-water-officer-exception'}
];
function findBirth(f){
 for(const y of f.years)for(let k=0;k<40;k++){
  const d=new Date(Date.UTC(y,f.month-1,1+k));
  const b={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:f.hour,mm:30};
  if(Object.values(getSaju(b).pillars).map(p=>p?.text).join(' ')===f.pillars)return b;
 }
 throw Error('no calendar realization: '+f.name);
}
const totals={fixtures:0,alternatives:0,multiAlternativeWitnesses:0,exceptions:0,auxiliaryActorRefs:0,contexts:0,mandatoryContexts:0,alternativeContexts:0,auxiliaryContexts:0,retained:0,entered:0,exited:0,contextEnteredRefs:0,contextExitedRefs:0,sharedContactRefs:0};
function checkPartition(d){
 assert.equal(new Set([...d.retained,...d.entered,...d.exited]).size,d.retained.length+d.entered.length+d.exited.length);
}
for(const f of fixtures)test(f.name+' actual witness scope and endpoint identities',()=>{
 const birth=findBirth(f),y=Math.min(2100,birth.y+20),from=at(y,6,15,23,59),to=at(y,6,16);
 const input={birth,birthBasis:'verified-chart',gender:'남'},before=JSON.stringify(input);
 const a=analyzeTemporalWitnesses({...input,target:from}),b=analyzeTemporalWitnesses({...input,target:to}),r=a.witnessReview;
 const {pattern:p}=buildTemporalObjectivesBundle({...input,target:from});
 assert.deepEqual(r.witnesses,b.witnessReview.witnesses);
 const target=r.witnesses.filter(w=>w.ruleId===f.rule);assert.ok(target.length>0,f.name);
 if(f.name==='winter exception'){
  assert.ok(target.every(x=>x.kind==='exception'));
  for(const w of target){
   const raw=p.reviews.find(q=>q.candidateId===w.candidateId).rules.find(q=>q.id===w.ruleId).witnesses.find(q=>q.id===w.witnessId);
   assert.deepEqual(w.exceptionContext,{source:raw.source,contextScreen:raw.contextScreen,conditions:raw.conditions,visibleHurtingActorIds:raw.visibleHurtingIds,wealthActorIds:raw.wealthIds,resourceActorIds:raw.resourceIds,climatePolicy:raw.climatePolicy,exceptionApplied:null});
   assert.ok(raw.wealthIds.length&&raw.resourceIds.length);
  }
 }else{
  assert.ok(target.some(w=>w.alternatives.length>0));
  if(f.name==='resource regulation')assert.ok(target.some(w=>w.alternatives.length>1),'multiple literal anchor alternatives');
  for(const w of target)if(w.kind==='rescue'){
   const d=r.witnesses.find(x=>x.id===w.threatId);assert.ok(d);assert.equal(d.candidateId,w.candidateId);assert.deepEqual(w.alternatives.map(x=>x.binding),d.alternatives.map(x=>x.binding));
  }
 }
 for(const w of r.witnesses){
  totals.alternatives+=w.alternatives.length;if(w.alternatives.length>1)totals.multiAlternativeWitnesses++;
  if(w.exceptionContext){totals.exceptions++;totals.auxiliaryActorRefs+=['visibleHurtingActorIds','wealthActorIds','resourceActorIds'].reduce((n,k)=>n+w.exceptionContext[k].length,0);}
 }
 const x=analyzeTemporalWitnessChanges({...input,from,to}),d=x.delta;
 assert.equal(JSON.stringify(input),before);assert.equal(x.decisionAuthority,false);assert.equal(x.actualOutcomeChange,null);assert.equal(x.actualForceChange,null);
 checkPartition(d.physical);
 assert.ok(d.physical.entered.length&&d.physical.exited.length&&d.physical.retained.length);
 const left=new Map(d.fromContacts.map(c=>[c.id,c])),right=new Map(d.toContacts.map(c=>[c.id,c]));
 assert.equal(left.size,d.fromContacts.length);assert.equal(right.size,d.toContacts.length);
 assert.deepEqual(new Set([...d.physical.retained,...d.physical.exited]),new Set(left.keys()));
 assert.deepEqual(new Set([...d.physical.retained,...d.physical.entered]),new Set(right.keys()));
 const expected=r.witnesses.flatMap(w=>[
  {id:id(w.id,'mandatory',null),witnessId:w.id,candidateId:w.candidateId,scope:'mandatory',actorIds:w.mandatoryActorIds},
  ...w.alternatives.map(a=>({id:id(w.id,'anchor-alternative',a.id),witnessId:w.id,candidateId:w.candidateId,scope:'anchor-alternative',actorIds:a.actorIds})),
  ...(w.exceptionContext?['visibleHurtingActorIds','wealthActorIds','resourceActorIds'].map(k=>({id:id(w.id,'exception-auxiliary',k),witnessId:w.id,candidateId:w.candidateId,scope:'exception-auxiliary',actorIds:w.exceptionContext[k]})):[])
 ]);
 assert.equal(d.contexts.length,expected.length);assert.equal(new Set(d.contexts.map(c=>c.id)).size,expected.length);
 const refs=new Map();
 for(const [i,c] of d.contexts.entries()){
  const e=expected[i];for(const k of ['id','witnessId','candidateId','scope','actorIds'])assert.deepEqual(c[k],e[k]);
  assert.equal(c.effectiveChange,null);checkPartition(c.contacts);
  for(const [ledger,keys] of [[left,[...c.contacts.retained,...c.contacts.exited]],[right,[...c.contacts.retained,...c.contacts.entered]]]){
   assert.deepEqual(new Set(keys),new Set([...ledger.values()].filter(z=>e.actorIds.includes(z.actorId)).map(z=>z.id)));
   for(const key of keys){assert.equal(ledger.get(key).effective,null);refs.set(key,(refs.get(key)??0)+1);}
  }
  totals.contextEnteredRefs+=c.contacts.entered.length;totals.contextExitedRefs+=c.contacts.exited.length;
  totals[c.scope==='mandatory'?'mandatoryContexts':c.scope==='anchor-alternative'?'alternativeContexts':'auxiliaryContexts']++;
 }
 totals.fixtures++;totals.contexts+=d.contexts.length;totals.retained+=d.physical.retained.length;totals.entered+=d.physical.entered.length;totals.exited+=d.physical.exited.length;
 totals.sharedContactRefs+=[...refs.values()].filter(n=>n>2).length;
});
test('same endpoint, partial, provisional and reversed interval',()=>{
 const birth=findBirth(fixtures[0]),to=at(Math.min(2100,birth.y+20),6,16),args={birth,birthBasis:'verified-chart',from:to,to};
 const r=analyzeTemporalWitnessChanges(args);assert.deepEqual(r.delta.physical.entered,[]);assert.deepEqual(r.delta.physical.exited,[]);assert.ok(r.delta.contexts.every(c=>!c.contacts.entered.length&&!c.contacts.exited.length));
 const p=analyzeTemporalWitnessChanges({...args,birth:{y:birth.y,m:birth.m,d:birth.d},gender:'남'});assert.equal(p.status,'partial');assert.equal(p.decadeScope.from,'unavailable');assert.equal(p.actualOutcomeChange,null);
 const q=analyzeTemporalWitnessChanges({...args,birthBasis:'provisional-chart'});assert.equal(q.delta,null);
 assert.throws(()=>analyzeTemporalWitnessChanges({...args,to:{...to,d:15}}),/reversed temporal interval/);
});
test.after(()=>console.log('D6_WITNESS_CHANGE_TOTALS '+JSON.stringify(totals)));
