import {buildConditionalFormation} from './conditional-formation.js';
import {countFormationCompletions} from './formation-supply-scenarios.js';
const pow=n=>1n<<BigInt(n),unique=xs=>[...new Set(xs)],diff=(a,b)=>a.filter(x=>!b.includes(x));
const clauses=f=>[...(f.supports.length?[f.supports]:[]),...f.threats.map(t=>[t.threatId,...t.rescueIds])];
// Fixed polarity: support/rescue effective, damage ineffective.
// Count the conjunction of both nonblocking CNFs on the union of IDs.
function intersectionCount(left,right,ids,limit){
 let visits=0;
 const normalize=cs=>{
 const rows=[...new Map(cs.map(c=>{const x=unique(c).sort();return [JSON.stringify(x),x];})).values()].sort((a,b)=>a.length-b.length||JSON.stringify(a).localeCompare(JSON.stringify(b)));
 return rows.filter((c,i)=>!rows.slice(0,i).some(d=>d.every(x=>c.includes(x))));
 };
 const recurse=(cs,free)=>{
 if(++visits>limit)return null;
 cs=normalize(cs);
 if(cs.some(c=>!c.length))return 0n;
 if(!cs.length)return pow(free);
 const freq=new Map();for(const c of cs)for(const x of c)freq.set(x,(freq.get(x)??0)+1);
 if(freq.size>free)throw Error('temporal count scope mismatch');
 if([...freq.values()].every(n=>n===1))return cs.reduce((n,c)=>n*(pow(c.length)-1n),pow(free-freq.size));
 const unit=cs.find(c=>c.length===1);
 if(unit)return recurse(cs.filter(c=>!c.includes(unit[0])),free-1);
 const x=[...freq].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0][0];
 const yes=recurse(cs.filter(c=>!c.includes(x)),free-1);if(yes===null)return null;
 const no=recurse(cs.map(c=>c.filter(y=>y!==x)),free-1);return no===null?null:yes+no;
 };
 const n=recurse([...clauses(left),...clauses(right)],ids.length);
 return {count:n,visits:Math.min(visits,limit)};
}
function modelPair(left,right,limit){
 const ids=unique([...left.variables,...right.variables]),total=pow(ids.length);
 const a=countFormationCompletions(left,new Map(),true),b=countFormationCompletions(right,new Map(),true);
 const nonblocked=(f,c)=>(BigInt(c.satisfied)+BigInt(c.unresolved))*pow(ids.length-f.variables.length);
 const x=nonblocked(left,a),y=nonblocked(right,b),q=intersectionCount(left,right,ids,limit);
 const base={unionVariables:ids.length,sharedVariables:left.variables.filter(id=>right.variables.includes(id)).length,total:total.toString(),fromCounts:a,toCounts:b,visits:q.visits,actualTransition:null};
 if(q.count===null)return {...base,status:'budget-exceeded',cells:null};
 const both=q.count,cells=Object.fromEntries(['satisfied','blocked','unresolved'].map(k=>[k,Object.fromEntries(['satisfied','blocked','unresolved'].map(j=>[j,'0']))]));
 const l=left.supports.length?'satisfied':'unresolved',r=right.supports.length?'satisfied':'unresolved';
 const parts=[[l,r,both],[l,'blocked',x-both],['blocked',r,y-both],['blocked','blocked',total-x-y+both]];
 if(parts.some(p=>p[2]<0n)||parts.reduce((n,p)=>n+p[2],0n)!==total)throw Error('temporal paired partition mismatch');
 for(const [i,j,n] of parts)cells[i][j]=n.toString();
 for(const k of ['satisfied','blocked','unresolved']){
 if(Object.values(cells[k]).reduce((n,v)=>n+BigInt(v),0n)!==BigInt(a[k])*pow(ids.length-left.variables.length))throw Error('temporal left marginal mismatch');
 if(Object.values(cells).reduce((n,v)=>n+BigInt(v[k]),0n)!==BigInt(b[k])*pow(ids.length-right.variables.length))throw Error('temporal right marginal mismatch');
 }
 return {...base,status:'exact',cells};
}
// Same candidate and same target only. Temporal slots are not identities
// across dates; compare through the server-owned session.
export function compareFormationLayerCandidates(before,after,{complete=true,limit=4096}={}){
 if(before.candidateId!==after.candidateId||!Number.isInteger(limit)||limit<1)throw Error('formation layer comparison scope mismatch');
 const old=new Map(before.routes.map(r=>[r.id,r])),next=new Map(after.routes.map(r=>[r.id,r]));
 const added=after.routes.filter(r=>!old.has(r.id)),removed=before.routes.filter(r=>!next.has(r.id));
 const shared=after.routes.filter(r=>old.has(r.id));
 const changes=shared.flatMap(r=>{
 const b=old.get(r.id);
 if(b.kind!==r.kind||b.ruleId!==r.ruleId||JSON.stringify(Object.entries(b.roles).sort())!==JSON.stringify(Object.entries(r.roles).sort())||JSON.stringify(b.threatRouteIds.slice().sort())!==JSON.stringify(r.threatRouteIds.slice().sort()))throw Error('shared route identity mismatch');
 return b.grounded!==r.grounded?[{routeId:r.id,kind:r.kind,fromGrounded:b.grounded,toGrounded:r.grounded,actualEffect:null}]:[];
 });
 const basisChanges=shared.flatMap(r=>{
 const b=old.get(r.id),from=b.groundingBasis??null,to=r.groundingBasis??null;
 const fromStates=unique(b.sourceStateDiversity??[]).sort(),toStates=unique(r.sourceStateDiversity??[]).sort();
 return from!==to||JSON.stringify(fromStates)!==JSON.stringify(toStates)?[{routeId:r.id,fromBasis:from,toBasis:to,fromStates,toStates,actualEffect:null}]:[];
 });
 const summarize=r=>({routeId:r.id,kind:r.kind,ruleId:r.ruleId,roles:r.roles,grounded:r.grounded,actualEffect:null});
 const threatChanges=after.threats.flatMap(t=>{
 const b=before.threats.find(x=>x.threatRouteId===t.threatRouteId);
 const a=diff(t.groundedRescueRouteIds,b?.groundedRescueRouteIds??[]),d=diff(b?.groundedRescueRouteIds??[],t.groundedRescueRouteIds);
 const addedRescueIds=diff(t.rescueRouteIds,b?.rescueRouteIds??[]),removedRescueIds=diff(b?.rescueRouteIds??[],t.rescueRouteIds);
 return !b||a.length||d.length||addedRescueIds.length||removedRescueIds.length?[{threatRouteId:t.threatRouteId,newThreat:!b,gainedGroundedRescueIds:a,lostGroundedRescueIds:d,addedRescueIds,removedRescueIds,actualResolution:null}]:[];
 });
 return {addedRoutes:added.map(summarize),removedRoutes:removed.map(summarize),sharedRouteCount:shared.length,groundingChanges:changes,basisChanges,threatChanges,removedThreatIds:before.threats.filter(t=>!after.threats.some(x=>x.threatRouteId===t.threatRouteId)).map(t=>t.threatRouteId),paired:complete?modelPair(buildConditionalFormation(before),buildConditionalFormation(after),limit):null,actualFormation:null,actualFavorability:null};
}
