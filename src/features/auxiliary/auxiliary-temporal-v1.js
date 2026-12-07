import {SajuError} from '../../core/error.js';
import {lifeStage} from '../../core/root-dynamics.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {projectReferenceTransit} from '../reference/reference-transit-v1.js';
import {projectAuxiliaryFunction} from './auxiliary-function-v1.js';
export const AUXILIARY_TEMPORAL_VERSION='auxiliary-temporal-v1-preview';
export function analyzeAuxiliaryTemporal(input){
 if(!input||input.policy!==AUXILIARY_TEMPORAL_VERSION||!input.birth||!input.target||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('auxiliary-temporal-input','보조 운세 정책과 출생 정보 및 시점을 확인해 주세요.');
 const bundle=buildChartKnowledge({...input,target:undefined,policy:CHART_KNOWLEDGE_VERSION});
 return projectAuxiliaryTemporal(bundle,input);
}
export function projectAuxiliaryTemporal(bundle,input){
 const natal=projectAuxiliaryFunction(bundle,input);
 const transit=projectReferenceTransit(bundle.saju,input);
 const base={version:AUXILIARY_TEMPORAL_VERSION,status:transit.status,natal,transit,selectionAuthority:false,empiricallyValidated:false,actualImpact:null,limitations:['natal-reference-not-rebased','temporal-star-extension-not-independent-source-validation','day-only-and-pillar-local-rules-excluded','repetition-not-amplification','element-match-not-role-transfer','sampled-target-only']};
 if(transit.status==='unavailable')return {...base,layers:[],stageCells:[],starGroups:[],arrivalRoles:[]};
 const layers=[...(transit.daeun.band?[{id:'daeun',pillar:transit.daeun.band}]:[]),...['seun','wolun','ilun'].map(id=>({id,pillar:transit.calendar[id].pillar}))].map(({id,pillar})=>({id,pillar:{stem:pillar.stem,branch:pillar.branch,text:pillar.text}}));
 const anchors=transit.actors.filter(a=>a.layer==='visible');
 const stageCells=layers.flatMap(l=>anchors.map(a=>({id:JSON.stringify([a.id,l.id]),anchorId:a.id,transitLayer:l.id,canonical:a.position==='day',stage:lifeStage(a.stem,l.pillar.branch),effective:null})));
 // Branch correspondences are projected onto arrivals, not new natal positions.
 // Gongmang is an explicitly labeled extension of the natal day-xun rule.
 const rules=natal.context.shinsal.rules.filter(r=>r.matchField==='branch'&&(r.positions.length===4||r.id==='gongmang'));
 const groups=new Map();
 for(const l of layers)for(const r of rules){
  if(!r.targets.includes(l.pillar.branch))continue;
  const id=JSON.stringify([r.id,l.id,'branch',l.pillar.branch]);
  if(!groups.has(id))groups.set(id,{id,symbol:r.id,transitLayer:l.id,branch:l.pillar.branch,theme:r.theme,description:r.description,ruleKeys:[],natalGroupIds:natal.context.shinsal.targetGroups.filter(g=>g.symbol===r.id).map(g=>g.id),effective:null});
  groups.get(id).ruleKeys.push(r.key);
 }
 const starGroups=[...groups.values()].map(g=>({...g,otherTransitGroupIds:[...groups.values()].filter(h=>h.symbol===g.symbol&&h.id!==g.id).map(h=>h.id),scope:'projected-natal-rule-to-transit'}));
 const u=bundle.knowledge.usefulRoleKnowledge;
 const arrivalRoles=transit.arrivals.map(a=>({arrivalId:a.id,transitLayer:a.transitLayer,canonicalTenGod:a.canonicalTenGod,elementDirections:natal.scope==='restricted'?[]:[...(u.elements.find(e=>e.element===a.element)?.directions??[])],starGroupIds:starGroups.filter(g=>g.transitLayer===a.transitLayer&&a.layer==='hidden').map(g=>g.id),effective:null}));
 return {...base,layers,stageCells,starGroups,arrivalRoles};
}
