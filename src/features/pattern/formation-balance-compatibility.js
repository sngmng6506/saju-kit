import {countFormationCompletions} from './formation-supply-scenarios.js';
const unique=xs=>[...new Set(xs)],keys=['total','satisfied','blocked','unresolved'];
// Partition the very same logical completion universe by presence of at
// least one effective designated positive route and damage route.
// No balance membership is itself an efficacy assumption.
export function partitionBalanceFormation(formula,positiveIds,damageIds,assumptions=new Map()){
 const positives=unique(positiveIds),damages=unique(damageIds),allowedPositive=new Set([...formula.supports,...formula.threats.flatMap(t=>t.rescueIds)]),allowedDamage=new Set(formula.threats.map(t=>t.threatId));
 if(positives.some(id=>!allowedPositive.has(id))||damages.some(id=>!allowedDamage.has(id)))throw Error('balance route polarity mismatch');
 const all=countFormationCompletions(formula,assumptions,true);
 const zero=ids=>{
 if(ids.some(id=>assumptions.get(id)===true))return Object.fromEntries(keys.map(k=>[k,0n]));
 const a=new Map(assumptions);for(const id of ids)a.set(id,false);
 const q=countFormationCompletions(formula,a,true);
 return Object.fromEntries(keys.map(k=>[k,BigInt(q[k])]));
 };
 const nP=zero(positives),nD=zero(damages),neither=zero([...positives,...damages]),total=Object.fromEntries(keys.map(k=>[k,BigInt(all[k])]));
 const cell=(positiveEffective,damageEffective,fn)=>{
 const counts=Object.fromEntries(keys.map(k=>[k,fn(k).toString()]));
 if(keys.some(k=>BigInt(counts[k])<0n)||BigInt(counts.total)!==BigInt(counts.satisfied)+BigInt(counts.blocked)+BigInt(counts.unresolved))throw Error('balance cell partition mismatch');
 return {positiveEffective,damageEffective,counts,possible:counts.total!=='0',formationPossible:counts.satisfied!=='0',blockingPossible:counts.blocked!=='0',actualFormation:null};
 };
 const cells=[cell(false,false,k=>neither[k]),cell(true,false,k=>nD[k]-neither[k]),cell(false,true,k=>nP[k]-neither[k]),cell(true,true,k=>total[k]-nP[k]-nD[k]+neither[k])];
 for(const k of keys)if(cells.reduce((n,r)=>n+BigInt(r.counts[k]),0n)!==total[k])throw Error('balance universe partition mismatch');
 const sat=BigInt(all.satisfied);
 return {positiveIds:positives,damageIds:damages,counts:all,cells,
 positiveRequiredForModeledFormation:sat===0n?null:nP.satisfied===0n,
 damageAbsenceRequiredForModeledFormation:sat===0n?null:nD.satisfied===sat,
 bothEffectiveCompatibleWithModeledFormation:cells[3].formationPossible,
 actualConflict:null};
}
export function reviewBalanceBranch(formula,branch,groundedIds,assumptions=new Map()){
 const known=new Set(groundedIds),actors=branch.actors.filter(a=>a.balanceMembership===true).map(a=>{
 const positiveIds=unique(a.pattern.filter(r=>r.grounded&&known.has(r.routeId)).map(r=>r.routeId));
 const damageIds=unique(a.damage.filter(r=>known.has(r.routeId)).map(r=>r.routeId));
 return {actorId:a.actorId,stem:a.stem,element:a.element,positiveIds,damageIds,roleState:positiveIds.length&&damageIds.length?'mixed':positiveIds.length?'positive-only':damageIds.length?'damage-only':'no-covered-role',partition:positiveIds.length||damageIds.length?partitionBalanceFormation(formula,positiveIds,damageIds,assumptions):null,actualPriority:null};
 });
 const positiveIds=unique(actors.flatMap(a=>a.positiveIds)),damageIds=unique(actors.flatMap(a=>a.damageIds));
 return {assumedDirection:branch.assumedDirection,actors,partition:partitionBalanceFormation(formula,positiveIds,damageIds,assumptions),actualUsefulElement:null};
}
