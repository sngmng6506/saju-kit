import {predictOperationalTransformationV5,POLICY_VERSION_V5} from './operational-policy-v5.mjs';
import {validateNatalPillars} from '../../src/core/natal.js';

const VERSION='internal-transformation-diagnostic-v1';
const positions=['year','month','day','hour'];
const elements=['wood','fire','earth','metal','water'];
const formationValues=[null,'transformed','not-transformed'];
const qualityValues=[null,'genuine','jiahua'];
const freeze=x=>{if(x!==null&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const base=()=>({version:VERSION,policyVersion:POLICY_VERSION_V5,scope:'internal-textual-hypotheses-only',decisionAuthority:false,actualTransformation:null,actualQuality:null,actualPattern:null,empiricalAccuracy:null,productionReady:false,automaticConsumerExposure:false,
 validation:{exposedFormation:{agreed:26,disagreed:0,abstained:9},modernFreshFormation:{agreed:1,disagreed:3,abstained:6},modernFreshScope:'single-author-canonical-earth-didactic-examples',generalizationEstablished:false},candidates:[],groups:[]});
const unavailable=(status,reason)=>freeze({...base(),status,reason,completeHour:null});
const assert=(condition,message)=>{if(!condition)throw Error(message);};
function claimSummary(c){
 assert(typeof c.id==='string'&&typeof c.sourceId==='string','claim identity');
 const axis=c.axis??'formation',scope=c.scope;
 assert(['formation','quality'].includes(axis)&&['categorical','conditional','pair-group-existential'].includes(scope),'claim scope');
 assert((axis==='formation'?formationValues:qualityValues).includes(c.value),'claim value');
 return {id:c.id,sourceId:c.sourceId,sourceUrl:typeof c.sourceUrl==='string'&&c.sourceUrl.startsWith('https://')?c.sourceUrl:null,axis,scope,value:c.value,kind:typeof c.kind==='string'?c.kind:null};
}
const uniqueIds=xs=>new Set(xs).size===xs.length;
const flags=(...xs)=>xs.some(x=>x===true);
// Not exported via package entrypoints. No existing analysis code calls this.
// The explicit opt-in is internal, not a consumer-facing release switch.
export function reviewTransformationDiagnostic({saju,enabled=false}={}){
 if(enabled!==true)return unavailable('disabled','explicit-internal-opt-in-required');
 let snapshot;
 try{
  const p=validateNatalPillars(saju);
  snapshot={pillars:Object.fromEntries(positions.map(k=>[k,p[k]===null?null:{stem:p[k].stem,branch:p[k].branch,text:p[k].stem+p[k].branch}]))};
 }catch{return unavailable('blocked','invalid-natal-input');}
 try{
  const r=predictOperationalTransformationV5({saju:snapshot});
  if(!['diagnostic','partial'].includes(r.status))return unavailable('blocked','policy-blocked');
  assert(r.version===POLICY_VERSION_V5&&r.decisionAuthority===false&&r.actualTransformation===null&&r.actualQuality===null&&r.actualPattern===null,'policy authority');
  const complete=snapshot.pillars.hour!==null;
  assert(r.completeHour===complete&&r.status===(complete?'diagnostic':'partial'),'hour scope');
  const candidates=r.reviews.map(c=>{
   assert(c.decisionAuthority===false&&c.actualTransformation===null&&c.actualQuality===null&&c.actualPattern===null,'candidate authority');
   assert(typeof c.candidateId==='string'&&elements.includes(c.target),'candidate identity');
   const p=c.prediction;
   assert(formationValues.includes(p.formation)&&qualityValues.includes(p.quality),'candidate hypothesis');
   assert(complete||p.formation===null&&p.quality===null,'partial prediction');
   assert(p.quality!=='genuine'||p.formation==='transformed','genuine consistency');
   const claims=c.claims.filter(x=>x.value!==null).map(claimSummary);
   return {candidateId:c.candidateId,target:c.target,includesDay:c.includesDay,literatureHypothesis:{formation:p.formation,quality:p.quality},
    formationStatus:flags(c.resolution.formationConflict,c.groupScopeConflict,c.allocationConflict)?'conflicting':p.formation===null?'unresolved':'source-hypothesis',
    qualityStatus:c.resolution.qualityConflict?'conflicting':p.quality===null?'unresolved':'source-hypothesis',
    qualityAllocationBlocked:c.qualityAllocationBlocked===true,claims,
    actualTransformation:null,actualQuality:null,decisionAuthority:false};
  });
  const ids=candidates.map(c=>c.candidateId);assert(uniqueIds(ids),'duplicate candidate');
  const groups=r.candidateGroups.map(g=>{
   assert(g.decisionAuthority===false&&g.actualTransformation===null&&g.selectedAllocation===null&&g.selectedCandidateId===null,'group authority');
   assert(g.candidateIds.length>1&&uniqueIds(g.candidateIds)&&g.candidateIds.every(id=>ids.includes(id))&&elements.includes(g.target),'group binding');
   assert(formationValues.includes(g.formation)&&(complete||g.formation===null),'group hypothesis');
   return {candidateIds:[...g.candidateIds],target:g.target,scope:'exists-transformed-pair-hypothesis',literatureHypothesis:{formation:g.formation,quality:null},
    formationStatus:g.formationConflict?'conflicting':g.formation===null?'unresolved':'source-hypothesis',
    claims:g.claims.filter(c=>c.value!==null).map(claimSummary),selectedCandidateId:null,actualTransformation:null,decisionAuthority:false};
  });
  return freeze({...base(),status:r.status,reason:null,completeHour:complete,candidates,groups});
 }catch{return unavailable('blocked','diagnostic-contract-or-engine-failure');}
}
