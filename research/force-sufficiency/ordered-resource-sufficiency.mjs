import {reviewOrderEntailment} from './order-cone-entailment.mjs';
import {reviewSymbolicResourceSufficiency} from './symbolic-resource-sufficiency.mjs';
export function reviewOrderedResourceSufficiency(input){
 const base={version:'ordered-resource-sufficiency-v1',decisionAuthority:false,actualForce:null,actualSufficiency:null};
 const fail=(status,reason)=>({...base,status,reason,classification:'unresolved',known:null,possible:null});
 const symbolic=reviewSymbolicResourceSufficiency(input);
 if(symbolic.status!=='diagnostic')return fail(symbolic.status,symbolic.reason);
 const variables=[...input.supplies,...input.demands],orders=input.orders;
 // Global variable identity is stricter than H8-2's separate namespaces.
 const domain=reviewOrderEntailment({variables,orders,terms:[]});
 if(domain.status!=='diagnostic')return fail(domain.status,domain.reason);
 const count=symbolic.knownTopology.obligations.length+symbolic.possibleTopology.obligations.length;
 if(count*(2**variables.length)>2000000)return fail('unavailable','joint-enumeration-budget');
 const assess=obs=>obs.map(o=>({...o,proof:reviewOrderEntailment({variables,orders,terms:[...o.supplyIds.map(id=>({id,coefficient:1})),...o.demandIds.map(id=>({id,coefficient:-1}))]})}));
 const known=assess(symbolic.knownTopology.obligations),possible=assess(symbolic.possibleTopology.obligations);
 if([...known,...possible].some(o=>o.proof.status!=='diagnostic'))return fail('unavailable','obligation-proof');
 const universal=known.every(o=>o.proof.classification==='entailed');
 const impossible=possible.find(o=>o.proof.classification==='refuted');
 const bad=known.find(o=>o.proof.violatingWitness!==null);
 // Exact universal feasibility and sound individual-cut refutation.
 // Existence of a COMMON satisfying point is not implied by each cut
 // being satisfiable separately. Search witnesses, not independent votes.
 const satisfies=(v,obs)=>obs.every(o=>o.supplyIds.reduce((s,id)=>s+v[id],0)>=o.demandIds.reduce((s,id)=>s+v[id],0));
 const witnesses=[domain.satisfyingWitness,...possible.map(o=>o.proof.satisfyingWitness)].filter(Boolean);
 const good=witnesses.find(w=>satisfies(w.values,possible))??null;
 const classification=universal?'feasible-in-all-modeled-scenarios':impossible?'infeasible-in-all-modeled-scenarios':good&&bad?'scenario-dependent':'not-guaranteed-existence-unresolved';
 return {...base,status:'diagnostic',reason:null,classification,known,possible,
  feasibleWitness:good?{values:good.values,routeCompletion:'all-possible-routes'}:null,
  infeasibleWitness:bad?{values:bad.proof.violatingWitness.values,routeCompletion:'known-routes-only',failedDemandIds:bad.demandIds}:null,
  impossibleCut:impossible?{demandIds:impossible.demandIds,supplyIds:impossible.supplyIds}:null,
  limitations:['joint-existence-search-incomplete','universal-entailment-exact-under-model','individual-cut-refutation-sound-not-complete','no-actual-effect']};
}
