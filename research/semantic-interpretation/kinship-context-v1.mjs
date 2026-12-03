import {analyzeKinship} from './kinship-v1.mjs';
import {analyzeKinshipSourceContrasts} from './kinship-source-contrasts-v1.mjs';
import {reviewFormationScope} from '../special-formation/formation-scope-v1.mjs';

const id=(...xs)=>JSON.stringify(xs);
const need=(ok,msg)=>{if(!ok)throw Error('kinship context: '+msg);};
const index=(xs,key)=>{const m=new Map(xs.map(x=>[key(x),x]));need(m.size===xs.length,'duplicate identity');return m;};
const unique=xs=>[...new Set(xs)];
const CONTRAST='kinship-source-contrasts-v1';

// A join of two existing observation owners, not an interpretation rule.
// All references resolve against the same returned request-local companions.
export function analyzeKinshipContext({saju,birthBasis,policy,convention}={}){
 const source=policy===CONTRAST
  ?analyzeKinshipSourceContrasts({saju,birthBasis,convention})
  :analyzeKinship({saju,birthBasis,policy,convention});
 const formation=reviewFormationScope({saju,birthBasis});
 const review={version:'kinship-context-research-v1',policy,convention,birthBasis,status:source.status,
  completeHour:source.completeHour,decisionAuthority:false,actualFamily:null,relationshipQuality:null,
  actorLinks:null,roles:null,sharedActors:null,sharedRootSlots:null,
  limitations:['source-specific-symbols-only','palace-contact-not-actor-effect','shared-root-not-independent-supply','alternative-not-activated','no-family-or-event-inference']};
 need(source.completeHour===formation.completeHour&&source.decisionAuthority===false&&formation.decisionAuthority===false,'scope mismatch');
 if(source.status==='unavailable')return {source,formation,review};
 need(source.status===formation.status,'formation status mismatch');
 const fs=index(formation.actors,a=>a.id),ss=index(source.actors,a=>a.id);
 const actorLinks=source.actors.map(a=>{
  const actorId=a.layer==='visible'?'visible:'+a.position:'hidden:'+a.position+':'+a.stem;
  const f=fs.get(actorId);
  need(f&&f.position===a.position&&f.layer===a.layer&&f.tenGod===a.tenGod&&f.hiddenRole===(a.hiddenRole??null)&&a.isSelf===(f.role==='day'),'actor identity mismatch');
  return {sourceActorId:a.id,actorId,position:a.position,layer:a.layer,
   incomingActionIds:formation.actions.filter(e=>e.to===actorId).map(e=>e.id),
   outgoingActionIds:formation.actions.filter(e=>e.from===actorId).map(e=>e.id),
   effective:null};
 });
 const bySource=index(actorLinks,a=>a.sourceActorId),byFormation=index(actorLinks,a=>a.actorId);
 need(byFormation.size===fs.size,'incomplete physical inventory');
 const roles=[];
 const append=(row,clause,scope,sourceActorIds,condition,sourceIndex,owner)=>{
  const positions=source.palaces.filter(p=>(p.roleIds??p.roles).includes(row.role)).map(p=>p.position);
  // No mapped palace is distinct from a mapped palace with missing hour.
  const palaceContexts=positions.map(position=>{
   const p=source.palaces.find(x=>x.position===position);
   return {position,available:p.available,contactRefs:p.available?(p.contacts??p.branchContacts).map((c,i)=>({position,index:i,left:c.left,right:c.right})):null,effective:null};
  });
  const actorIds=sourceActorIds===null?null:sourceActorIds.map(k=>{need(ss.has(k)&&!ss.get(k).isSelf&&bySource.has(k),'invalid role actor');return bySource.get(k).actorId;});
  const samePalaceActorIds=actorIds===null?null:actorIds.filter(k=>positions.includes(fs.get(k).position));
  const roleId=id(policy,convention,owner,clause,row.role);
  roles.push({id:roleId,role:row.role,clause,scope,condition,observed:row.observed,
   sourceRef:{owner,index:sourceIndex},actorIds,palaceContexts,samePalaceActorIds,
   actualPerson:null,effective:null,relationshipQuality:null});
 };
 if(policy===CONTRAST){
  for(const [i,x] of source.primary.entries())append(x,x.sourceRef.clause,'primary',x.actorIds,null,i,'primary');
  for(const [i,x] of source.alternatives.entries())append(x,x.sourceRef.clause,x.scope,x.actorIds,x.condition,i,'alternatives');
 }else for(const [i,x] of source.roles.entries()){
  // Keep the original inventory order, not a new stem-order heuristic.
  const refs=new Set([...x.visibleIds,...x.hiddenIds]);
  append(x,x.starPolicy,'primary',source.actors.filter(a=>refs.has(a.id)).map(a=>a.id),null,i,'roles');
 }
 index(roles,x=>x.id);
 const sharedActors=actorLinks.flatMap(a=>{
  const refs=roles.filter(r=>r.actorIds?.includes(a.actorId)).map(r=>r.id);
  return refs.length>1?[{actorId:a.actorId,roleIds:refs,independentSupplyConfirmed:null}]:[];
 });
 // Group only exact substantial root-slot identity; different actor
 // references do not create additional supply. Contested state retained.
 const used=unique(roles.flatMap(r=>r.actorIds??[])),rootIndex=new Map();
 for(const k of used){
  const a=fs.get(k);
  for(const [state,ids] of [['uncontested',a.uncontestedRootIds],['contested',a.contestedRootIds]])for(const rootId of ids){
   need(fs.get(rootId)?.layer==='hidden','unbound root slot');
   if(!rootIndex.has(rootId))rootIndex.set(rootId,[]);
   rootIndex.get(rootId).push({actorId:k,state});
  }
 }
 const sharedRootSlots=[...rootIndex].filter(([,refs])=>refs.length>1).map(([rootId,refs])=>({rootId,refs,independentSupplyConfirmed:null}));
 Object.assign(review,{actorLinks,roles,sharedActors,sharedRootSlots});
 return {source,formation,review};
}
