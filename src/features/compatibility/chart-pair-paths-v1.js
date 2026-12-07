import {analyzeChartPairFunction,CHART_PAIR_FUNCTION_VERSION} from './chart-pair-function-v1.js';
import {SajuError} from '../../core/error.js';
export const CHART_PAIR_PATHS_VERSION='chart-pair-paths-v1-preview';
const sides=['left','right'];
export function projectChartPairPaths(result){
 const base={...result,version:CHART_PAIR_PATHS_VERSION,limitations:[...result.limitations,'mixed-path-not-confirmed-rescue','cross-chart-protection-not-natal-formation','no-path-efficacy-or-net-benefit','role-link-is-node-level-not-exact-rule-binding']};
 if(!result.network)return {...base,pathAnalysis:null};
 const g=result.network,nodes=new Map(g.nodes.map(n=>[n.id,n])),edges=[...g.ownEdgeLinks,...g.crossEdges];
 const incoming=new Map(g.nodes.map(n=>[n.id,[]])),byEdge=new Map();
 for(const e of edges){incoming.get(e.to).push(e);byEdge.set(JSON.stringify([e.from,e.to,e.type]),e);}
 const nodeByActor=new Map(g.nodes.flatMap(n=>n.actorIds.map(id=>[id,n.id])));
 const paths=[],targets=[];
 for(const side of sides){
  const roles=result.functional[side].roleInteractions;
  const targetIds=new Set([...g.anchors.filter(a=>a.side===side).map(a=>a.nodeId),...roles.map(r=>nodeByActor.get(r.actorId)).filter(Boolean)]);
  for(const target of targetIds){
   const threats=incoming.get(target).filter(e=>e.type==='control');
   const ownThreats=threats.filter(e=>nodes.get(e.from).side===side),crossThreats=threats.filter(e=>nodes.get(e.from).side!==side);
   const localPaths=[];
   const add=(kind,helper,threat,es)=>{
    if(new Set([helper,threat,target].map(id=>nodes.get(id).physicalSlot)).size!==3)return;
    if([helper,threat].every(id=>nodes.get(id).side===side))return;
    const row={id:JSON.stringify([kind,helper,threat,target]),kind,target,helper,threat,targetSide:side,helperSide:nodes.get(helper).side,threatSide:nodes.get(threat).side,edgeIds:es.map(e=>e.id),crossEdgeIds:es.filter(e=>e.fromSide!==undefined).map(e=>e.id),threatOrigin:nodes.get(threat).side===side?'own-chart':'other-chart',effective:null,local:null};
    paths.push(row);localPaths.push(row);
   };
   for(const t of threats){
    for(const h of incoming.get(t.from).filter(e=>e.type==='control'))add('protection',h.from,t.from,[h,t]);
    for(const h of incoming.get(target).filter(e=>e.type==='generate')){
     const first=byEdge.get(JSON.stringify([t.from,h.from,'generate']));
     if(first)add('mediation',h.from,t.from,[first,h,t]);
    }
   }
   targets.push({nodeId:target,side,anchorIds:g.anchors.filter(a=>a.nodeId===target).map(a=>a.anchorId),functionalRoles:roles.filter(r=>nodeByActor.get(r.actorId)===target).map(r=>({actorId:r.actorId,stance:r.stance,preferredAssistant:r.preferredAssistant,evidence:structuredClone(r.evidence)})),ownThreatEdgeIds:ownThreats.map(e=>e.id),crossThreatEdgeIds:crossThreats.map(e=>e.id),ownThreatPathIds:localPaths.filter(p=>p.threatOrigin==='own-chart').map(p=>p.id),crossThreatPathIds:localPaths.filter(p=>p.threatOrigin==='other-chart').map(p=>p.id),effectiveChange:null});
  }
 }
 return {...base,pathAnalysis:{paths,targets,existingPathsInvalidated:null}};
}
export function analyzeChartPairPaths(input){
 if(!input||input.policy!==CHART_PAIR_PATHS_VERSION)throw new SajuError('chart-pair-paths-policy','교차 보호·통관 분석 정책을 명시해 주세요.');
 return projectChartPairPaths(analyzeChartPairFunction({...input,policy:CHART_PAIR_FUNCTION_VERSION}));
}
