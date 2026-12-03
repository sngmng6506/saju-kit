import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../src/features/useful-element/synthesis.js';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const histogram=xs=>Object.fromEntries([...new Set(xs)].sort().map(k=>[k,xs.filter(x=>x===k).length]));
const elements=['wood','fire','earth','metal','water'];
const sorted=xs=>[...xs].sort();
const exact=(actual,expected)=>assert.deepEqual(sorted(actual),sorted(expected));
function check(saju,birthBasis){
 const input={saju,birthBasis,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION},before=JSON.stringify(input);
 const {result:r,pattern:p}=buildSynthesisBundle(input);
 assert.equal(JSON.stringify(input),before);
 assert.equal(r.ordinaryChartAssumption,true);
 for(const k of ['usefulElement','favorableElements','unfavorableElements','ranking','score'])assert.equal(r[k],null,k);
 assert.equal(r.selectionAuthority,false);assert.equal(r.confirmed,false);
 const s=r.selectionReview,v=s.conditionalInterpretation;
 for(const x of [s,v]){assert.equal(x.selectionAuthority,false);assert.equal(x.selectedMethod,null);assert.equal(x.favorableElements,null);assert.equal(x.unfavorableElements,null);}
 assert.equal(s.selectedElement,null);assert.equal(s.release.authorized,false);assert.equal(v.usefulElement,null);assert.equal(v.methodOrder,null);
 if(birthBasis==='provisional-chart'){
  assert.equal(r.status,'unavailable');assert.equal(v.status,'unavailable');assert.equal(v.methods,null);assert.deepEqual(v.scenarios,[]);
  return {status:r.status};
 }
 const complete=saju.pillars.hour!==null;
 assert.equal(r.status,complete?'diagnostic':'partial');
 assert.equal(v.status,complete?'conditional':'partial');assert.equal(s.status,'abstained');
 assert.ok(r.reasons.includes('special-pattern-not-assessed'));
 assert.equal(r.pattern.selectedPattern,null);
 assert.equal(r.balance.patternDirection,p.regulationStrength?.direction??null);
 assert.equal(r.balance.direction,r.balance.patternDirection,'fixed equivalent strength policies');
 assert.equal(v.strengthComparison.confirmedDirection,null);
 assert.equal(r.balance.directionComparison,r.balance.direction?'same-direction-hypothesis':'unresolved');
 if(!complete){
  assert.equal(r.balance.direction,null);assert.deepEqual(r.balance.branches,[]);
  assert.ok(s.blockers.includes('missing-hour'));
 }else exact(r.balance.branches.map(b=>b.assumedDirection),r.balance.direction?[r.balance.direction]:['strong','weak']);
 for(const b of r.balance.branches)exact(b.candidates.map(c=>c.category),b.assumedDirection==='strong'?['output','wealth','officer']:['peer','resource']);
 assert.ok(r.climate.groups.every(g=>g.effectiveSupply===null));assert.equal(r.climate.adequacyConfirmed,null);
 assert.ok(r.climate.alternatives.every(a=>a.conditionResolved===false));
 assert.ok(r.climateTiming.alternatives.every(a=>a.conditionResolved===false));
 assert.equal(r.priorityReview.precedenceConfirmed,null);
 assert.ok(r.priorityReview.clauses.every(c=>c.priorityConfirmed===null&&c.applicableConfirmed===null));
 assert.ok(r.priorityReview.reviewDependencies.every(d=>d.resolved===null));
 const active=r.candidates.filter(c=>c.status!=='out-of-scope'),directions=r.balance.branches.length?r.balance.branches.map(b=>b.assumedDirection):[null];
 exact(v.scenarios.map(q=>JSON.stringify([q.candidateId,q.assumedDirection])),active.flatMap(c=>directions.map(d=>JSON.stringify([c.candidateId,d]))));
 const byId=new Map(active.map(c=>[c.candidateId,c]));
 let shared=0,outsideWithOther=0,unknownWithOther=0,exactClimate=0,elementOnlyClimateParticipants=0,allFive=0,contacts=0,remedyWithoutActor=0;
 for(const c of active){
  assert.ok(c.participants.every(a=>a.assistantConfirmed===null));
  assert.ok(c.routeContacts.every(a=>a.effectConfirmed===null));
  elementOnlyClimateParticipants+=c.participants.filter(a=>a.climate.baselineGroupIds.length&&a.climate.exactRequirementStem===null).length;
 }
 for(const q of v.scenarios){
  const branch=r.balance.branches.find(b=>b.assumedDirection===q.assumedDirection),c=byId.get(q.candidateId);
  assert.equal(q.selectedElement,null);assert.equal(q.precedenceConfirmed,null);assert.equal(q.family,c.family);
  exact(q.elements.map(e=>e.element),elements);
  for(const e of q.elements){
   assert.equal(e.usefulnessConfirmed,null);
   const expected=branch?branch.candidates.some(x=>x.element===e.element)?'candidate':'outside-candidates':'unknown';
   assert.equal(e.balanceMembership,expected);
   const methods=new Set(e.contexts.map(c=>c.method));
   assert.equal(e.crossMethodContext,methods.size>1?'shared-element-not-agreement':'no-shared-element-established');
   if(methods.size>1)shared++;
   if(methods.size===5)allFive++;
   if([...methods].some(m=>m!=='balance')){
    if(expected==='outside-candidates')outsideWithOther++;
    if(expected==='unknown')unknownWithOther++;
   }
   exactClimate+=e.contexts.filter(c=>c.role==='exact-stem-participant').reduce((n,c)=>n+c.refs.length,0);
  }
  assert.ok(q.possibleSupplyContacts.every(c=>c.interferenceConfirmed===null));contacts+=q.possibleSupplyContacts.length;
 }
 const supp=r.supplementaryMethods;
 assert.equal(supp.selectionAuthority,false);assert.equal(supp.usefulElement,null);
 for(const m of supp.remedy.motifs){assert.equal(m.diseaseConfirmed,null);assert.equal(m.remedyConfirmed,null);if(!m.remedies.length)remedyWithoutActor++;}
 for(const pair of supp.mediation.pairs){assert.equal(pair.effective,null);assert.ok(pair.routes.every(x=>x.effective===null));}
 assert.ok(r.elements.every(e=>e.favorable===null&&e.unfavorable===null));
 const f=reviewFormationScope({saju,birthBasis});assert.equal(f.selectedFamily,null);assert.equal(f.decisionAuthority,false);assert.equal(f.ordinaryOverride,false);
 return {status:r.status,direction:r.balance.direction,directionComparison:r.balance.directionComparison,branches:r.balance.branches.length,active:active.length,scenarios:v.scenarios.length,shared,outsideWithOther,unknownWithOther,exactClimate,elementOnlyClimateParticipants,allFive,contacts,remedyWithoutActor,priorityClauses:r.priorityReview.clauses.length,climateGroups:r.climate.groups.length,climateAlternatives:r.climate.alternatives.length,formationApplicability:'unresolved',
  explicitFormationObligation:v.scenarios.some(q=>q.reviewObligations.includes('validate-ordinary-applicability'))};
}
function summarize(rows){
 const sum=k=>rows.reduce((n,r)=>n+(r[k]??0),0);
 return {n:rows.length,states:histogram(rows.map(r=>r.status)),directions:histogram(rows.map(r=>r.direction??'unresolved')),comparison:histogram(rows.map(r=>r.directionComparison)),branchCounts:histogram(rows.map(r=>r.branches)),noActivePattern:rows.filter(r=>r.active===0).length,
  withContacts:rows.filter(r=>r.contacts>0).length,withPriorityClauses:rows.filter(r=>r.priorityClauses>0).length,explicitFormationObligation:rows.filter(r=>r.explicitFormationObligation).length,
  ...Object.fromEntries(['active','scenarios','shared','outsideWithOther','unknownWithOther','exactClimate','elementOnlyClimateParticipants','allFive','contacts','remedyWithoutActor','priorityClauses','climateGroups','climateAlternatives'].map(k=>[k,sum(k)]))};
}
export function auditUsefulElementScope(){
 const corpus=new Map(),add=(c,group)=>{
  const key=c.pillars.join(' ');if(!corpus.has(key))corpus.set(key,{pillars:c.pillars,groups:[],ids:[]});
  const row=corpus.get(key);if(!row.groups.includes(group))row.groups.push(group);row.ids.push(c.id);
 };
 for(const c of read('../../docs/strength-separated-decision-results.json').rows)add(c,'D4-baseline');
 for(const path of ['./following-intake-v1.json','./cross-author-following-intake-v1.json'])for(const c of read(path).cases)add(c,'D3-special-context');
 for(const c of read('./ordinary-strength-contrast-intake-v1.json').cases)add(c,'D4-new-intake');
 const rows=[];
 for(const c of corpus.values()){
  for(const partial of c.groups.includes('D3-special-context')?[false,true]:[false]){
   const saju=chartFromReference(c.pillars);if(partial)saju.pillars.hour=null;
   rows.push({ids:c.ids,groups:c.groups,partial,...check(saju,'verified-chart')});
  }
 }
 const provisional=check(chartFromReference([...corpus.values()][0].pillars),'provisional-chart');
 return {version:'useful-element-scope-audit-v1',decisionAuthority:false,scope:'composition integrity on exposed research inputs, no gold',complete:summarize(rows.filter(r=>!r.partial)),partial:summarize(rows.filter(r=>r.partial)),specialComplete:summarize(rows.filter(r=>!r.partial&&r.groups.includes('D3-special-context'))),provisional,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(auditUsefulElementScope(),null,2));
