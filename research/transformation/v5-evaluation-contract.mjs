import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {FROZEN_V3,validateV3Corpus} from './v3-evaluation-contract.mjs';
import {extractLiteralCharts,frozenExposureV4} from './v4-evaluation-contract.mjs';
import {predictOperationalTransformationV5,POLICY_VERSION_V5} from './operational-policy-v5.mjs';
export const FROZEN_V5='348a0b4730ddec50bd0e7f647af2619afd2f8527';
const data=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
const key=p=>p.join(' ');
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
export function frozenExposureV5(){
 const a=data('./frozen-v5-exposure.json');
 if(a.policyCommit!==FROZEN_V5||a.records!==a.rows.length||a.uniqueCharts!==new Set(a.rows.map(r=>key(r.pillars))).size)throw Error('v5 exposure integrity');
 return a.rows;
}
export function reproduceExposureV5(){
 const a=data('./frozen-v5-exposure.json'),old=frozenExposureV4();
 if(a.baseRecords!==old.length||new Set(a.files).size!==a.files.length||a.files.some(f=>!/^[-a-z0-9]+\.test\.mjs$/.test(f)))throw Error('exposure manifest');
 const corpus=[...data('./classical-holdout-v4.json').cases,...data('./classical-holdout-v4-supplement.json').cases];
 if(corpus.length!==a.newCorpusRecords)throw Error('exposure corpus');
 return [...old,...corpus].map(r=>({id:r.id,pillars:r.pillars})).concat(a.files.flatMap(f=>extractLiteralCharts(readFileSync(new URL('./'+f,import.meta.url),'utf8')).sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0).map((pillars,i)=>({id:'v5-fixture:'+f+':'+i,pillars}))));
}
export function validateV5Corpus(dataset,{exposed=frozenExposureV5()}={}){
 if(dataset?.version!=='transformation-textual-holdout-v5'||dataset.frozenPolicyCommit!==FROZEN_V5)throw Error('v5 policy scope');
 const result=validateV3Corpus({...dataset,version:'transformation-textual-holdout-v3',frozenPolicyCommit:FROZEN_V3},{exposed});
 for(let i=0;i<result.eligible.length;i++)for(let j=i+1;j<result.eligible.length;j++)
  if(result.eligible[i].pillars.filter((p,k)=>p!==result.eligible[j].pillars[k]).length<=1)throw Error('near duplicate eligible charts');
 return result;
}
export function summarizeV5(rows){
 const metric=(scope,axis,value)=>{
  const e=rows.filter(x=>x.scope===scope&&x.reference[axis]!==null&&(value===undefined||x.reference[axis]===value)),p=e.filter(x=>x.prediction[axis]!==null),a=p.filter(x=>x.reference[axis]===x.prediction[axis]).length;
  return {eligible:e.length,predicted:p.length,agreed:a,disagreed:p.length-a,abstained:e.length-p.length,coverage:e.length?p.length/e.length:null,agreementGivenPrediction:p.length?a/p.length:null};
 };
 const scope=s=>({formation:metric(s,'formation'),quality:metric(s,'quality'),byReference:{transformed:metric(s,'formation','transformed'),'not-transformed':metric(s,'formation','not-transformed'),genuine:metric(s,'quality','genuine'),jiahua:metric(s,'quality','jiahua')}});
 return Object.fromEntries(['candidate','pair-group'].map(s=>[s,scope(s)]));
}
export function replayFreshV5(dataset){
 const {eligible,excluded}=validateV5Corpus(dataset);
 const rows=eligible.map(c=>{
  const r=predictOperationalTransformationV5({saju:chartFromReference(c.pillars)});
  if(r.version!==POLICY_VERSION_V5||r.status!=='diagnostic'||r.decisionAuthority!==false||r.actualTransformation!==null||r.actualQuality!==null||r.actualPattern!==null)throw Error('prediction scope');
  const p=c.scope==='candidate'?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):r.candidateGroups.find(x=>same(x.candidateIds,c.candidateIds));
  if(!p||p.target!==c.target)throw Error('candidate or group binding '+c.id);
  return {id:c.id,sourceId:c.sourceId,lineage:dataset.sources[c.sourceId].lineage,scope:c.scope,reference:{formation:c.formation,quality:c.scope==='candidate'?c.quality:null},prediction:c.scope==='candidate'?p.prediction:{formation:p.formation,quality:null},
   previous:c.scope==='candidate'?p.previousPrediction:{formation:p.previousFormation,quality:null},
   formationConflict:p.resolution?.formationConflict??p.formationConflict??false,qualityConflict:p.resolution?.qualityConflict??false,groupScopeConflict:p.groupScopeConflict??false,allocationConflict:p.allocationConflict??false,
   activeClaims:p.claims.filter(x=>x.value!==null&&(c.scope==='pair-group'||x.scope==='categorical')).map(x=>({id:x.id,sourceId:x.sourceId,axis:x.axis??'formation',value:x.value}))};
 });
 return {version:POLICY_VERSION_V5,frozenPolicyCommit:FROZEN_V5,totalCollected:dataset.cases.length,excluded,rows,metrics:summarizeV5(rows),previousMetrics:summarizeV5(rows.map(r=>({...r,prediction:r.previous}))),byLineage:Object.fromEntries([...new Set(rows.map(r=>r.lineage))].map(s=>[s,summarizeV5(rows.filter(r=>r.lineage===s))])),empiricalAccuracy:null};
}
