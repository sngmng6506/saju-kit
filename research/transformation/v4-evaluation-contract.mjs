import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {FROZEN_V3,exposedV3,validateV3Corpus} from './v3-evaluation-contract.mjs';
import {predictOperationalTransformationV4,POLICY_VERSION_V4} from './operational-policy-v4.mjs';

// Candidate policy implementation commit. Verification must finish before
// collecting and freezing the new source-labelled corpus.
export const V4_POLICY_CANDIDATE='616ba3c3c23ac1e397cd05fd40671bf7cb76103d';
const data=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const cnS='甲乙丙丁戊己庚辛壬癸',krS='갑을병정무기경신임계',cnB='子丑寅卯辰巳午未申酉戌亥',krB='자축인묘진사오미신유술해';
const normalize=p=>{const a=cnS.includes(p[0])?cnS.indexOf(p[0]):krS.indexOf(p[0]),b=cnB.includes(p[1])?cnB.indexOf(p[1]):krB.indexOf(p[1]);return a>=0&&b>=0&&a%2===b%2?cnS[a]+cnB[b]:null;};
const chartKey=p=>p.join(' ');
const same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));

// Explicitly bounded static scanner: consecutive quoted pillars inside
// arrays, or a single quoted string containing four space-separated pillars.
// It does NOT discover generated variants, historical deleted fixtures or
// prose in all source documents.
export function extractLiteralCharts(code){
 if(typeof code!=='string')throw TypeError('source text');
 const pillar='['+cnS+krS+']['+cnB+krB+']';
 const quoted="['\"]("+pillar+")['\"]";
 const arr=new RegExp('\\[\\s*'+[quoted,quoted,quoted,quoted].join('\\s*,\\s*')+'\\s*,?\\s*\\]','gu');
 const str=new RegExp("['\"]("+pillar+") +("+pillar+") +("+pillar+") +("+pillar+")['\"]",'gu');
 const found=new Map();
 for(const pattern of [arr,str])for(const m of code.matchAll(pattern)){
  const p=m.slice(1,5).map(normalize);if(p.every(Boolean))found.set(chartKey(p),p);
 }
 return [...found.values()].sort((a,b)=>chartKey(a).localeCompare(chartKey(b)));
}

export function exposedV4(){
 const manifest=data('./v4-exposure-scan-manifest.json');
 if(manifest.policyCommit!==V4_POLICY_CANDIDATE||!Array.isArray(manifest.files)||new Set(manifest.files).size!==manifest.files.length||manifest.files.some(f=>!/^[-a-z0-9]+\.test\.mjs$/.test(f)))throw Error('exposure manifest');
 const records=[...exposedV3(),...data('./classical-holdout-v3.json').cases];
 const literal=[];
 for(const file of manifest.files){
  const code=readFileSync(new URL('./'+file,import.meta.url),'utf8');
  for(const [i,pillars] of extractLiteralCharts(code).entries())literal.push({id:'fixture:'+file+':'+i,pillars});
 }
 return [...records,...literal];
}

// Reuse v3's canonical chart/component and exclusion validator rather
// than duplicating the schema. v4 identity is checked before adaptation.
export function frozenExposureV4(){
 const archive=data('./frozen-v4-exposure.json');
 if(archive.source.verifiedCheckout!=='18beef5eb1d30ade6819dd1078dac3970369b7be'||archive.records!==archive.rows.length||archive.uniqueCharts!==new Set(archive.rows.map(r=>chartKey(r.pillars))).size)throw Error('frozen exposure integrity');
 return archive.rows;
}

export function validateV4Corpus(dataset,{exposed=frozenExposureV4()}={}){
 if(dataset?.version!=='transformation-textual-holdout-v4'||dataset.frozenPolicyCommit!==V4_POLICY_CANDIDATE)throw Error('v4 policy scope');
 return validateV3Corpus({...dataset,version:'transformation-textual-holdout-v3',frozenPolicyCommit:FROZEN_V3},{exposed});
}

function summarize(rows){
 const metric=(scope,axis)=>{
  const e=rows.filter(x=>x.scope===scope&&x.reference[axis]!==null&&(scope==='candidate'||axis==='formation'));
  const p=e.filter(x=>x.prediction[axis]!==null),a=p.filter(x=>x.reference[axis]===x.prediction[axis]).length;
  return {eligible:e.length,predicted:p.length,agreed:a,disagreed:p.length-a,abstained:e.length-p.length,coverage:e.length?p.length/e.length:null,agreementGivenPrediction:p.length?a/p.length:null};
 };
 return Object.fromEntries(['candidate','pair-group'].map(s=>[s,{formation:metric(s,'formation'),quality:metric(s,'quality')}]));
}
export function replayFreshV4(dataset){
 const {eligible,excluded}=validateV4Corpus(dataset);
 const rows=eligible.map(c=>{
  const r=predictOperationalTransformationV4({saju:chartFromReference(c.pillars)});
  if(r.version!==POLICY_VERSION_V4||r.status!=='diagnostic'||r.decisionAuthority!==false||r.actualTransformation!==null||r.actualQuality!==null||r.actualPattern!==null)throw Error('prediction scope');
  const p=c.scope==='candidate'?r.reviews.find(x=>x.candidateId===c.candidateIds[0]):r.candidateGroups.find(x=>same(x.candidateIds,c.candidateIds));
  if(!p||p.target!==c.target)throw Error('candidate or group binding '+c.id);
  const prediction=c.scope==='candidate'?p.prediction:{formation:p.formation,quality:null};
  const activeClaims=p.claims.filter(x=>x.value!==null&&(c.scope==='pair-group'||x.scope==='categorical')).map(x=>({id:x.id,sourceId:x.sourceId,axis:x.axis??'formation',value:x.value}));
  return {id:c.id,sourceId:c.sourceId,lineage:dataset.sources[c.sourceId].lineage,scope:c.scope,reference:{formation:c.formation,quality:c.scope==='candidate'?c.quality:null},prediction,
   formationConflict:p.resolution?.formationConflict??p.formationConflict??false,qualityConflict:p.resolution?.qualityConflict??false,groupScopeConflict:p.groupScopeConflict??false,allocationConflict:p.allocationConflict??false,activeClaims};
 });
 return {version:POLICY_VERSION_V4,frozenPolicyCommit:V4_POLICY_CANDIDATE,totalCollected:dataset.cases.length,excluded,rows,metrics:summarize(rows),byLineage:Object.fromEntries([...new Set(rows.map(x=>x.lineage))].map(s=>[s,summarize(rows.filter(x=>x.lineage===s))])),empiricalAccuracy:null};
}
