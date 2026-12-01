import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const unique=xs=>Array.isArray(xs)&&Array.from(xs).every(valid)&&new Set(xs).size===xs.length;
const sameIds=(a,b)=>unique(a)&&unique(b)&&a.length===b.length&&a.every(id=>b.includes(id));
const index=xs=>Array.isArray(xs)&&Array.from(xs).every(a=>a&&valid(a.edgeId))&&new Set(xs.map(a=>a.edgeId)).size===xs.length?new Map(xs.map(a=>[a.edgeId,a])):null;

// One scenario, disjoint owner namespaces, one validated assumption inventory.
export function partitionGenerationPremises({sourceId,premises,generationIds,resourceIds}={}){
 const bad=reason=>({status:'invalid-evidence',reason});
 if(!unique(generationIds)||!unique(resourceIds)||generationIds.some(id=>resourceIds.includes(id)))return bad('premise-inventory');
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:new Set([...generationIds,...resourceIds])});
 if(bound.status!=='bound')return bound;
 const provided=bound.providedIds.map(bound.read);
 return {status:'bound',sourceId,providedPremiseIds:bound.providedIds,
  generationPremises:provided.filter(p=>generationIds.includes(p.id)),
  resourcePremises:provided.filter(p=>resourceIds.includes(p.id))};
}

// Compose only reports from the two owners within this scenario.
// A conjunction is a model screen, not a causal claim about actual supply.
export function composeGenerationScenario({completeHour,edgeIds,partition,generation,resource}={}){
 const base={version:'generation-integrated-scenario-v1',decisionAuthority:false,actualSupply:null,actualReception:null,actualBenefit:null,allocation:null};
 const bad=reason=>({...base,status:'invalid-evidence',reason,actions:[]});
 const expected=completeHour?'diagnostic':'partial';
 if(typeof completeHour!=='boolean'||!unique(edgeIds)||partition?.status!=='bound'||!valid(partition.sourceId)||!Array.isArray(partition.generationPremises)||!Array.isArray(partition.resourcePremises))return bad('scope');
 if(!sameIds(partition.providedPremiseIds,[...partition.generationPremises,...partition.resourcePremises].map(p=>p?.id)))return bad('premise-partition');
 for(const [r,ps] of [[generation,partition.generationPremises],[resource,partition.resourcePremises]]){
  if(r?.status!==expected||r.completeHour!==completeHour||r.sourceId!==partition.sourceId||r.decisionAuthority!==false||r.actualSupply!==null||r.allocation!==null||!sameIds(r.providedPremiseIds,ps.map(p=>p.id)))return bad('owner-scope');
 }
 if(generation.actualReception!==null||generation.actualBenefit!==null||typeof resource.pathCoverageComplete!=='boolean'||!['diagnostic','partial','unavailable'].includes(resource.pathStatus)||resource.pathCoverageComplete!==(resource.pathStatus==='diagnostic')||(!completeHour?resource.pathStatus!=='partial':resource.pathStatus==='partial'))return bad('owner-coverage');
 const gs=index(generation.actions),rs=index(resource.actions);
 if(!gs||!rs||!sameIds([...gs.keys()],edgeIds)||!sameIds([...rs.keys()],edgeIds))return bad('edge-coverage');
 const actions=[];
 for(const edgeId of edgeIds){
  const g=gs.get(edgeId),r=rs.get(edgeId),path=r.throughEdgeAccess?.state,reception=g.capacity?.receptionState;
  if([g,r].some(a=>a.decisionAuthority!==false||a.actualSupply!==null||a.actualReception!==null)||g.actualBenefit!==null||r.allocation!==null||!signedStates.includes(path)||!signedStates.includes(reception)||r.pathStatus!==resource.pathStatus||!['local-link-observed','outside-local-network'].includes(r.edgeCoverage)||typeof g.clearanceConflict!=='boolean'||typeof g.sourcePreservationConcern!=='boolean'||!['partial','conflicting','adverse-source-condition','opposed','supported-under-assumptions','unresolved'].includes(g.readiness))return bad('edge-contract');
  if(!completeHour&&(path!=='unresolved'||reception!=='unresolved'||g.readiness!=='partial'||g.clearanceConflict||g.sourcePreservationConcern)||(!resource.pathCoverageComplete||r.edgeCoverage==='outside-local-network')&&path!=='unresolved')return bad('scope-promotion');
  const conjunction=completeHour?signedAll([path,reception]):'unresolved';
  // Keep conflict and adverse textual conditions visible even if a different
  // conjunct is missing. Do not translate an undercut into failed actual flow.
  const readiness=!completeHour?'partial':g.clearanceConflict||g.readiness==='conflicting'||path==='conflicting'||reception==='conflicting'?'conflicting':g.readiness==='adverse-source-condition'?'adverse-source-condition':g.readiness==='opposed'||conjunction==='opposed'?'opposed-under-assumptions':g.readiness==='supported-under-assumptions'&&conjunction==='supported'?'supported-under-assumptions':'unresolved';
  actions.push({edgeId,resourceState:path,receptionState:reception,conjunction,readiness,edgeCoverage:r.edgeCoverage,pathStatus:r.pathStatus,clearanceConflict:g.clearanceConflict,sourcePreservationConcern:g.sourcePreservationConcern,actualSupply:null,actualReception:null,actualBenefit:null,allocation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour,sourceId:partition.sourceId,providedPremiseIds:partition.providedPremiseIds,pathStatus:resource.pathStatus,pathCoverageComplete:resource.pathCoverageComplete,actions,scope:'single-conditional-scenario-not-actual-effect'};
}
