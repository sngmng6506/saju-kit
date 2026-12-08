import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
import {analyzeClimateUsefulElementV5,CLIMATE_V5_VERSION} from '../../src/features/climate/requirement-review.js';
import {sourceEffectClauses} from '../../src/features/pattern/outcome-source-effect-policy.js';
import {reviewFormationScope} from '../../src/features/interpretation/formation-scope-v1.js';
import {PATTERN_SOURCES} from '../../src/features/pattern/candidate-source.js';
// Existing source-scoped modules, not reconstructed complete schools.
// Keep engineering hypotheses distinct from literal source requirements.
export function observeSourceViews(input){
 const b=prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureMethods:true,captureCompound:true});
 const p=b.knowledge.judgment,pattern=b.bundle.compoundEvidence;
 const base={version:'source-view-audit-v1-research',status:b.knowledge.status,selectionAuthority:false,actualOutcome:null,limitations:['source-view-not-complete-school','no-doctrine-vote','no-source-winner','no-new-classical-text-verification','distinct-propositions-not-disagreement']};
 const unavailable=['partial','unavailable','provisional'].includes(b.knowledge.status)||p.formation.ordinaryApplicability==='unavailable';
 if(unavailable)return {...base,scope:'restricted',views:[],comparisons:[]};
 const climate=analyzeClimateUsefulElementV5({saju:b.saju,birth:b.birth,birthBasis:input.birthBasis,policy:CLIMATE_V5_VERSION});
 const scope=reviewFormationScope({saju:b.saju,birthBasis:input.birthBasis});
 const source=climate.evidence?.sourceProfile??null;
 const reviews=(pattern?.reviews??[]).filter(q=>q.status!=='out-of-scope').map(q=>({candidateId:q.candidateId,family:q.family,anchorIds:q.anchorIds,rules:q.rules.filter(r=>r.witnesses.length).map(r=>({ruleId:r.id,kind:r.kind,source:r.source??pattern.source,witnessIds:r.witnesses.map(w=>w.id)}))}));
 const views=[
 {id:'ziping-pattern',sourceFamily:'ziping-zhenquan',scope:'native-pattern-candidate-and-route-context',sources:PATTERN_SOURCES,evidence:{reviews,nativePattern:p.pattern,ordinaryApplicability:p.formation.ordinaryApplicability},selectionAuthority:false},
 {id:'qiongtong-seasonal',sourceFamily:'qiongtong-baojian',scope:'source-specific-seasonal-stem-requirements',sources:source?[source.url??null]:[],evidence:{status:climate.status,sourceProfile:source,structuralConditions:climate.structuralConditions,requirementContext:climate.requirementContext,temporal:climate.temporal},selectionAuthority:false},
 {id:'ditiansui-formation-research',sourceFamily:'ditiansui-associated-research',scope:'engineering-formation-hypotheses-not-independent-text-policy',sources:[],evidence:{formation:p.formation,followingQuality:p.followingQuality,hypotheses:scope.hypotheses},selectionAuthority:false},
 {id:'sanming-conditional',sourceFamily:'sanming-tonghui',scope:'registered-element-conditional-clauses-not-chart-effective-judgment',sources:[...new Set(sourceEffectClauses().map(c=>c.source))],evidence:{clauses:sourceEffectClauses().map(({quote,...c})=>c)},selectionAuthority:false},
 {id:'mingli-yueyan',sourceFamily:'mingli-yueyan',scope:'not-implemented-as-independent-policy',sources:[],evidence:null,selectionAuthority:false}
 ];
 const methods=b.bundle.methodEvidence?.selectionReview?.conditionalInterpretation?.methods;
 const patternIds=new Set(p.pattern?.candidateIds??[]);
 const comparisons=(methods?.balance?.branches??[]).map(branch=>{
  const climateElements=new Set((methods.climate.baselineGroups??[]).flatMap(g=>g.stems.map(st=>({갑:'wood',을:'wood',병:'fire',정:'fire',무:'earth',기:'earth',경:'metal',신:'metal',임:'water',계:'water'})[st])));
  const patternElements=new Set(b.knowledge.usefulRoleKnowledge.patternAnchors.filter(a=>patternIds.has(a.candidateId)).map(a=>a.element).filter(Boolean));
  return {assumedDirection:branch.assumedDirection,balanceCandidates:branch.candidateElements,climateBaselineElements:[...climateElements],patternAnchorElements:[...patternElements],sharedBalanceClimate:branch.candidateElements.filter(e=>climateElements.has(e)),comparisonMeaning:'membership-only-not-doctrine-agreement',selection:null};
 });
 return {...base,scope:'existing-source-policy-inventory',views,comparisons};
}
