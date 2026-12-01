import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {loadTextualHoldout} from './classical-holdout-replay.mjs';
import {loadHoldoutV2,exposedInventory} from './classical-holdout-v2-replay.mjs';
import {predictOperationalTransformationV3,POLICY_VERSION_V3} from './operational-policy-v3.mjs';

export const FROZEN_V3='a2404dba157f025a22a8c78a246d2d06a6324975';
const slots=['year','month','day','hour'],stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const pairs={甲己:'earth',乙庚:'metal',丙辛:'water',丁壬:'wood',戊癸:'fire'};
const target=(a,b)=>pairs[a+b]??pairs[b+a]??null;
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
const text=x=>typeof x==='string'&&x.trim().length>0;
const chart=p=>Array.isArray(p)&&p.length===4&&p.every(x=>typeof x==='string'&&x.length===2&&stems.includes(x[0])&&branches.includes(x[1])&&stems.indexOf(x[0])%2===branches.indexOf(x[1])%2);
const distance=(a,b)=>a.filter((x,i)=>x!==b[i]).length;
export const exposedV3=()=>[...exposedInventory(),...loadHoldoutV2().cases,...[
 ['甲辰','丁卯','壬辰','乙卯'],['甲辰','丁卯','壬辰','乙亥'],['癸丑','戊午','丙午','乙未'],['壬子','甲寅','丁卯','庚辰']
].map((pillars,i)=>({id:'v3-known-synthetic-'+i,pillars}))];

// The collected label describes an exact canonical edge or connected
// competition component; a group is not required to share ONE stem.
function components(pillars){
 const edges=[];
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
  const t=target(pillars[i][0],pillars[j][0]);
  if(t)edges.push({id:slots[i]+':'+slots[j],target:t,positions:[i,j]});
 }
 const result=[],left=new Set(edges);
 while(left.size){
  const first=left.values().next().value;left.delete(first);
  const group=[first];
  for(let i=0;i<group.length;i++)for(const e of [...left])if(group[i].positions.some(p=>e.positions.includes(p))){group.push(e);left.delete(e);}
  result.push(group);
 }
 return result;
}
export function validateV3Corpus(dataset,{exposed=exposedV3()}={}){
 if(dataset?.version!=='transformation-textual-holdout-v3'||dataset.frozenPolicyCommit!==FROZEN_V3||!Array.isArray(dataset.cases)||!dataset.cases.length||!Array.isArray(exposed)||exposed.some(x=>!text(x.id)||!chart(x.pillars)))throw Error('corpus scope');
 const ids=new Set(),charts=new Set(),eligible=[],excluded=[];
 for(const c of dataset.cases){
  const source=dataset.sources?.[c.sourceId];
  if(!text(c.id)||ids.has(c.id)||!source||!text(source.lineage)||!text(source.chapter)||!Array.isArray(source.witnesses)||new Set(source.witnesses).size<2||!source.witnesses.every(x=>typeof x==='string'&&x.startsWith('https://')))throw Error('source identity');
  if(!chart(c.pillars)||charts.has(c.pillars.join(' '))||!text(c.anchor)||!text(c.note)||!['agreed','disputed'].includes(c.transcriptionStatus))throw Error('chart or transcription');
  if(!['explicit','contextual','ambiguous'].includes(c.certainty)||!['candidate','pair-group'].includes(c.scope)||![null,'transformed','not-transformed'].includes(c.formation)||![null,'genuine','jiahua'].includes(c.quality)||!Array.isArray(c.candidateIds)||new Set(c.candidateIds).size!==c.candidateIds.length||(c.scope==='candidate'?c.candidateIds.length!==1:c.candidateIds.length<2))throw Error('label scope');
  const groups=components(c.pillars),matching=groups.find(g=>c.candidateIds.every(id=>g.some(e=>e.id===id&&e.target===c.target)));
  if(!matching||(c.scope==='pair-group'&&!same(matching.map(e=>e.id),c.candidateIds)))throw Error('canonical component');
  const near=exposed.filter(x=>distance(c.pillars,x.pillars)<=1).map(x=>x.id);
  const reason=c.transcriptionStatus==='disputed'?'transcription-disputed':near.length?'near-exposed':c.certainty!=='explicit'||c.formation===null&&(c.quality===null||c.scope==='pair-group')?'unclear-or-unsupported-label':null;
  if(c.exclusion!==reason)throw Error('exclusion mismatch '+c.id);
  ids.add(c.id);charts.add(c.pillars.join(' '));
  if(reason)excluded.push({id:c.id,reason,nearExposedIds:near});
  else eligible.push(c);
 }
 return {eligible,excluded};
}
function summarize(rows){
 const metric=(scope,axis)=>{
  const e=rows.filter(r=>r.eligible&&r.scope===scope&&r.reference[axis]!==null&&(scope==='candidate'||axis==='formation')),p=e.filter(r=>r.prediction?.[axis]!=null),agreed=p.filter(r=>r.prediction[axis]===r.reference[axis]).length;
  return {eligible:e.length,predicted:p.length,agreed,disagreed:p.length-agreed,abstained:e.length-p.length,coverage:e.length?p.length/e.length:null};
 };
 return Object.fromEntries(['candidate','pair-group'].map(s=>[s,{formation:metric(s,'formation'),quality:metric(s,'quality')}]));
}
function project(c,r){
 if(r.version!==POLICY_VERSION_V3||r.status!=='diagnostic'||r.decisionAuthority!==false||r.actualTransformation!==null||r.actualQuality!==null)throw Error('prediction scope');
 const l=c.sourceReading??c;
 const p=l.scope==='candidate'&&c.candidateIds.length===1?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
 const g=l.scope==='pair-group'?r.candidateGroups.find(x=>same(x.candidateIds,c.candidateIds)):null;
 const eligible=l.certainty==='explicit'&&!c.exclusion&&!!(p||g);
 if(eligible&&(p??g).target!==c.target)throw Error('target binding');
 return {id:c.id,scope:l.scope,eligible,reference:{formation:eligible?l.formation:null,quality:eligible?l.quality:null},prediction:eligible?(p?p.prediction:{formation:g.formation,quality:g.quality}):null,previous:p?.previousPrediction??null,formationConflict:p?.resolution.formationConflict??null,qualityConflict:p?.resolution.qualityConflict??null};
}
export function replayExposedV3(){
 const rows=[loadClassicalDevelopment(),loadTextualHoldout(),loadHoldoutV2()].flatMap(d=>d.cases.map(c=>project(c,predictOperationalTransformationV3({saju:chartFromReference(c.pillars)}))));
 return {rows,metrics:summarize(rows)};
}
export function replayFreshV3(dataset){
 const {eligible,excluded}=validateV3Corpus(dataset);
 const rows=eligible.map(c=>{
  const r=predictOperationalTransformationV3({saju:chartFromReference(c.pillars)}),p=project(c,r);
  if(!p.eligible)throw Error('missing eligible projection '+c.id);
  const lineage=dataset.sources[c.sourceId].lineage;
  const candidate=c.scope==='candidate'?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):null;
  const group=c.scope==='pair-group'?r.candidateGroups.find(x=>same(x.candidateIds,c.candidateIds)):null;
  return {...p,sourceId:c.sourceId,lineage,activeClaims:candidate?.claims.filter(x=>x.scope==='categorical'&&x.value!==null).map(x=>({sourceId:x.sourceId,axis:x.axis,value:x.value}))??[],allocationConflict:(candidate??group).allocationConflict??false};
 });
 const metricWithAgreement=m=>({...m,agreementGivenPrediction:m.predicted?m.agreed/m.predicted:null});
 const summarizeFull=rs=>Object.fromEntries(Object.entries(summarize(rs)).map(([s,axes])=>[s,Object.fromEntries(Object.entries(axes).map(([a,m])=>[a,metricWithAgreement(m)]))]));
 const lineages=[...new Set(rows.map(r=>r.lineage))];
 return {version:POLICY_VERSION_V3,frozenPolicyCommit:FROZEN_V3,totalCollected:dataset.cases.length,excluded,rows,metrics:summarizeFull(rows),byLineage:Object.fromEntries(lineages.map(s=>[s,summarizeFull(rows.filter(r=>r.lineage===s))])),empiricalAccuracy:null};
}
