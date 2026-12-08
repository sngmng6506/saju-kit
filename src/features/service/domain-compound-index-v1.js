// Domain index over the same V29 compound envelope; no filtering of a joint plan.
import {interpretDomainRoute} from '../interpretation/domain-route-context-v1.js';
export function projectDomainCompound({packet,compound}){
 const base={scope:'natal-selected-ordinary-candidates',selectionAuthority:false,actualOutcome:null,limitations:['editorial-topic-associations','cross-domain-context-not-independent-plans','observed-mask-not-actual-loss','no-new-judgment']};
 if(packet.status!=='ordinary')return {...base,status:'out-of-scope',candidates:[]};
 const candidates=compound.candidates.map(c=>{
  const routes=packet.routes.filter(r=>r.candidateId===c.candidateId).map(r=>{const mapped=interpretDomainRoute(r);if(!mapped)throw Error('missing domain context: '+r.ruleId);return mapped;});
  const index=new Map(routes.map(r=>[r.routeId,r]));
  if(index.size!==routes.length)throw Error('duplicate route identity');
  const domains={};
  const attach=(kind,id,refs)=>{
   const links=new Set();
   for(const ref of refs){const r=index.get(ref?.routeId);if(!r||r.state!==ref.state)throw Error('compound domain route mismatch');for(const d of r.domains)links.add(d);}
   for(const d of links){const entry=domains[d]??={routeIds:[],dependencies:[],pairDependencies:[],observedPlans:[],supportedPlans:[]};entry[kind].push(id);}
  };
  for(const r of routes)attach('routeIds',r.routeId,[r]);
  c.dependencies.forEach((x,i)=>attach('dependencies',i,[...x.supportLosses.flatMap(g=>g.lost),...x.recoveryLosses.flatMap(g=>[g.threat,...g.lost])]));
  c.pairDependencies.forEach((x,i)=>attach('pairDependencies',i,x.groups.flatMap(g=>[...g.routes,...(g.kind==='recovery'?[g.threat]:[])])));
  for(const [mode,field] of [['observed','observedPlans'],['supportedOnly','supportedPlans']]) (c.allocation[mode]?.frontier??[]).forEach((p,i)=>attach(field,i,[p.support,...p.rescues].map(j=>c.routeDictionary[j])));
  return {candidateId:c.candidateId,routes,domains,effective:null};
 });
 return {...base,status:'diagnostic',candidates};
}
