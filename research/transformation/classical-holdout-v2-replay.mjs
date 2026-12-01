import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {predictOperationalTransformationV2,POLICY_VERSION_V2} from './operational-policy-v2.mjs';
const slots=['year','month','day','hour'];
const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const pairs={甲己:'earth',乙庚:'metal',丙辛:'water',丁壬:'wood',戊癸:'fire'};
const target=(a,b)=>pairs[a+b]??pairs[b+a]??null;
const sameIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
const distance=(a,b)=>a.filter((p,i)=>p!==b[i]).length;
const frozen='56f397c7f9441a93b7eb3811d7842afb22d371ae';
export function loadHoldoutV2(){return JSON.parse(readFileSync(new URL('./classical-holdout-v2.json',import.meta.url),'utf8'));}
export function exposedInventory(){
 return [...loadClassicalDevelopment().cases,...loadTextualHoldout().cases,
 {id:'v2-metal-group',pillars:['丁巳','癸丑','乙酉','庚辰']},
 ...[
 ['甲子','丁卯','壬寅','乙巳'],['甲戌','甲子','癸巳','戊午'],['乙未','庚辰','戊辰','壬辰'],['丁巳','癸丑','乙卯','庚辰'],
 ['丙午','癸巳','庚午','戊辰'],['丙午','戊午','庚辰','癸巳'],['癸巳','戊午','庚辰','丙午'],['癸巳','戊子','丙午','壬辰'],['癸巳','戊午','丙午','癸亥'],['癸卯','戊午','丙午','壬辰']
 ].map((pillars,i)=>({id:'operational-synthetic-'+i,pillars}))];
}
export function validateHoldoutV2(dataset=loadHoldoutV2(),exposed=exposedInventory()){
 if(dataset?.version!=='transformation-textual-holdout-v2'||dataset.frozenPolicyCommit!==frozen||!Array.isArray(dataset.cases)||!dataset.cases.length)throw Error('scope');
 const eligible=[],excluded=[],ids=new Set(),charts=new Set();
 for(const c of dataset.cases){
  const source=dataset.sources?.[c.sourceId];
  if(typeof c.id!=='string'||!c.id||ids.has(c.id)||!source||!Array.isArray(source.witnesses)||new Set(source.witnesses).size<2||!source.witnesses.every(x=>typeof x==='string'&&x.startsWith('https://')))throw Error('source identity');
  if(!Array.isArray(c.pillars)||c.pillars.length!==4||c.pillars.some(p=>typeof p!=='string'||p.length!==2||!stems.includes(p[0])||!branches.includes(p[1])||stems.indexOf(p[0])%2!==branches.indexOf(p[1])%2)||charts.has(c.pillars.join(' ')))throw Error('chart identity');
  if(!['candidate','pair-group'].includes(c.scope)||!['explicit','contextual','ambiguous'].includes(c.certainty)||![null,'transformed','not-transformed'].includes(c.formation)||![null,'genuine','jiahua'].includes(c.quality)||typeof c.anchor!=='string'||!c.anchor||!Array.isArray(c.candidateIds)||new Set(c.candidateIds).size!==c.candidateIds.length||(c.scope==='candidate'?c.candidateIds.length!==1:c.candidateIds.length<2))throw Error('label scope');
  const canonical=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(target(c.pillars[i][0],c.pillars[j][0])===c.target)canonical.push(slots[i]+':'+slots[j]);
  if(!c.candidateIds.every(id=>canonical.includes(id)))throw Error('canonical target');
  if(c.scope==='pair-group'&&(!sameIds(c.candidateIds,canonical)||!slots.some(s=>c.candidateIds.every(id=>id.split(':').includes(s)))))throw Error('group identity');
  const near=exposed.filter(x=>distance(c.pillars,x.pillars)<=1).map(x=>x.id);
  const reason=near.length?'near-exposed':c.certainty!=='explicit'||c.formation===null&&c.quality===null?'unclear-label':null;
  if(c.exclusion!==reason)throw Error('exclusion mismatch '+c.id+' '+near.join(','));
  ids.add(c.id);charts.add(c.pillars.join(' '));
  if(reason)excluded.push({id:c.id,reason,nearExposedIds:near});else eligible.push(c);
 }
 return {eligible,excluded};
}
export function replayHoldoutV2(dataset=loadHoldoutV2()){
 const {eligible,excluded}=validateHoldoutV2(dataset);
 const rows=eligible.map(c=>{
  const p=predictOperationalTransformationV2({saju:chartFromReference(c.pillars)});
  if(p.version!==POLICY_VERSION_V2||p.status!=='diagnostic'||p.decisionAuthority!==false||p.actualTransformation!==null)throw Error('prediction scope');
  const members=c.candidateIds.map(id=>p.reviews.find(r=>r.candidateId===id));
  if(members.some(r=>!r||r.target!==c.target))throw Error('candidate binding');
  const g=c.scope==='pair-group'?p.candidateGroups.find(r=>sameIds(r.candidateIds,c.candidateIds)):null;
  if(c.scope==='pair-group'&&!g)throw Error('missing group');
  const prediction=c.scope==='candidate'?members[0].prediction:{formation:g.formation,quality:g.quality};
  return {id:c.id,sourceId:c.sourceId,scope:c.scope,reference:{formation:c.formation,quality:c.quality},prediction,activeSources:c.scope==='candidate'?members[0].readings.filter(r=>r.formation!==null).map(r=>r.sourceId):[],formationConflict:c.scope==='candidate'?members[0].formationConflict:null,groupAllocation:c.scope==='pair-group'?g.selectedCandidateId:null};
 });
 const metric=(scope,axis)=>{
  const es=rows.filter(r=>r.scope===scope&&r.reference[axis]!==null),ps=es.filter(r=>r.prediction[axis]!==null),agreed=ps.filter(r=>r.prediction[axis]===r.reference[axis]).length;
  return {eligible:es.length,predicted:ps.length,agreed,disagreed:ps.length-agreed,abstained:es.length-ps.length,coverage:es.length?ps.length/es.length:null,agreementGivenPrediction:ps.length?agreed/ps.length:null};
 };
 return {version:POLICY_VERSION_V2,frozenPolicyCommit:frozen,totalCollected:dataset.cases.length,excluded,rows,metrics:Object.fromEntries(['candidate','pair-group'].map(s=>[s,{formation:metric(s,'formation'),quality:metric(s,'quality')}])) ,empiricalAccuracy:null};
}
