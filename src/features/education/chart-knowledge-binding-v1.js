// Exact catalog binding of existing natal evidence. No traversal-based inference.
import {getKnowledgeGraph} from './knowledge-graph-v1.js';
import {INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from '../service/interpretation-synthesis-service-v1.js';
import {FOCUSED_EXPLANATION_VERSION} from '../service/focused-explanation-v1.js';
import {SajuError} from '../../core/error.js';
export const CHART_KNOWLEDGE_BINDING_VERSION='chart-knowledge-binding-v1-preview';
export function bindChartKnowledge(packet){
 const focused=packet?.version===FOCUSED_EXPLANATION_VERSION;
 if(!focused&&packet?.version!==INTERPRETATION_SYNTHESIS_SERVICE_VERSION)throw new SajuError('knowledge-binding-version','지원하는 해석 결과가 필요합니다.');
 const core=focused?packet.core:packet;
 if(!['restricted','ordinary','special','family-unresolved'].includes(packet.status)||!core||!['units','routes','objectives','actors'].every(k=>Array.isArray(core[k])))throw new SajuError('knowledge-binding-packet','해석 결과 구조를 확인해 주세요.');
 const base={version:CHART_KNOWLEDGE_BINDING_VERSION,sourceVersion:packet.version,status:packet.status,scope:'natal-catalog-binding',selectionAuthority:false,empiricallyValidated:false,limitations:['caller-supplied-packet-not-authenticated','exact-id-lookup-not-new-judgment','unmapped-not-absent','no-transitive-inference','natal-only','route-state-not-efficacy']};
 if(packet.status==='restricted')return {...base,nodes:[],bindings:[],unmapped:[]};
 const graph=getKnowledgeGraph(),index=new Map(graph.nodes.map(n=>[n.key,n])),nodes=new Map(),bindings=[],unmapped=[];
 const add=(kind,id,evidenceKind,evidenceId,state=null)=>{
  if(typeof id!=='string'||typeof evidenceId!=='string')return;
  const key=JSON.stringify([kind,id]),n=index.get(key);
  const b={kind,id,evidenceKind,evidenceId,state,actualEffect:null};
  if(!n){unmapped.push(b);return;}
  nodes.set(key,n);bindings.push({...b,nodeKey:key});
 };
 for(const a of core.actors)add('ten-god',a.tenGod,'actor',a.actorId,a.stance??null);
 for(const u of core.units)add('pattern',u.family,'candidate',u.candidateId);
 for(const r of core.routes)add('mechanism',r.ruleId,'route',r.id,r.state??null);
 for(const o of core.objectives)add('objective',o.mechanism,'objective',o.id,o.priority??null);
 if(packet.status==='special'&&core.special)add('pattern',core.special.family,'special-family',core.special.family);
 return {...base,nodes:[...nodes.values()],bindings,unmapped};
}
