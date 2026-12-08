import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {analyzeClimateUsefulElementV5,CLIMATE_V5_VERSION} from '../climate/requirement-review.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
// Structural mask of exact visible suppliers, not a counterfactual chart.
// Keep baseline groups and conditional alternatives separate.
export function observeSourceSeasonalContacts(input,shared=null){
 const b=shared?.prepared??prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true});
 const base={version:'source-seasonal-contact-v1-research',selectionAuthority:false,actualInterference:null,limitations:['literal-supply-not-adequacy','mask-not-actual-loss','hidden-not-visible-substitute','conditional-alternatives-not-activated','anchor-options-not-joint','no-doctrine-precedence']};
 if(input.birthBasis!=='verified-chart'||!b.saju.pillars.hour)return {...base,status:'restricted',groups:[],routes:[]};
 const c=shared?.climate??analyzeClimateUsefulElementV5({saju:b.saju,birth:b.birth,birthBasis:input.birthBasis,policy:CLIMATE_V5_VERSION}),p=c.evidence.sourceProfile;
 if(!p)return {...base,status:'source-unavailable',groups:[],routes:[]};
 const actors=(shared?.force??analyzeStemForceEvidence({saju:b.saju})).occurrences;
 const group=(id,stems,condition)=>({id,condition,conditionResolved:condition===null?null:false,requirements:[...new Set(stems)].map(stem=>({stem,visibleIds:actors.filter(a=>a.layer==='visible'&&!a.dayReference&&a.stem===stem).map(a=>a.id),hiddenIds:actors.filter(a=>a.layer==='hidden'&&a.stem===stem).map(a=>a.id)})),effectiveSupply:null});
 const groups=[...p.groups.map((g,i)=>group('baseline:'+i,g.map(s=>s.stem),null)),...p.alternatives.flatMap((a,i)=>(a.groups??[a.stems]).map((g,j)=>group('alternative:'+i+':'+j,g,a.when)))];
 const routes=(b.bundle.compoundEvidence?.reviews??[]).filter(q=>q.status!=='out-of-scope').flatMap(q=>q.rules.flatMap(rule=>rule.witnesses.map(w=>{
  const contexts=[{scope:'mandatory',anchorId:null,edges:w.edges},...(w.anchorBindings??[]).filter(a=>a.edge).map(a=>({scope:'anchor-alternative',anchorId:a.anchorId,edges:[...w.edges,a.edge]}))].map(ctx=>{
   const affected=new Set(ctx.edges.flatMap(e=>e.kind==='control'?[e.to]:e.kind==='combine'?[e.from,e.to]:[]));
   const groupsReview=groups.map(g=>{
    const requirements=g.requirements.map(s=>({stem:s.stem,contactedIds:s.visibleIds.filter(id=>affected.has(id)),remainingIds:s.visibleIds.filter(id=>!affected.has(id)),hiddenIds:s.hiddenIds}));
    const before=g.requirements.every(s=>s.visibleIds.length>0),after=requirements.every(s=>s.remainingIds.length>0);
    return {groupId:g.id,requirements,allExactVisibleBefore:before,allExactVisibleAfterMask:after,completeGroupLostUnderMask:before&&!after,effective:null};
   });
   return {...ctx,groups:groupsReview.filter(g=>g.requirements.some(s=>s.contactedIds.length)),actualImpact:null};
  });
  return {candidateId:q.candidateId,ruleId:rule.id,witnessId:w.id,kind:rule.kind,contexts,effective:null};
 })));
 return {...base,status:'diagnostic',sourceId:p.sourceId,groups,routes};
}
