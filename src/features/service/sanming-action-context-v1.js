import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {sourceEffectClauses} from '../pattern/outcome-source-effect-policy.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
// Native proof projections, not an additional effect classifier.
export function observeSanmingActionContext(input,shared=null){
 const b=shared?.prepared??prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true});
 const base={version:'sanming-action-context-v1-research',selectionAuthority:false,actualEffect:null,limitations:['source-predicate-not-occurrence-strength','modeled-consequence-not-actual-effect','hidden-contacts-not-native-proof','route-membership-not-net-effect','no-new-source-clause']};
 if(input.birthBasis!=='verified-chart'||!b.saju.pillars.hour)return {...base,status:'restricted',clauses:[],actions:[],routeContexts:[]};
 const pattern=b.bundle.compoundEvidence,m=pattern?.efficacyReview?.mechanismReview;
 if(m?.actionSynthesis?.status!=='diagnostic')return {...base,status:'native-evidence-unavailable',clauses:[],actions:[],routeContexts:[]};
 const clauses=sourceEffectClauses().map(x=>({...x})),actors=new Map((shared?.force??analyzeStemForceEvidence({saju:b.saju})).occurrences.map(a=>[a.id,a]));
 const native=new Map(m.actionSynthesis.actions.map(a=>[a.edgeId,a]));
 const actions=m.groundedSupply.actions.map(e=>{
  const a=actors.get(e.from),z=actors.get(e.to),n=native.get(e.edgeId);
  const defs=clauses.filter(c=>c.kind===e.kind&&c.fromElement===a.element&&c.toElement===z.element);
  return {edgeId:e.edgeId,from:e.from,to:e.to,kind:e.kind,scope:n?'native-visible-proof':'hidden-access-review',clauseRefs:defs.map(c=>c.id),native:n?structuredClone(n):null,actualEffect:null};
 });
 const byEdge=new Map(actions.map(a=>[JSON.stringify([a.from,a.to,a.kind]),a]));
 const routeContexts=pattern.reviews.filter(q=>q.status!=='out-of-scope').flatMap(q=>q.rules.flatMap(r=>r.witnesses.map(w=>{
  const project=(e,scope,anchorId=null)=>{
   const a=byEdge.get(JSON.stringify([e.from,e.to,e.kind]));
   return {from:e.from,to:e.to,kind:e.kind,scope,anchorId,edgeId:a?.edgeId??null,clauseRefs:a?.clauseRefs??[],binding:a?.scope??'outside-literal-occurrence-scope',actualEffect:null};
  };
  return {candidateId:q.candidateId,ruleId:r.id,witnessId:w.id,kind:r.kind,bindings:[...w.edges.map(e=>project(e,'mandatory')),...(w.anchorBindings??[]).filter(a=>a.edge).map(a=>project(a.edge,'anchor-alternative',a.anchorId))],actualEffect:null};
 })));
 return {...base,status:'diagnostic',clauses,actions,routeContexts};
}
