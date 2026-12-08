// Temporal domain projection. Retains complete native evidence.
import {domainMechanismForRule} from '../interpretation/domain-mechanisms-v1.js';
import {editorialDomainLink} from '../interpretation/domain-editorial-links-v1.js';
import {domainExtensionLink} from '../interpretation/domain-extension-knowledge-v1.js';
const key=r=>JSON.stringify([r.candidateId,r.ruleId,r.witnessId,r.threat??null]);
export function projectTemporalDomainContext(packet){
 const base={scope:'selected-ordinary-temporal-context',actualImpact:null,selectionAuthority:false,limitations:['editorial-domain-associations','no-effective-change-inference','joint-witness-not-split']};
 const t=packet.temporal?.knowledge;
 if(packet.status!=='ordinary'||t?.temporalStatus!=='diagnostic'||t.scope!=='conditional-temporal-knowledge')return {...base,status:'out-of-scope',rows:[],domains:{},unmapped:[]};
 const natal=new Map(packet.routes.map(r=>[key(r),r]));
 if(natal.size!==packet.routes.length)throw Error('duplicate natal identity');
 const rows=[],domains={},unmapped=[];
 const add=(r,kind,layers)=>{
  const link=domainMechanismForRule(r.ruleId)??editorialDomainLink(r.ruleId)??domainExtensionLink(r.ruleId);
  const match=kind==='existing'?natal.get(key(r)):null;
  if(kind==='existing'&&(!match||match.state!==r.nativeState))throw Error('native temporal binding');
  const row={kind,layers:[...layers],natalRouteId:match?.id??null,evidence:structuredClone(r),domains:link?.domains??[],actualImpact:null};
  const i=rows.push(row)-1;
  if(!link)unmapped.push(i);
  for(const d of row.domains){const e=domains[d]??={existing:[],single:[],joint:[]};e[kind].push(i);}
 };
 for(const l of t.layers){for(const r of l.existingChanges)add(r,'existing',[l.layer]);for(const r of l.newRoutes)add(r,'single',r.requiredTransitLayers);}
 for(const r of t.jointRoutes)add(r,'joint',r.requiredTransitLayers);
 return {...base,status:'diagnostic',rows,domains,unmapped};
}
