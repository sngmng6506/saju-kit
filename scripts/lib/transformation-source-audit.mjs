// Research-only structural audit. Never consumes source labels as input.
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
const order=['year','month','day','hour'];
export function chartFromText(text){
 if(!Array.isArray(text)||text.length!==4)throw Error('Four explicit pillars required');
 const pillars=Object.fromEntries(order.map((p,i)=>[p,text[i]===null?null:{stem:text[i][0],branch:text[i][1],text:text[i]}]));
 validateNatalPillars({pillars});return {pillars};
}
export function observeStemPairs(saju){
 const evidence=analyzeFormationEvidence({saju}),pairs=evidence.formations.filter(f=>f.layer==='stem');
 return pairs.map(f=>{
  const [a,b]=f.positions,between=order.slice(order.indexOf(a)+1,order.indexOf(b));
  const intervening=between.map(position=>{
   const stem=saju.pillars[position].stem,element=stemInfo(stem).element;
   return {position,stem,element,relations:f.positions.map(p=>({position:p,relation:elementRelation(element,stemInfo(saju.pillars[p].stem).element)}))};
  });
  // Same target overlap can be a shared endpoint, not an independent pair.
  const competingPairs=pairs.filter(g=>g.id!==f.id&&g.positions.some(p=>f.positions.includes(p))).map(g=>({id:g.id,positions:g.positions,sharedPositions:g.positions.filter(p=>f.positions.includes(p)),target:g.target}));
  return {id:f.id,positions:f.positions,target:f.target,intervening,competingPairs,participantRoots:f.participantRoots,targetRoots:f.roots,targetVisible:f.visible,monthRelation:f.monthRelation,seasonRelation:f.seasonRelation,
   combinationAction:null,transformation:null,originalElementRetention:null,selectionAuthority:false};
 });
}
export function auditSourceRows(data){
 const ids=new Set(),errors=[],observations=[];
 for(const c of data.cases){
  if(ids.has(c.id))errors.push(c.id+':duplicate');ids.add(c.id);
  if(!data.sources[c.source]||c.independentAdjudication!==false||c.partition!=='development-exposed')errors.push(c.id+':provenance');
  try{
   const chart=chartFromText(c.pillars),formations=analyzeFormationEvidence({saju:chart}).formations;
   const match=formations.find(f=>f.layer===c.layer&&f.target===c.target&&JSON.stringify(f.positions)===JSON.stringify(c.positions));
   if(!match)errors.push(c.id+':formation-not-observed');
   observations.push({id:c.id,found:!!match,scope:c.scope,sourceLabel:c.sourceLabels.transformation,groupLabel:c.sourceLabels.groupFormation});
  }catch(e){errors.push(c.id+':'+e.message);}
 }
 return {passed:errors.length===0,errors,observations,selectionAuthority:false};
}
