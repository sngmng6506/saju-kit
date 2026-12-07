export const DEEP_READING_VERSION='deep-reading-v1-preview';
const copy=structuredClone;
const key=w=>JSON.stringify([w.candidateId,w.ruleId,w.witnessId,w.kind,w.threat??null]);
const targetKey=w=>JSON.stringify([w.candidateId,w.ruleId,w.witnessId]);
const buckets=['support','pressure','recovery','regulation','conflicting','opposed','unclassified'];
function bucket(w){
 if(w.structuralState==='opposed')return 'opposed';
 if(w.structuralState==='conflicting')return 'conflicting';
 if(!['supported','unresolved'].includes(w.structuralState))return 'unclassified';
 return {support:'support',damage:'pressure',rescue:'recovery',regulation:'regulation',exception:'regulation'}[w.kind]??'unclassified';
}
export function projectDeepReading(k){
 const p=k.profile;
 const base={version:DEEP_READING_VERSION,status:p.status,headline:p.headline,empiricallyValidated:false,actualOutcome:null,limitations:[...p.limitations,'route-order-not-importance','conditions-not-asserted-satisfied','no-new-efficacy-or-forecast']};
 if(p.status==='restricted')return {...base,pattern:null,useful:null,objectives:[],routes:[],groups:Object.fromEntries(buckets.map(b=>[b,[]])),recoveryLinks:[],alternatives:[],conditions:[]};
 const rows=k.mechanismKnowledge.witnesses;
 const routes=rows.map(w=>({id:key(w),candidateId:w.candidateId,ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,state:w.structuralState,group:bucket(w),label:w.knowledge?.label??w.ruleId,meaning:w.knowledge?.meaning??null,participants:copy(w.participants),conditions:copy(w.conditions),source:copy(w.source),threat:copy(w.threat),effective:null}));
 const index=new Map();
 for(const w of routes.filter(w=>w.kind==='damage')){
  const id=targetKey(w);if(!index.has(id))index.set(id,[]);index.get(id).push(w);
 }
 const recoveryLinks=routes.filter(w=>w.kind==='rescue').map(w=>{
  const matches=w.threat?index.get(targetKey({candidateId:w.candidateId,...w.threat}))??[]:[];
  return {recoveryId:w.id,threatId:matches.length===1?matches[0].id:null,status:matches.length===1?'linked':matches.length?'ambiguous':'unresolved',threatState:matches.length===1?matches[0].state:null,recoveryState:w.state,effective:null};
 });
 const groups=Object.fromEntries(buckets.map(b=>[b,routes.filter(w=>w.group===b).map(w=>w.id)]));
 // Retain raw requirements without guessing which individual conditions passed.
 const conditions=routes.flatMap(w=>w.conditions.map((condition,i)=>({routeId:w.id,index:i,condition:copy(condition),routeState:w.state,satisfied:null})));
 const pk=k.patternKnowledge;
 return {...base,pattern:{structure:copy(p.structure),definition:copy(pk.primary),selection:copy(pk.selection),ordinaryEvidence:copy(pk.ordinaryEvidence.map(e=>({candidateId:e.candidateId,anchors:e.anchors}))),specialEvidence:copy(pk.specialEvidence),subtype:copy(pk.subtype)},useful:copy(k.usefulRoleKnowledge),objectives:copy(k.mechanismKnowledge.objectives),routes,groups,recoveryLinks,alternatives:copy(pk.alternatives),conditions};
}
