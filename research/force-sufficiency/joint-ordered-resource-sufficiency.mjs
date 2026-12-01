import {reviewSymbolicResourceSufficiency} from './symbolic-resource-sufficiency.mjs';
import {reviewOrderEntailment} from './order-cone-entailment.mjs';
import {reviewJointHomogeneousFeasibility} from './joint-homogeneous-feasibility.mjs';
export function reviewJointOrderedResourceSufficiency(input){
 const base={version:'joint-ordered-resource-sufficiency-v1',decisionAuthority:false,actualForce:null,actualSufficiency:null};
 const fail=(status,reason)=>({...base,status,reason,classification:'unresolved',existence:null,counterexample:null});
 const s=reviewSymbolicResourceSufficiency(input);if(s.status!=='diagnostic')return fail(s.status,s.reason);
 const variables=[...input.supplies,...input.demands],orders=input.orders;
 const domain=reviewOrderEntailment({variables,orders,terms:[]});if(domain.status!=='diagnostic')return fail(domain.status,domain.reason);
 const terms=o=>[...o.supplyIds.map(id=>({id,coefficient:1})),...o.demandIds.map(id=>({id,coefficient:-1}))];
 if(s.knownTopology.obligations.length*2**variables.length>2000000)return fail('unavailable','order-enumeration-budget');
 const checks=s.knownTopology.obligations.map(o=>({obligation:o,proof:reviewOrderEntailment({variables,orders,terms:terms(o)})}));
 if(checks.some(x=>x.proof.status!=='diagnostic'))return fail('unavailable','order-proof');
 const bad=checks.find(x=>x.proof.violatingWitness!==null);
 if(!bad)return {...base,status:'diagnostic',reason:null,classification:'feasible-in-all-modeled-scenarios',existence:{kind:'universal-implication',feasible:true},counterexample:null,knownChecks:checks};
 const existence=reviewJointHomogeneousFeasibility({variables,orders,constraints:s.possibleTopology.obligations.map((o,i)=>({id:'hall:'+i,strict:false,terms:terms(o)}))});
 const counterexample={values:bad.proof.violatingWitness.values,failedObligation:bad.obligation,routeCompletion:'known-routes-only'};
 const classification=existence.status!=='diagnostic'?'not-guaranteed-existence-unresolved':existence.feasible?'scenario-dependent':'infeasible-in-all-modeled-scenarios';
 return {...base,status:existence.status==='diagnostic'?'diagnostic':'partial',reason:existence.reason,classification,existence,counterexample,knownChecks:checks,
 limitations:['independent-route-gates','explicit-order-assumptions','single-hop-resource-model','no-natal-force-inference']};
}
