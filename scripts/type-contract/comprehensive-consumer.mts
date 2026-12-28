import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION,resolveComprehensiveTopicEvidence,expandClassicalPatterns,type ComprehensiveTopicPacket} from 'saju-kit/service';
import {getSaju} from 'saju-kit/calendar';
import {analyzeCompatibility} from 'saju-kit/natal';
import {getDaeun} from 'saju-kit/movement-v6';
const birth={y:2000,m:1,d:2,hh:12,mm:0};
const r=analyzeComprehensiveChart({birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,targets:[{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
const p:ComprehensiveTopicPacket=selectComprehensiveTopicEvidence(r,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'classical',patternIds:['food-controls-killing']});
const effect:null=r.actualOutcome;
const authority:false=p.selectionAuthority;
const value:unknown=resolveComprehensiveTopicEvidence(p,'C1');
expandClassicalPatterns(r.modules.classicalPatterns);
const c=getSaju(birth);getDaeun({saju:c,birth,gender:'남'});
void [effect,authority,value,analyzeCompatibility];
// @ts-expect-error explicit policy required
analyzeComprehensiveChart({birth,birthBasis:'verified-chart'});
// @ts-expect-error no unknown topic
selectComprehensiveTopicEvidence(r,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'unknown'});
// @ts-expect-error target requires timeBasis
analyzeComprehensiveChart({birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,targets:[{y:2026,m:1,d:1,hh:0,mm:0}]});
// @ts-expect-error no new judgment authority
const bad:true=r.selectionAuthority;
void bad;

import {projectIntegratedPerspectives,selectIntegratedActorEvidence,expandIntegratedPerspectives,INTEGRATED_PERSPECTIVES_VERSION,PALACE_STARS_CONVENTION,BODY_USE_CONVENTION,analyzeBodyUseTimeline,BODY_USE_TIMELINE_VERSION,type BodyUseTimelineResult,type IntegratedActorEvidence} from 'saju-kit/service';
const integrated=projectIntegratedPerspectives(r,{policy:INTEGRATED_PERSPECTIVES_VERSION,palaceConvention:PALACE_STARS_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION});
const focused:IntegratedActorEvidence|null=selectIntegratedActorEvidence(integrated,{policy:INTEGRATED_PERSPECTIVES_VERSION,actorId:'visible:month'});
expandIntegratedPerspectives(integrated);
const timeline:BodyUseTimelineResult=analyzeBodyUseTimeline({birth,birthBasis:'verified-chart',policy:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,targets:[{y:2026,m:1,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun']});
const noSelectedUse:null=timeline.selectedUse;
void [focused,noSelectedUse];
// @ts-expect-error explicit school opt-in required
projectIntegratedPerspectives(r,{policy:INTEGRATED_PERSPECTIVES_VERSION});
// @ts-expect-error unsupported transit layer
analyzeBodyUseTimeline({birth,birthBasis:'verified-chart',policy:BODY_USE_TIMELINE_VERSION,convention:BODY_USE_CONVENTION,targets:[],transitLayers:['hour']});

import {createFormationExplanationSession,FORMATION_EXPLANATION_SESSION_VERSION,restoreFormationExplanationPrompt,type FormationExplanationSession,type FormationExplanationBundleView,type FormationLayerComparisonView,type FormationStatementResponse} from 'saju-kit/service';
const session:FormationExplanationSession=createFormationExplanationSession({policy:FORMATION_EXPLANATION_SESSION_VERSION,analysis:{birth,birthBasis:'verified-chart',gender:'남',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun']},includeBodyUse:true,mangpaiPartition:'day-only'});
const listed=session.listCandidates({frameIndex:0});
for(const candidate of listed.candidates){
 const q={frameIndex:0,candidateId:candidate.candidateId};
 session.listObjectives(q);
 const prepared=session.prepare({...q,maxDetailRoutes:0});
 const bundle:FormationExplanationBundleView=prepared.bundle;
 restoreFormationExplanationPrompt(bundle.prompt);
 const delta:FormationLayerComparisonView=session.compareLayers({...q,fromLayers:[],toLayers:['seun']});
 const response:FormationStatementResponse={summary:bundle.statementContract.summary,limitationsAcknowledged:true,statements:bundle.statementContract.facts.filter(f=>f.required).map(f=>({id:f.id,assertion:f.assertion}))};
 const valid:boolean=prepared.validateStatements(response).valid;
 const formation:null=delta.actualFormation;
 void [valid,formation,prepared.renderKo(response)];
 // @ts-expect-error explicit candidate required
 session.prepare({frameIndex:0});
 // @ts-expect-error effect assumption must be boolean
 session.prepare({...q,assumptions:[{routeId:'R1',effective:'true'}]});
}
// @ts-expect-error policy opt-in required
createFormationExplanationSession({analysis:{birth,birthBasis:'verified-chart',gender:'남',targets:[],transitLayers:['seun']}});

const preciseResult=analyzeComprehensiveChart({birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남',preciseTemporalTargets:[{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
const judgment=preciseResult.modules.preciseTemporalJudgment;
const preciseAuthority:false|undefined=judgment?.selectionAuthority;
const preciseImpact:null|undefined=judgment?.frames[0].interpretation.actualImpact;
void [preciseAuthority,preciseImpact];

// Precise comprehensive requests may carry an estimated birth clock range.
const precisePeriodResult=analyzeComprehensiveChart({
 birth:{...birth,period:{start:[12,0],end:[12,30]}},birthBasis:'verified-chart',
 policy:COMPREHENSIVE_CHART_VERSION,gender:'남',
 preciseTemporalTargets:[{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}],
});
const periodTransition=precisePeriodResult.modules.preciseTemporal?.frames[0].daeun.activeTransition;
void periodTransition;
// @ts-expect-error legacy-only comprehensive requests do not expose period input
analyzeComprehensiveChart({birth:{...birth,period:{start:[12,0],end:[12,30]}},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION});
// @ts-expect-error precise and legacy targets cannot be combined for a period request
analyzeComprehensiveChart({birth:{...birth,period:{start:[12,0],end:[12,30]}},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,preciseTemporalTargets:[{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}],targets:[{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
