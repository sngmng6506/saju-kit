import {SajuError} from '../../core/error.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from './chart-knowledge-v12.js';
import {projectInterpretationUnits} from './interpretation-units-v1.js';
import {projectInterpretationConflict} from './interpretation-conflict-v1.js';
import {projectInterpretationMethods} from './interpretation-methods-v1.js';
import {projectAuxiliaryFunction} from '../auxiliary/auxiliary-function-v1.js';
export const INTERPRETATION_PRIORITY_VERSION='interpretation-priority-v1-preview';
const unique=xs=>[...new Set(xs)];
export function analyzeInterpretationPriority(input){
 if(!input||input.policy!==INTERPRETATION_PRIORITY_VERSION||input.target!==undefined)throw new SajuError('interpretation-priority-input','원국 해석 우선순위 정책을 확인해 주세요.');
 const b=buildChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true});
 const u=projectInterpretationMethods(projectInterpretationConflict(projectInterpretationUnits(b.knowledge)),b.methodEvidence);
 return projectInterpretationPriority(u,projectAuxiliaryFunction(b,input));
}
// Presentation precedence is not a new doctrine or a ranking of witnesses.
export function projectInterpretationPriority(u,a){
 const base={...u,version:INTERPRETATION_PRIORITY_VERSION,limitations:[...u.limitations,'presentation-order-not-effect-ranking','auxiliary-context-not-priority-evidence','incomparable-items-not-ranked']};
 if(u.status==='restricted')return {...base,priority:{status:'restricted',sections:[],withinSectionOrder:null},auxiliary:null};
 const actorIds=new Set(u.actors.map(x=>x.actorId));
 const roles=new Map(a.roles.filter(r=>actorIds.has(r.actorId)).map(r=>[r.actorId,r]));
 const routeRefs=u.routes.map(r=>r.id);
 const preferred=u.objectives.filter(o=>o.priority==='preferred-interpretation').map(o=>o.id);
 const local=u.objectives.filter(o=>o.priority==='candidate-local-preference').map(o=>o.id);
 const alternatives=u.objectives.filter(o=>o.priority==='conditional-alternative').map(o=>o.id);
 const sections=[
  {id:'native-judgment',basis:'existing-judgment',fields:['judgment','special','alternatives']},
  {id:'functional-objectives',basis:'native-preference-labels',preferredObjectiveIds:preferred,candidateLocalObjectiveIds:local,alternativeObjectiveIds:alternatives},
  {id:'structural-evidence',basis:'candidate-local-witnesses',unitIds:u.units.map(x=>x.id),routeIds:routeRefs,includesCounterevidence:true},
  {id:'review-conditions',basis:'unresolved-dependencies',fields:['conflictReview','conditions','methodReview']},
  {id:'occurrence-context',basis:'native-role-observations',actorIds:[...actorIds]},
  {id:'auxiliary-context',basis:'secondary-symbolic-context',field:'auxiliary'}
 ];
 const c=a.context;
 const links=c.links.map(l=>{
  const actorIds=unique(l.actorIds.filter(id=>roles.has(id)));
  const coLocatedActorIds=unique(l.coLocatedActorIds.filter(id=>roles.has(id)));
  const contextRouteIds=u.routes.filter(r=>Object.values(r.participants??{}).some(p=>actorIds.includes(p?.id))).map(r=>r.id);
  const contextObjectiveIds=u.objectives.filter(o=>o.actorIds.some(id=>actorIds.includes(id))).map(o=>o.id);
  return {...l,actorIds,coLocatedActorIds,contextRouteIds,contextObjectiveIds,priorityEffect:null};
 });
 const auxiliary={status:a.status,scope:a.scope,actors:c.actors,palaces:c.palaces,lifeStages:c.stages,shinsal:c.shinsal,kinship:c.kinship,links,unresolvedRoleIds:a.unresolvedRoleIds,limitations:[...c.limitations,...a.limitations]};
 // Do not sort by star counts, witness counts, or number of methods.
 return {...base,priority:{status:preferred.length?'native-preference-present':'no-explicit-objective-preference',sections,withinSectionOrder:null,methodOrder:null,selectionAuthority:false},auxiliary};
}
