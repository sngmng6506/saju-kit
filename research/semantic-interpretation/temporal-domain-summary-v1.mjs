import {domainMechanismForRule} from './domain-mechanisms-v1.mjs';

// New route candidates and established-route changes have different
// evidential scope. Keep joint-layer witnesses separate from single layers.
export function projectTemporalDomains(natal,{arrivals,mechanismChanges,newRoutes,specialFormation}){
 if(!arrivals.length)return {};
 const out={};
 for(const [id,d] of Object.entries(natal.domains)){
  const roleSet=new Set(d.themes.map(t=>t.role));
  const layers=arrivals.map(l=>{
   const changes=(mechanismChanges.find(x=>x.layer===l.layer)?.changes??[]).filter(c=>c.domains.includes(id));
   const created=newRoutes.filter(r=>r.requiredTransitLayers.length===1&&r.requiredTransitLayers[0]===l.layer&&domainMechanismForRule(r.ruleId)?.domains.includes(id));
   const special=specialFormation.find(x=>x.layer===l.layer);
   const specialSignals=special?.signals.filter(s=>roleSet.has(s.role))??[];
   const support=changes.some(c=>['support-review','mixed-review'].includes(c.status))||created.some(r=>['support','rescue'].includes(r.kind))||specialSignals.some(s=>s.direction==='maintenance-candidate');
   const pressure=changes.some(c=>['pressure-review','mixed-review'].includes(c.status))||created.some(r=>r.kind==='damage')||specialSignals.some(s=>s.direction==='opposition-candidate');
   const status=support&&pressure?'mixed-review':support?'support-review':pressure?'pressure-review':'context-review';
   return {layer:l.layer,status,existingRoutes:changes.map(c=>({candidateId:c.candidateId,ruleId:c.ruleId,witnessId:c.witnessId,status:c.status})),newRoutes:created.map(r=>({candidateId:r.candidateId,ruleId:r.ruleId,witnessId:r.witnessId,kind:r.kind,novelty:r.novelty})),specialSignals:structuredClone(specialSignals),actualOutcome:null};
  });
  const jointRoutes=newRoutes.filter(r=>r.requiredTransitLayers.length>1&&domainMechanismForRule(r.ruleId)?.domains.includes(id)).map(r=>({candidateId:r.candidateId,ruleId:r.ruleId,witnessId:r.witnessId,kind:r.kind,novelty:r.novelty,requiredTransitLayers:[...r.requiredTransitLayers]}));
  out[id]={scope:d.scope,layers,jointRoutes,actualOutcome:null};
 }
 return out;
}
