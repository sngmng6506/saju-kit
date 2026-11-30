import {stemCombination} from '../../src/core/relations.js';

const slots=['year','month','day','hour'];
/** Observations only. Input is canonical ordered stem slots; null hour is unknown. */
export function observeCompetition(stems){
 if(!Array.isArray(stems)||stems.length!==4||Array.from(stems).some((s,i)=>typeof s!=='string'&&!(i===3&&s===null)))throw new TypeError('expected four ordered stem slots');
 for(const s of stems)if(s!==null)stemCombination(s,s);
 const candidates=[];
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
  if(stems[i]===null||stems[j]===null)continue;
  const relation=stemCombination(stems[i],stems[j]);
  if(relation)candidates.push({id:slots[i]+':'+slots[j],participants:[slots[i],slots[j]],stems:[stems[i],stems[j]],target:relation.associatedElement,distance:j-i,adjacent:j-i===1,includesDay:i===2||j===2});
 }
 const conflicts=[];
 for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++){
  const a=candidates[i],b=candidates[j],shared=a.participants.filter(s=>b.participants.includes(s));
  if(shared.length)conflicts.push({candidateIds:[a.id,b.id],sharedSlots:shared,sameTarget:a.target===b.target,resolution:null});
 }
 const byId=new Map(candidates.map(c=>[c.id,c]));
 const unseen=new Set(byId.keys()),components=[];
 while(unseen.size){
  const queue=[unseen.values().next().value],ids=[];
  unseen.delete(queue[0]);
  for(let i=0;i<queue.length;i++){
   const id=queue[i];ids.push(id);
   for(const edge of conflicts)if(edge.candidateIds.includes(id))for(const other of edge.candidateIds)if(unseen.delete(other))queue.push(other);
  }
  components.push({candidateIds:ids.sort(),contested:ids.length>1});
 }
 return {candidates,conflicts,components,coverage:{visibleStemPairsComplete:stems[3]!==null,unknownSlots:stems[3]===null?['hour']:[]},decisionAuthority:false};
}
