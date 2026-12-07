import {analyzeReferenceTransitPaths,REFERENCE_TRANSIT_PATHS_VERSION} from './reference-transit-paths-v1.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_TRANSIT_JOINT_VERSION='reference-transit-joint-v1-preview';
const subset=(a,b)=>a.every(x=>b.includes(x));
const key=x=>JSON.stringify(x);
export function minimalLayerSets(sets){
 const unique=[...new Map(sets.map(s=>{const a=[...new Set(s)].sort();return [key(a),a]})).values()];
 return unique.filter(a=>!unique.some(b=>b.length<a.length&&subset(b,a))).sort((a,b)=>a.length-b.length||key(a).localeCompare(key(b)));
}
function dependency(sets){
 const minimal=minimalLayerSets(sets);
 return {minimalLayerSets:minimal,necessaryLayers:minimal.length?minimal[0].filter(x=>minimal.every(s=>s.includes(x))):[],natalAvailable:minimal.some(s=>!s.length),jointOnly:minimal.length>0&&minimal.every(s=>s.length>1),effective:null};
}
export function projectReferenceTransitJoint(result){
 const base={...result,version:REFERENCE_TRANSIT_JOINT_VERSION,limitations:[...result.limitations,'minimal-layer-sets-structural-only','alternative-path-not-equivalent-efficacy','no-layer-removal-counterfactual','branch-membership-not-transformation']};
 if(!result.network)return {...base,joint:null};
 const g=result.network,paths=[...g.natal.paths.map(p=>({...p,requiredTransitLayers:[]})),...result.pathChanges.newPaths];
 const families=new Map();
 for(const p of paths){
  const id=key([p.kind,p.threat,p.target]);
  if(!families.has(id))families.set(id,[]);
  families.get(id).push(p);
 }
 const pathFamilies=[...families].map(([id,ps])=>({id,kind:ps[0].kind,threat:ps[0].threat,target:ps[0].target,pathIds:ps.map(p=>p.id),...dependency(ps.map(p=>p.requiredTransitLayers))}));
 const layers=[...new Set(result.arrivals.map(a=>a.transitLayer))].sort();
 // Enumerate membership witnesses rather than only leave-one-layer-out tests.
 // Each member must be represented; repeated occurrences are alternatives.
 const groups=result.groups.combined.map((g,i)=>{
  let witnesses=[[]];
  for(const member of g.members){
   const occurrences=g.occurrences.filter(o=>o.branch===member);
   witnesses=witnesses.flatMap(w=>occurrences.map(o=>[...w,o.id]));
  }
  const sets=witnesses.map(w=>w.filter(x=>layers.includes(x)));
  return {id:key([g.type,g.members,i]),type:g.type,members:[...g.members],occurrenceWitnesses:witnesses,newMembership:g.newMembership,...dependency(sets),nativeNecessaryLayers:[...g.requiredTransitLayers]};
 });
 const scenarios=Array.from({length:2**layers.length},(_,mask)=>{
  const activeLayers=layers.filter((_,i)=>mask&(1<<i));
  return {activeLayers,newEdgeIds:g.newEdges.filter(e=>subset(e.requiredTransitLayers,activeLayers)).map(e=>e.id),newPathIds:result.pathChanges.newPaths.filter(p=>subset(p.requiredTransitLayers,activeLayers)).map(p=>p.id),groupIds:groups.filter(g=>g.minimalLayerSets.some(s=>subset(s,activeLayers))).map(g=>g.id)};
 });
 return {...base,joint:{availableLayers:layers,pathFamilies,groups,scenarios}};
}
export function analyzeReferenceTransitJoint(input){
 if(!input||input.policy!==REFERENCE_TRANSIT_JOINT_VERSION)throw new SajuError('reference-transit-joint-policy','복합 운세 정책을 명시해 주세요.');
 return projectReferenceTransitJoint(analyzeReferenceTransitPaths({...input,policy:REFERENCE_TRANSIT_PATHS_VERSION}));
}
