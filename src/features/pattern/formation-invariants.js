import {countFormationCompletions} from './formation-supply-scenarios.js';
import {countJointObjective} from './formation-joint-compatibility.js';
const classify=(yes,no)=>yes===null||no===null?'budget-exceeded':yes+no===0n?'no-modeled-formation':no===0n?'required-effective':yes===0n?'required-ineffective':'both-possible';
const row=(yes,no)=>({state:classify(yes,no),effectiveFormationCount:yes===null?null:yes.toString(),ineffectiveFormationCount:no===null?null:no.toString(),actualEffect:null});
export function reviewFormationInvariants(formula,assumptions=new Map(),scenarios=[],{perCountLimit=4096,totalVisitLimit=32768}={}){
 if(scenarios.length>4||new Set(scenarios.map(s=>s.id)).size!==scenarios.length||!Number.isInteger(perCountLimit)||perCountLimit<1||!Number.isInteger(totalVisitLimit)||totalVisitLimit<1)throw Error('invariant scope mismatch');
 const baseline=countFormationCompletions(formula,assumptions,true),baseSat=BigInt(baseline.satisfied),baseRows=new Map();
 for(const id of formula.variables){
 const assigned=assumptions.get(id);
 const yes=baseSat===0n||assigned===false?0n:assigned===true?baseSat:BigInt(countFormationCompletions(formula,new Map([...assumptions,[id,true]]),true).satisfied);
 if(yes>baseSat)throw Error('baseline invariant count mismatch');
 baseRows.set(id,row(yes,baseSat-yes));
 }
 let visits=0;
 const solve=(objectives,a)=>{
 const remaining=totalVisitLimit-visits;
 if(remaining<=0)return null;
 const q=countJointObjective(formula,objectives,a,Math.min(perCountLimit,remaining));
 visits+=Math.min(q.visits,remaining);
 return q.counts;
 };
 const summaries=[],byScenario=new Map();
 for(const s of scenarios){
 const counts=baseSat===0n?null:solve(s.objectives,assumptions);
 const sat=baseSat===0n?0n:counts?BigInt(counts.satisfied):null;
 const summary={id:s.id,state:sat===null?'budget-exceeded':sat===0n?'no-modeled-formation':'nonempty',formationCount:sat===null?null:sat.toString(),fixedMangpaiRoleCompatible:!s.roleConflicts?.length,actualFormation:null};
 summaries.push(summary);
 const rs=new Map();byScenario.set(s.id,rs);
 for(const id of formula.variables){
 let yes=null,no=null;
 if(sat===0n)yes=no=0n;
 else if(sat!==null){
 const b=baseRows.get(id);
 if(b.state==='required-effective'){yes=sat;no=0n;}
 else if(b.state==='required-ineffective'){yes=0n;no=sat;}
 else{
 const q=solve(s.objectives,new Map([...assumptions,[id,true]]));
 if(q){yes=BigInt(q.satisfied);if(yes>sat)throw Error('scenario invariant count mismatch');no=sat-yes;}
 }
 }
 rs.set(id,row(yes,no));
 }
 }
 const nonempty=summaries.filter(s=>s.state==='nonempty'),unknown=summaries.some(s=>s.state==='budget-exceeded');
 const routes=formula.variables.map(routeId=>{
 const baseline=baseRows.get(routeId),scenarioRows=summaries.map(s=>({scenarioId:s.id,...byScenario.get(s.id).get(routeId)}));
 const applicable=scenarioRows.filter(s=>nonempty.some(x=>x.id===s.scenarioId));
 // Common means the UNION of satisfying assignments over the explicitly
 // selected alternatives, not their intersection or a sum of world counts.
 let common=baseline.state;
 if(scenarios.length){
 if(unknown||applicable.some(s=>s.state==='budget-exceeded'))common='budget-exceeded';
 else if(!applicable.length)common='no-modeled-formation';
 else if(applicable.every(s=>s.state==='required-effective'))common='required-effective';
 else if(applicable.every(s=>s.state==='required-ineffective'))common='required-ineffective';
 else common='both-possible';
 }
 const introduced=['required-effective','required-ineffective'].includes(common)&&baseline.state==='both-possible';
 const opposite=applicable.some(s=>s.state==='required-effective')&&applicable.some(s=>s.state==='required-ineffective');
 return {routeId,explicitAssumption:assumptions.get(routeId)??null,baseline,scenarios:scenarioRows,commonState:common,selectionIntroducedInvariant:introduced,oppositeRequiredAcrossAlternatives:opposite,actualEffect:null};
 });
 return {baseline,scenarios:summaries,commonScope:scenarios.length?'union-of-selected-nonempty-formation-sets':'all-baseline-formation-completions',routes,excludedEmptyScenarioIds:summaries.filter(s=>s.state==='no-modeled-formation').map(s=>s.id),incompleteScenarioIds:summaries.filter(s=>s.state==='budget-exceeded').map(s=>s.id),complete:!unknown&&routes.every(r=>r.commonState!=='budget-exceeded'),visits,actualFormation:null};
}
