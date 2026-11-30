// H6-I: ablation and counterfactual checks of observed feature order.
import {compareObservedRouteFeatures,ROUTE_ORDER_AXES} from './route-evidence-order.mjs';
const unique=xs=>[...new Set(xs)].sort();
function frontier(routes,omitAxes){
 const dominated=new Set();
 for(let i=0;i<routes.length;i++)for(let j=i+1;j<routes.length;j++){
  const a=routes[i],b=routes[j],r=compareObservedRouteFeatures(a,b,true,{omitAxes});
  if(r.relation==='left-dominates-observed')dominated.add(b.id);
  if(r.relation==='right-dominates-observed')dominated.add(a.id);
 }
 return routes.map(r=>r.id).filter(id=>!dominated.has(id)).sort();
}
export function auditRouteOrderSensitivity(candidate,completeHour){
 const map=new Map(candidate.routes.map(r=>[r.id,r]));
 if(map.size!==candidate.routes.length)throw Error('duplicate route ID');
 return {candidateId:candidate.candidateId,status:completeHour?'diagnostic':'partial',
  groups:candidate.comparisonGroups.map(g=>{
   const rs=unique(g.routeIds).map(id=>map.get(id));
   if(rs.some(r=>!r||r.recipient.id!==g.recipientId||!r.purposes.includes(g.purpose)))throw Error('invalid group');
   if(!completeHour)return {purpose:g.purpose,recipientId:g.recipientId,baseline:null,ablations:null,stable:null};
   const baseline=frontier(rs,[]),ablations=ROUTE_ORDER_AXES.map(axis=>{
    const ids=frontier(rs,[axis]);
    return {omittedAxis:axis,maximalRouteIds:ids,added:ids.filter(id=>!baseline.includes(id)),lost:baseline.filter(id=>!ids.includes(id))};
   });
   return {purpose:g.purpose,recipientId:g.recipientId,baseline,ablations,stable:ablations.every(a=>!a.added.length&&!a.lost.length)};
  }),selectionAuthority:false,effectivePriority:null};
}
// The six signed axes are binary. This finite experiment verifies the
// comparator, not a classical claim that changing a pillar is monotonic.
export function auditBinaryRouteOrder(){
 const profiles=Array.from({length:64},(_,mask)=>{
  const good=i=>Boolean(mask&(1<<i));
  return {id:String(mask),features:{allActorsAnchored:good(0),allEdgesLocal:true,
   ...Object.fromEntries(ROUTE_ORDER_AXES.slice(1).map((a,i)=>[a,!good(i+1)]))}};
 });
 const matrix=profiles.map(a=>profiles.map(b=>compareObservedRouteFeatures(a,b,true).relation));
 const reverse={'left-dominates-observed':'right-dominates-observed','right-dominates-observed':'left-dominates-observed','equivalent-observed':'equivalent-observed','incomparable':'incomparable'};
 const ge=r=>r==='left-dominates-observed'||r==='equivalent-observed';
 const errors=[];let pairs=0,triples=0,improvements=0,monotonicComparisons=0;
 const counts={};
 for(let a=0;a<64;a++)for(let b=0;b<64;b++){
  const r=matrix[a][b];pairs++;counts[r]=(counts[r]??0)+1;
  const expected=a===b?'equivalent-observed':(a&b)===b?'left-dominates-observed':(a&b)===a?'right-dominates-observed':'incomparable';
  if(r!==expected||matrix[b][a]!==reverse[r])errors.push(['pair',a,b]);
  for(let c=0;c<64;c++){
   triples++;
   if(ge(r)&&ge(matrix[b][c])&&!ge(matrix[a][c]))errors.push(['transitivity',a,b,c]);
  }
 }
 for(let a=0;a<64;a++)for(let i=0;i<6;i++){
  if(a&(1<<i))continue;
  const b=a|(1<<i);improvements++;
  if(matrix[b][a]!=='left-dominates-observed')errors.push(['improvement',a,b]);
  for(let c=0;c<64;c++){
   monotonicComparisons++;
   if(ge(matrix[a][c])&&!ge(matrix[b][c]))errors.push(['monotonicity',a,b,c]);
   if(matrix[a][c]==='left-dominates-observed'&&matrix[b][c]!=='left-dominates-observed')errors.push(['strict-monotonicity',a,b,c]);
  }
 }
 return {passed:errors.length===0,profiles:64,pairs,triples,improvements,monotonicComparisons,counts,errors,selectionAuthority:false};
}
