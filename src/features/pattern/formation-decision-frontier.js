import {countFormationCompletions} from './formation-supply-scenarios.js';
import {countJointObjective} from './formation-joint-compatibility.js';
const keys=['total','jointSatisfied','formationWithoutObjectives','formationBlocked','formationUnmodeled'];
const decisive=x=>x?.state==='joint-satisfied'||x?.state==='joint-excluded';
const state=q=>q.jointSatisfied===q.total?'joint-satisfied':q.jointSatisfied==='0'&&q.formationUnmodeled==='0'?'joint-excluded':q.formationUnmodeled===q.total?'unmodeled':'unresolved';
// Query depth is a worst-case logical certificate, not the cost or
// probability of observing a real effect. Missing native support is
// never converted into a negative joint result.
export function reviewFormationDecisionFrontier(formula,objectives=[],assumptions=new Map(),{maxStates=1024,maxVisits=32768,perCountLimit=4096}={}){
 if(![maxStates,maxVisits,perCountLimit].every(n=>Number.isInteger(n)&&n>0))throw Error('frontier budget mismatch');
 const baseline=countFormationCompletions(formula,assumptions,true),free=formula.variables.filter(id=>assumptions.get(id)==null),cache=new Map();
 let states=0,visits=0;
 const solve=extra=>{
 const k=JSON.stringify([...extra].sort((a,b)=>a[0].localeCompare(b[0])));
 if(cache.has(k))return cache.get(k);
 if(states>=maxStates)return null;
 states++;
 const a=new Map([...assumptions,...extra]),f=countFormationCompletions(formula,a,true);
 let joint=f.satisfied;
 if(objectives.length&&joint!=='0'){
 const remaining=maxVisits-visits;if(remaining<=0){cache.set(k,null);return null;}
 const q=countJointObjective(formula,objectives,a,Math.min(remaining,perCountLimit));
 visits+=Math.min(remaining,q.visits);
 if(!q.counts){cache.set(k,null);return null;}
 joint=q.counts.satisfied;
 }
 const counts={total:f.total,jointSatisfied:joint,formationWithoutObjectives:(BigInt(f.satisfied)-BigInt(joint)).toString(),formationBlocked:f.blocked,formationUnmodeled:f.unresolved};
 if(keys.some(k=>BigInt(counts[k])<0n)||keys.slice(1).reduce((n,k)=>n+BigInt(counts[k]),0n)!==BigInt(counts.total))throw Error('frontier outcome partition mismatch');
 const row={state:state(counts),counts};cache.set(k,row);return row;
 };
 const partition=(parent,yes,no)=>{
 if(parent&&yes&&no&&keys.some(k=>BigInt(yes.counts[k])+BigInt(no.counts[k])!==BigInt(parent.counts[k])))throw Error('frontier branch partition mismatch');
 };
 const root=solve([]),queries=[];
 const result=(resolution,minimumGuaranteedQueries,complete)=>({baseline,root,resolution,minimumGuaranteedQueries,complete,queries,states,visits,actualFormation:null,actualEffect:null});
 if(!root)return result('budget-exceeded',null,false);
 if(decisive(root))return result('already-decided',0,true);
 if(root.state==='unmodeled')return result('unmodeled-worlds',null,true);
 for(const routeId of free){
 const ifEffective=solve([[routeId,true]]),ifIneffective=solve([[routeId,false]]);
 partition(root,ifEffective,ifIneffective);
 const exact=Boolean(ifEffective&&ifIneffective),onePolarityDecisive=decisive(ifEffective)||decisive(ifIneffective),bothPolaritiesDecisive=decisive(ifEffective)&&decisive(ifIneffective);
 const decisiveCompletionCount=exact?((decisive(ifEffective)?BigInt(ifEffective.counts.total):0n)+(decisive(ifIneffective)?BigInt(ifIneffective.counts.total):0n)).toString():null;
 queries.push({routeId,ifEffective,ifIneffective,onePolarityDecisive,bothPolaritiesDecisive,decisiveCompletionCount,secondStep:null,actualEffect:null});
 }
 const singleExact=queries.every(q=>q.ifEffective&&q.ifIneffective);
 if(queries.some(q=>q.bothPolaritiesDecisive))return result('one-query',1,singleExact);
 // A fully assigned unmodeled completion cannot be turned into a
 // determined result by revealing more of the same Boolean variables.
 if(root.counts.formationUnmodeled!=='0')return result('unmodeled-worlds',null,singleExact);
 if(!singleExact)return result('budget-exceeded',null,false);
 const next=(id,value,parent)=>{
 if(decisive(parent))return {state:'not-needed',routeId:null,ifEffective:null,ifIneffective:null};
 let incomplete=false;
 for(const other of free){
 if(other===id)continue;
 const yes=solve([[id,value],[other,true]]),no=solve([[id,value],[other,false]]);
 partition(parent,yes,no);
 if(!yes||!no){incomplete=true;continue;}
 if(decisive(yes)&&decisive(no))return {state:'query',routeId:other,ifEffective:yes,ifIneffective:no};
 }
 return {state:incomplete?'budget-exceeded':'not-resolvable-with-one',routeId:null,ifEffective:null,ifIneffective:null};
 };
 for(const q of queries){
 const yes=next(q.routeId,true,q.ifEffective),no=next(q.routeId,false,q.ifIneffective);
 const works=x=>x.state==='not-needed'||x.state==='query';
 q.secondStep={ifEffective:yes,ifIneffective:no,guaranteesDecision:works(yes)&&works(no)};
 }
 const complete=queries.every(q=>[q.secondStep.ifEffective,q.secondStep.ifIneffective].every(b=>b.state!=='budget-exceeded'));
 if(queries.some(q=>q.secondStep.guaranteesDecision))return result('two-adaptive-queries',2,complete);
 return result(complete?'more-than-two':'budget-exceeded',null,complete);
}
