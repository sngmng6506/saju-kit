import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce,compareForceProfiles} from '../../core/relative-force.js';
import {elementRelation} from '../../core/elements.js';
import {getSaju} from '../../core/calendar.js';
import {reviewFormationScope} from '../interpretation/formation-scope-v1.js';
const elements=['wood','fire','earth','metal','water'];
export function observeDitiansuiTendency(input,shared=null){
 const {birth,birthBasis}=input;
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw TypeError('explicit birth basis required');
 const saju=shared?.prepared.saju??getSaju(birth);
 const base={version:'ditiansui-tendency-v1-research',sources:{direction:'https://zh.wikisource.org/wiki/滴天髓/15',origin:'https://zh.wikisource.org/wiki/滴天髓/19'},selectionAuthority:false,actualDominance:null,actualUsefulElement:null,limitations:['visible-profile-frontier-not-element-strength','source-inspired-engineering-operationalization','hidden-only-elements-not-ranked','same-evidence-not-equal-force','generation-not-always-beneficial','no-following-selection']};
 if(birthBasis==='provisional-chart'||!saju.pillars.hour)return {...base,status:'restricted',actors:[],comparisons:[],frontierIds:[],tendencies:[],elementCoverage:[]};
 const f=shared?.force??analyzeStemForceEvidence({saju}),r=shared?.relative??observeRelativeForce(f),scope=shared?.scope??reviewFormationScope({saju,birthBasis});
 const actors=f.occurrences.filter(a=>a.layer==='visible').map(a=>({id:a.id,element:a.element,position:a.position,profile:r.profiles[a.id]}));
 const comparisons=actors.flatMap((a,i)=>actors.slice(i+1).map(b=>({left:a.id,right:b.id,...compareForceProfiles(a.profile,b.profile)})));
 const dominated=new Set(comparisons.flatMap(c=>c.relation==='left-evidence-dominates'?[c.right]:c.relation==='right-evidence-dominates'?[c.left]:[]));
 const frontierIds=actors.filter(a=>!dominated.has(a.id)).map(a=>a.id);
 const tendencies=actors.filter(a=>frontierIds.includes(a.id)).map(a=>{
  const incoming=scope.actions.filter(e=>e.to===a.id),outgoing=scope.actions.filter(e=>e.from===a.id);
  const orientations=elements.map(element=>{const rel=elementRelation(element,a.element);return {element,relation:rel,orientation:rel.type==='same'?'peer':rel.type==='generate'?(rel.direction==='left-to-right'?'supply':'drain'):(rel.direction==='left-to-right'?'control-focus':'controlled-by-focus'),favorability:null};});
  return {actorId:a.id,element:a.element,incomingGenerationIds:incoming.filter(e=>e.kind==='generate').map(e=>e.id),outgoingGenerationIds:outgoing.filter(e=>e.kind==='generate').map(e=>e.id),incomingControlIds:incoming.filter(e=>e.kind==='control').map(e=>e.id),outgoingControlIds:outgoing.filter(e=>e.kind==='control').map(e=>e.id),orientations,sourceConfirmed:null,irreversibleConfirmed:null};
 });
 const elementCoverage=elements.map(element=>({element,visibleIds:actors.filter(a=>a.element===element).map(a=>a.id),hiddenIds:f.occurrences.filter(a=>a.layer==='hidden'&&a.element===element).map(a=>a.id),frontierIds:tendencies.filter(a=>a.element===element).map(a=>a.actorId),actualDominance:null}));
 return {...base,status:'diagnostic',actors,comparisons,frontierIds,tendencies,elementCoverage,actions:scope.actions};
}
