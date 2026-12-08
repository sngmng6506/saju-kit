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
