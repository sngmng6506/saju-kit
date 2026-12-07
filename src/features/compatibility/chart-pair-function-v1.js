import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {getSaju} from '../../core/calendar.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {projectChartPairNetwork} from './chart-pair-network-v1.js';
export const CHART_PAIR_FUNCTION_VERSION='chart-pair-function-v1-preview';
const sides=['left','right'];
const other=s=>s==='left'?'right':'left';
export function analyzeChartPairFunction(input){
 if(!input||input.policy!==CHART_PAIR_FUNCTION_VERSION||sides.some(s=>!input[s]?.birth||!['verified-chart','provisional-chart'].includes(input[s].birthBasis)))throw new SajuError('chart-pair-input','두 명식의 출생 정보와 분석 정책을 확인해 주세요.');
 const restricted=sides.some(s=>input[s].birthBasis==='provisional-chart');
 const bundles=restricted?null:Object.fromEntries(sides.map(s=>[s,buildChartKnowledge({birth:input[s].birth,birthBasis:input[s].birthBasis,policy:CHART_KNOWLEDGE_VERSION})]));
 const charts=Object.fromEntries(sides.map(s=>[s,bundles?.[s].saju??getSaju(input[s].birth)]));
 return projectChartPairFunction(projectChartPairNetwork(charts,input),bundles);
}
export function projectChartPairFunction(result,bundles){
 const base={...result,version:CHART_PAIR_FUNCTION_VERSION,limitations:[...result.limitations,'other-chart-element-match-not-role-supply','own-judgment-retained','no-cross-chart-useful-selection','candidate-specific-evidence-not-merged','no-compatibility-ranking']};
 if(result.status==='restricted')return {...base,functional:null};
 const g=result.network,nodeByActor=new Map(g.nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const functional=Object.fromEntries(sides.map(side=>{
  const k=bundles[side].knowledge,u=k.usefulRoleKnowledge;
  const meta={side,sourceSide:other(side),judgmentStatus:k.status,profile:structuredClone(k.profile),scope:u.scope,actualImpact:null};
  if(u.scope==='restricted')return [side,{...meta,elementMatches:[],roleInteractions:[],unresolvedRoleIds:[]}];
  const own=result.actors.filter(a=>a.side===side),external=result.actors.filter(a=>a.side===other(side));
  const elementMatches=u.elements.map(e=>({element:e.element,directions:[...e.directions],positiveRouteEvidence:structuredClone(e.positiveRouteEvidence),negativeRouteEvidence:structuredClone(e.negativeRouteEvidence),specialRole:structuredClone(e.specialRole),otherActorIds:external.filter(a=>a.element===e.element).map(a=>a.id),effective:null}));
  const roles=k.tenGodKnowledge.tenGods.flatMap(t=>t.occurrences),roleInteractions=[],unresolvedRoleIds=[];
  for(const role of roles.filter(r=>r.actorId===u.assistant?.preferredActorId||!['unassigned','partial','alternative-only'].includes(r.stance))){
   // Match by native identity first; verify exact stem, position and layer.
   const a=own.find(a=>a.id===side+':'+role.actorId&&a.stem===role.stem&&a.position===role.position&&a.layer===role.layer);
   if(!a){unresolvedRoleIds.push(role.actorId);continue;}
   const node=nodeByActor.get(a.id);
   roleInteractions.push({actorId:a.id,nativeRoleId:role.actorId,stance:role.stance,preferredAssistant:role.actorId===u.assistant?.preferredActorId,evidence:structuredClone(role.evidence),specialRole:structuredClone(role.specialRole),relations:external.map(b=>{
    const n=nodeByActor.get(b.id);
    return {otherActorId:b.id,elementRelation:elementRelation(a.element,b.element),exactStemMatch:a.stem===b.stem,edgeIds:g.crossEdges.filter(e=>(e.from===node&&e.to===n)||(e.from===n&&e.to===node)).map(e=>e.id),effective:null};
   }),effective:null});
  }
  return [side,{...meta,elementMatches,roleInteractions,unresolvedRoleIds}];
 }));
 return {...base,functional};
}
