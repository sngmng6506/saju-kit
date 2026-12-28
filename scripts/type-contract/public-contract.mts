import {analyzeSaju,getSaju,analyzeNatalStructure,analyzeUsefulElementSynthesis,analyzePatternOutcomeV10,movementV6,type AnalysisModule,type Element,type BirthInput} from 'saju-kit';
const birth={y:2000,m:2,d:9,hh:12,mm:0} satisfies BirthInput;
const basic=analyzeSaju({birth});
const count:number=basic.modules.natal.result.structure.elementCounts.wood;
const r=analyzeSaju({birth,birthBasis:'verified-chart',modules:['strength','pattern','usefulElement']});
const direction:'strong'|'weak'|null=r.modules.strength.result.direction;
const selected:null=r.modules.pattern.result.selectedPattern;
const view=r.modules.usefulElement.result.selectionReview.conditionalInterpretation;
if(view.status==='conditional'||view.status==='partial'){
 const elements:Element[]=view.methods.balance.branches.flatMap(b=>b.candidateElements);
 void elements;
}
const modules:AnalysisModule[]=Math.random()>0.5?['natal']:['transit'];
const dynamic=analyzeSaju({birth,birthBasis:'verified-chart',modules,gender:'남',transit:{fromYear:2026,toYear:2027},temporal:{target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}});
dynamic.modules.natal?.result.context.dayMaster.stem;
const uncertain:'natal'|'strength'=Math.random()>0.5?'natal':'strength';
const mixed=analyzeSaju({birth,birthBasis:'verified-chart',modules:[uncertain]});
// @ts-expect-error tuple containing a union does not guarantee a particular module
mixed.modules.natal.result;
// @ts-expect-error dynamic module list does not guarantee natal
dynamic.modules.natal.result;
// @ts-expect-error unrequested module
basic.modules.pattern;
// @ts-expect-error interpretation requires basis
analyzeSaju({birth,modules:['strength']});
// @ts-expect-error transit requires range and gender
analyzeSaju({birth,birthBasis:'verified-chart',modules:['transit']});
// @ts-expect-error unknown module
analyzeSaju({birth,modules:['unknown-module']});
// @ts-expect-error hour and minute must be paired
getSaju({y:2000,m:2,d:9,hh:12});
// @ts-expect-error final selected element is null
const element:Element=r.modules.usefulElement.result.usefulElement;
const chart=getSaju(birth);
analyzeNatalStructure({saju:chart});
analyzeUsefulElementSynthesis({saju:chart,birth,birthBasis:'verified-chart',policy:'useful-element-synthesis-v1'});
analyzePatternOutcomeV10({saju:chart,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'});
movementV6.getDaeun({saju:chart,birth,gender:'남'});
void [count,direction,selected];

import {
 analyzeUsefulElementAuthorityV4,USEFUL_ELEMENT_AUTHORITY_V4_VERSION,
 type Stem,type UsefulElementAuthorityV4Result,type UsefulElementClimateCandidate,
} from 'saju-kit';
const authorityInput={saju:chart,birthBasis:'verified-chart',policy:USEFUL_ELEMENT_AUTHORITY_V4_VERSION} as const;
const authority:UsefulElementAuthorityV4Result=analyzeUsefulElementAuthorityV4({...authorityInput,birth});
const {methods:authorityMethods,elements:authorityElements,comparisons:authorityComparisons,decision:authorityDecision}=authority.fiveMethodReview;
const candidateSource:UsefulElementClimateCandidate|undefined=authority.sourceReview.candidates.find(
 candidate=>candidate.id===authorityElements[0].climateRequirements[0]?.candidateId,
);
if(candidateSource?.kind==='conditional-alternative'){
 const condition:string=candidateSource.when;
 const matched:boolean|null|undefined=candidateSource.calendarPredicate?.matched;
 const stems:Stem[]|undefined=candidateSource.structuralPredicate?.clauses.map(clause=>clause.stem);
 void [condition,matched,stems];
}
const overlapping:Element[]=authorityComparisons.flatMap(comparison=>comparison.climateBaseline.overlap);
const mediated:Element[]=authorityElements.flatMap(row=>row.mediationPaths.map(path=>path.to));
const anchors:Stem[]=authorityElements.flatMap(row=>row.patternAnchors.flatMap(anchor=>anchor.stems));
const methodStatus:string|undefined=authorityMethods.find(method=>method.id==='balance')?.status;
const remedyObserved:boolean|undefined=authorityElements[0].remedyPaths[0]?.presentRemedy;
const withheld:null=authorityDecision.usefulElement;
analyzeUsefulElementAuthorityV4({...authorityInput,birthBasis:'provisional-chart'});
// @ts-expect-error fixed V4 requires its version policy
analyzeUsefulElementAuthorityV4({...authorityInput,policy:'useful-element-authority-v3'});
// @ts-expect-error a source observation cannot establish selection authority
const selectedByAuthority:true=authorityDecision.selectionAuthority;
void [overlapping,mediated,anchors,methodStatus,remedyObserved,withheld];

const timed=analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal'],temporal:{target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}});
timed.modules.temporal.result.observations?.layers[0].stem.tenGod;
const legacyTemporalVersion:'temporal-context-v1'=timed.modules.temporal.result.version;
const precise=analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal'],temporal:{policy:'temporal-context-v2',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}});
const preciseTemporalVersion:'temporal-context-v2'=precise.modules.temporal.result.version;
precise.modules.temporal.result.daeun.activeTransition?.startsAt.y;
void [legacyTemporalVersion,preciseTemporalVersion];
// @ts-expect-error temporal requires target
analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal']});

const stars=analyzeSaju({birth,birthBasis:'verified-chart',modules:['shinsal']});
stars.modules.shinsal.result.observations[0]?.target.position;

import {getDayPillar as day} from 'saju-kit/calendar';
import {analyzeShinsal as starsOnly} from 'saju-kit/shinsal';
import {getDaeun as decade} from 'saju-kit/movement-v6';
import {analyzeSaju as unified} from 'saju-kit/analysis';
import {analyzeNatalContext as natalOnly} from 'saju-kit/natal';
import {getTemporalPillars as calendarAt} from 'saju-kit/temporal';
day(birth);starsOnly({saju:chart,birthBasis:'verified-chart',policy:'shinsal-observations-v1'});
decade({saju:chart,birth,gender:'남'});unified({birth});natalOnly({saju:chart});
calendarAt({y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'});
// @ts-expect-error narrow calendar cannot import interpretation
import {analyzeUsefulElementSynthesis as forbidden} from 'saju-kit/calendar';

// @ts-expect-error empty literal request is rejected by the runtime contract
analyzeSaju({birth,modules:[]});
// @ts-expect-error duplicate literal request
analyzeSaju({birth,modules:['natal','natal']});
// @ts-expect-error nonadjacent duplicate literal request
analyzeSaju({birth,birthBasis:'verified-chart',modules:['natal','strength','natal']});
// Uncertain duplicate membership remains runtime-validated.
analyzeSaju({birth,birthBasis:'verified-chart',modules:[uncertain,'natal']});
analyzeSaju({birth,birthBasis:'verified-chart',modules:['natal','strength']});

import {analyzeHourUncertainty,HOUR_ANALYSIS_VERSION,type HourDetail} from 'saju-kit/analysis';
const fixed=getSaju({y:1991,m:7,d:12});
const hourInput={saju:fixed,birthBasis:'verified-chart',policy:HOUR_ANALYSIS_VERSION} as const;
const summary=analyzeHourUncertainty(hourInput);
const invariant:number|undefined=summary.result.results.sensitivity?.actions.invariantContext;
const full=analyzeHourUncertainty({...hourInput,detail:'detailed',modules:['witness']});
const proofs:unknown[]|undefined=full.result.results.witness?.rows;
const detail:HourDetail=Math.random()>0.5?'summary':'detailed';
const either=analyzeHourUncertainty({...hourInput,detail});
if(either.detail==='summary')either.result.results.witness?.coverage.allCompletions;
// @ts-expect-error explicit policy required
analyzeHourUncertainty({saju:fixed,birthBasis:'verified-chart'});
// @ts-expect-error provisional fixed pillars are not permitted
analyzeHourUncertainty({...hourInput,birthBasis:'provisional-chart'});
// @ts-expect-error unknown module
analyzeHourUncertainty({...hourInput,modules:['foreign']});
// @ts-expect-error no final selection authority
const chosen:true=summary.selectionAuthority;
void [invariant,proofs];

import {getTenGodMechanismNavigation,TEN_GOD_NAVIGATION_VERSION,type NavigationTenGod} from 'saju-kit/knowledge';
const navigation=getTenGodMechanismNavigation('식신');
if(navigation){
 const v:typeof TEN_GOD_NAVIGATION_VERSION=navigation.version;
 const g:NavigationTenGod=navigation.knowledge.tenGod;
 for(const m of navigation.mechanisms){
  const id:string=m.conceptId;
  const effect:null=m.actualEffect;
  // @ts-expect-error navigation cannot establish effectiveness
  const confirmed:true=m.actualEffect;
  void [id,effect,confirmed];
 }
 void [v,g];
}
// @ts-expect-error navigation is nullable
getTenGodMechanismNavigation('unknown').mechanisms;

import {getPatternKnowledgeNavigation,type PatternReviewClause} from 'saju-kit/knowledge';
const patternNavigation=getPatternKnowledgeNavigation('food');
if(patternNavigation){
 const authority:false=patternNavigation.selectionAuthority;
 for(const motif of patternNavigation.motifs){
  const effect:null=motif.actualEffect;
  for(const clause of motif.clauses){
   const c:PatternReviewClause=clause;
   if(c.kind==='contextual'){const name:string=c.name;void name;}
   if(c.kind==='absent'){const absent:NavigationTenGod[]=c.gods;void absent;}
  }
  void effect;
 }
 void authority;
}

import {listFunctionalObjectiveNavigation,getFunctionalObjectiveNavigation} from 'saju-kit/knowledge';
for(const objective of listFunctionalObjectiveNavigation()){
 const effect:null=objective.effective;
 const authority:false=objective.selectionAuthority;
 const gods:NavigationTenGod[][]=objective.tenGodScopes;
 void [effect,authority,gods];
}
// @ts-expect-error lookup may be null
getFunctionalObjectiveNavigation('unknown').effective;

import {getUsefulMethodNavigation} from 'saju-kit/knowledge';
const methodNavigation=getUsefulMethodNavigation();
const methodOrder:null=methodNavigation.methodOrder;
const methodAuthority:false=methodNavigation.selectionAuthority;
void [methodOrder,methodAuthority];

import {getKnowledgeProvenance} from 'saju-kit/knowledge';
const provenance=getKnowledgeProvenance({kind:'motif',family:'food',id:'food-generates-wealth'});
if(provenance){const checked:false=provenance.independentlyReverified;void checked;}
// @ts-expect-error motif identity requires family
getKnowledgeProvenance({kind:'motif',id:'food-generates-wealth'});

import {getKnowledgeGraph,getKnowledgeNeighbors,type KnowledgeGraphEdge} from 'saju-kit/knowledge';
const knowledgeGraph=getKnowledgeGraph();
const graphAuthority:false=knowledgeGraph.selectionAuthority;
const graphEdges:KnowledgeGraphEdge[]=knowledgeGraph.edges;
void [graphAuthority,graphEdges];
getKnowledgeNeighbors({kind:'motif',family:'food',id:'food-generates-wealth'});
// @ts-expect-error motif identity requires family
getKnowledgeNeighbors({kind:'motif',id:'food-generates-wealth'});

import {bindChartKnowledge} from 'saju-kit/knowledge';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from 'saju-kit/service';
const bindingPacket=analyzeInterpretationSynthesisService({birth,birthBasis:'verified-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
const bindingResult=bindChartKnowledge(bindingPacket);
const bindingAuthority:false=bindingResult.selectionAuthority;
void bindingAuthority;

import {createIntegratedExplanation,INTEGRATED_EXPLANATION_VERSION} from 'saju-kit/service';
const integratedPreview=createIntegratedExplanation({policy:INTEGRATED_EXPLANATION_VERSION,birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart'});
const integratedTurn=integratedPreview.select(['pattern']);
const integratedReview=integratedPreview.review(integratedTurn.turn,{});
void integratedReview;
integratedPreview.dispose();

const periodAnalysis=analyzeSaju({
 birth:{...birth,period:{start:[12,0],end:[12,30]}},
 birthBasis:'verified-chart',modules:['pattern','usefulElement','transit','temporal'],
 gender:'남',transit:{fromYear:2026,toYear:2027},
 temporal:{policy:'temporal-context-v2',target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}},
});
const periodVersion:'temporal-context-v2'=periodAnalysis.modules.temporal.result.version;
void periodVersion;

import {analyzeClassicalPatterns,CLASSICAL_PATTERNS_VERSION} from 'saju-kit/service';
const rootContrast=analyzeClassicalPatterns({birth,birthBasis:'verified-chart',policy:CLASSICAL_PATTERNS_VERSION,format:'full'});
for(const row of rootContrast.structureContrast?.inventory?.visibleRoots??[]){
 if(row.rootObservation){
  const axes=row.rootObservation.rootAxes;
  const states:(boolean|null)[]=[axes.exactSubstantial,axes.anySubstantial,axes.ownPillarSubstantial,axes.monthSubstantial];
  // @ts-expect-error contested or incomplete root evidence can be unresolved
  const exact:boolean=axes.exactSubstantial;
  // @ts-expect-error contested or incomplete root evidence can be unresolved
  const any:boolean=axes.anySubstantial;
  // @ts-expect-error contested or incomplete root evidence can be unresolved
  const own:boolean=axes.ownPillarSubstantial;
  // @ts-expect-error contested or incomplete root evidence can be unresolved
  const month:boolean=axes.monthSubstantial;
  void [states,exact,any,own,month];
 }
}
