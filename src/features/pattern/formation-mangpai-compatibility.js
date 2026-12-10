import {countFormationCompletions} from './formation-supply-scenarios.js';
const keys=['total','satisfied','blocked','unresolved'],unique=xs=>[...new Set(xs)],key=(a,b,k)=>JSON.stringify([a,b,k]);
// All listed directed edges must have at least one assumed-effective
// covering route. No conclusion about actual work or physical efficacy.
export function countWorkCoverage(formula,edgeRouteIds,assumptions=new Map()){
 if(!edgeRouteIds.length||edgeRouteIds.length>4)throw Error('unsupported work edge count');
 const vars=new Set(formula.variables),groups=edgeRouteIds.map(unique);
 if(groups.some(g=>g.some(id=>!vars.has(id))))throw Error('work route outside formula');
 const baseline=countFormationCompletions(formula,assumptions,true),sum=Object.fromEntries(keys.map(k=>[k,0n]));
 for(let mask=0;mask<1<<groups.length;mask++){
 const excluded=unique(groups.flatMap((g,i)=>mask&(1<<i)?g:[]));
 if(excluded.some(id=>assumptions.get(id)===true))continue;
 const a=new Map(assumptions);for(const id of excluded)a.set(id,false);
 const q=countFormationCompletions(formula,a,true),sign=groups.filter((g,i)=>mask&(1<<i)).length%2?-1n:1n;
 for(const k of keys)sum[k]+=sign*BigInt(q[k]);
 }
 if(keys.some(k=>sum[k]<0n||sum[k]>BigInt(baseline[k]))||sum.total!==sum.satisfied+sum.blocked+sum.unresolved)throw Error('work coverage count mismatch');
 return {baseline,covered:Object.fromEntries(keys.map(k=>[k,sum[k].toString()])),coveragePossible:sum.total>0n,formationAndCoveragePossible:sum.satisfied>0n,coverageRequiredForModeledFormation:baseline.satisfied==='0'?null:sum.satisfied===BigInt(baseline.satisfied),actualWork:null};
}
export function reviewMangpaiFormation(formula,candidate,interaction,work,assumptions=new Map()){
 const routes=new Map(candidate.routes.map(r=>[r.id,r])),byEdge=new Map(work.foundation.edges.map(e=>[e.id,e])),footprints=new Map();
 for(const fp of interaction.footprints){
 if(!routes.get(fp.routeId)?.grounded)throw Error('mangpai footprint outside grounded routes');
 for(const e of fp.edges){
 const k=key(e.fromActorId,e.toActorId,e.kind);
 if(!footprints.has(k))footprints.set(k,[]);
 footprints.get(k).push(fp.routeId);
 }
 }
 const rows=[],omitted={contactOnly:0,noExactEdge:0};
 for(const w of work.candidates){
 if(!w.edgeIds.length){omitted.contactOnly++;continue;}
 const edges=w.edgeIds.map(id=>{
 const e=byEdge.get(id);if(!e)throw Error('mangpai work edge missing');
 const routeIds=unique(footprints.get(key(e.from,e.to,e.kind))??[]);
 return {edgeId:id,fromActorId:e.from,toActorId:e.to,kind:e.kind,routeIds,positiveRouteIds:routeIds.filter(id=>routes.get(id).kind!=='damage'),damageRouteIds:routeIds.filter(id=>routes.get(id).kind==='damage'),actualEffect:null};
 });
 if(!edges.some(e=>e.routeIds.length)){omitted.noExactEdge++;continue;}
 const coverage=countWorkCoverage(formula,edges.map(e=>e.routeIds),assumptions);
 rows.push({workId:w.id,templateId:w.templateId,screen:w.screen,assignments:w.assignments,orientationOptions:w.orientationOptions,edges,coverageState:edges.every(e=>e.routeIds.length)?'all-edges-linked':'partial-edge-link',coverage,actualWork:null});
 }
 // The school-local fixed-role hypothesis is separate from edge coverage.
 // Report only pairs with opposed roles, not every pair of candidates.
 const conflicts=[];
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
 const a=rows[i],b=rows[j],actorIds=unique(a.assignments.filter(x=>b.assignments.some(y=>y.actorId===x.actorId&&y.role!==x.role)).map(x=>x.actorId));
 if(!actorIds.length)continue;
 const joint=countWorkCoverage(formula,[...a.edges,...b.edges].map(e=>e.routeIds),assumptions);
 conflicts.push({leftWorkId:a.workId,rightWorkId:b.workId,actorIds,roleModelCompatible:false,edgeCoverageAndFormationPossible:joint.formationAndCoveragePossible,actualConflict:null});
 }
 return {rows,omitted,conflicts,actualWork:null};
}
