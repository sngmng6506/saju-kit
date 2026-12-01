import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {predictOperationalTransformationV5 as v5,appendXuCandidateClaims} from './operational-policy-v5.mjs';
import {reconcileIntegratedPredictions} from './operational-policy-v3.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2} from './classical-holdout-v2-replay.mjs';
const run=(pillars,partial=false)=>{const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;const before=structuredClone(saju),r=v5({saju});assert.deepEqual(saju,before);assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));assert.equal(r.decisionAuthority,false);assert.equal(r.actualTransformation,null);return r;};
const pick=(p,id)=>run(p).reviews.find(x=>x.candidateId===id);
const claim=(axis,value,matched=true)=>({id:'synthetic-'+axis,sourceId:'synthetic',sourceUrl:'https://example.invalid/source',axis,value,matched,scope:'categorical',conditions:[{predicate:'test',state:matched}]});
test('new genuine claim cannot produce formation independently',()=>{
 const a=appendXuCandidateClaims([], [claim('quality','genuine')]),r=reconcileIntegratedPredictions(a,{completeHour:true});assert.equal(r.formation,null);assert.equal(r.quality,null);assert.equal(r.crossAxisTension,true);
});
test('failed motif is not opposition and duplicate claim ids are rejected',()=>{
 const a=appendXuCandidateClaims([], [claim('formation','not-transformed',false)]);assert.equal(a[0].value,null);
 assert.throws(()=>appendXuCandidateClaims(a,[claim('formation','transformed')]),/inventory/);
 assert.throws(()=>appendXuCandidateClaims([],[{...claim('formation','transformed'),conditions:[{state:false}]}]),/evidence/);
});
test('conflicting categorical values abstain independent of repeated positive source count',()=>{
 const a=appendXuCandidateClaims([{id:'old',sourceId:'old',axis:'formation',scope:'categorical',value:'transformed'}],[claim('formation','not-transformed')]);const r=reconcileIntegratedPredictions(a,{completeHour:true});assert.equal(r.formation,null);assert.equal(r.formationConflict,true);
});
test('L01 combines independent formation and genuine quality',()=>{const r=pick(['戊寅','乙卯','丁未','壬寅'],'day:hour');assert.deepEqual(r.prediction,{formation:'transformed',quality:'genuine'});assert.equal(r.previousPrediction.quality,null);});
test('L02 and L08 add formation, not quality',()=>{for(const [p,id] of [[['癸亥','壬戌','辛酉','丙申'],'day:hour'],[['己酉','戊辰','癸酉','丙辰'],'month:day']])assert.deepEqual(pick(p,id).prediction,{formation:'transformed',quality:null});});
test('M02 keeps existing formation and independent jiahua claim',()=>{const r=pick(['戊子','庚申','乙丑','壬午'],'month:day');assert.deepEqual(r.prediction,{formation:'transformed',quality:'jiahua'});assert.equal(r.previousPrediction.formation,'transformed');});
test('M01 remains unresolved rather than fitting a negative from useful-god labels',()=>assert.equal(pick(['庚午','戊寅','己酉','甲子'],'day:hour').prediction.formation,null));
test('L07 group positive cannot select edge or binding allocation',()=>{const r=run(['壬寅','丁未','丙申','丁酉']),g=r.candidateGroups[0];assert.equal(g.formation,'transformed');assert.equal(g.selectedAllocation,null);assert.ok(g.feasibleTransformedPairSubsets.every(a=>a.length>0));assert.equal(g.feasibleAllocations,undefined);assert.ok(r.reviews.every(x=>x.prediction.formation===null));});
test('prior K14 source conflict and H08 loss remain visible',()=>{for(const [p,id] of [[['辛亥','庚子','丙寅','壬辰'],'year:day'],[['甲子','丁卯','壬申','乙巳'],'month:day']]){const r=pick(p,id);assert.equal(r.prediction.formation,null);assert.equal(r.resolution.formationConflict,true);}});
test('partial hour cannot emit categorical predictions',()=>{const r=run(['戊子','庚申','乙丑','壬午'],true);assert.ok(r.reviews.every(x=>x.prediction.formation===null&&x.prediction.quality===null));assert.ok(r.candidateGroups.every(g=>g.formation===null));});
test('all 64 exposed charts replay with scope/axis specific v4 comparison',()=>{
 const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
 const v4=[...load('./frozen-v4-exposed-snapshot.json').rows,...load('./frozen-v4-fresh-snapshot.json').rows.map(r=>({...r,corpus:'retired-v4'})),...load('./frozen-v4-supplement-snapshot.json').rows.map(r=>({...r,corpus:'retired-v4-supplement'}))];
 const prior=new Map(v4.map(r=>[r.corpus+':'+r.id,r]));
 const rows=[];
 for(const [corpus,d] of [['development',loadClassicalDevelopment()],['retired-v1',loadTextualHoldout()],['retired-v2',loadHoldoutV2()],['retired-v3',load('./classical-holdout-v3.json')],['retired-v4',load('./classical-holdout-v4.json')],['retired-v4-supplement',load('./classical-holdout-v4-supplement.json')]])for(const c of d.cases){
  const r=run(c.pillars),l=c.sourceReading??c;
  const p=l.scope==='candidate'&&c.candidateIds.length===1?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  const g=l.scope==='pair-group'?r.candidateGroups.find(x=>x.candidateIds.length===c.candidateIds.length&&x.candidateIds.every(id=>c.candidateIds.includes(id))):null;
  const eligible=l.certainty==='explicit'&&!c.exclusion&&!!(p||g);
  if(eligible)assert.equal((p??g).target,c.target);
  assert.ok(r.reviews.every(x=>x.actualTransformation===null&&x.actualQuality===null&&x.actualPattern===null));
  assert.ok(r.candidateGroups.every(x=>x.selectedAllocation===null));
  const old=prior.get(corpus+':'+c.id);
  if(eligible){assert.ok(old,c.id);assert.ok(old.eligible!==false,c.id);}
  const reference={formation:eligible?l.formation:null,quality:eligible&&l.scope==='candidate'?l.quality:null};
  if(eligible)assert.deepEqual(reference,old.reference,c.id);
  rows.push({corpus,id:c.id,scope:l.scope,eligible,reference,prediction:eligible?(p?p.prediction:{formation:g.formation,quality:null}):null,previous:eligible?old.prediction:null,formationConflict:p?.resolution.formationConflict??g?.formationConflict??null,qualityConflict:p?.resolution.qualityConflict??null,groupScopeConflict:p?.groupScopeConflict??false,allocationConflict:(p??g)?.allocationConflict??false});
 }
 const metric=(rs,scope,axis,key)=>{const e=rs.filter(x=>x.eligible&&x.scope===scope&&x.reference[axis]!==null),p=e.filter(x=>x[key]?.[axis]!=null),a=p.filter(x=>x.reference[axis]===x[key][axis]).length;return {eligible:e.length,predicted:p.length,agreed:a,disagreed:p.length-a,abstained:e.length-p.length,coverage:e.length?p.length/e.length:null,agreementGivenPrediction:p.length?a/p.length:null};};
 const summarize=(rs,key)=>Object.fromEntries(['candidate','pair-group'].map(s=>[s,{formation:metric(rs,s,'formation',key),quality:metric(rs,s,'quality',key)}]));
 const replay={rows,metrics:summarize(rows,'prediction'),previousMetrics:summarize(rows,'previous'),byCorpus:Object.fromEntries([...new Set(rows.map(x=>x.corpus))].map(c=>[c,{current:summarize(rows.filter(x=>x.corpus===c),'prediction'),previous:summarize(rows.filter(x=>x.corpus===c),'previous')}]))};
 const {source,...expected}=load('./frozen-v5-exposed-snapshot.json');assert.deepEqual(replay,expected);
 console.log('OPERATIONAL_V5_EXPOSED '+JSON.stringify(replay));
 assert.equal(rows.length,64);
});
