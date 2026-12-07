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

const timed=analyzeSaju({birth,birthBasis:'verified-chart',modules:['temporal'],temporal:{target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}}});
timed.modules.temporal.result.observations?.layers[0].stem.tenGod;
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

import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION,analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,type InterpretationUnit,type InterpretationConflictReview} from 'saju-kit/service';
const synthesis=analyzeInterpretationSynthesisService({birth,birthBasis:'verified-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
const legacyUnits:Record<string,unknown>[]=synthesis.units;
const typedUnits:InterpretationUnit[]=synthesis.units;
const conflicts:InterpretationConflictReview[]=synthesis.conflictReview;
for(const unit of typedUnits){const ids:string[]=unit.routeIds;const effective:null=unit.effective;void [ids,effective];}
for(const conflict of conflicts){
 const joint:null=conflict.jointFeasibility;
 for(const tension of conflict.roleTensions){const actor:string=tension.actorId;const effect:null=tension.effectiveInterference;void [actor,effect];}
 for(const threat of conflict.threats){const recovery:null=threat.effectiveRecovery;void recovery;}
 void joint;
}
if(synthesis.priority.status!=='restricted'){
 const authority:false=synthesis.priority.selectionAuthority;
 for(const section of synthesis.priority.sections)if(section.id==='structural-evidence'){const ids:string[]=section.routeIds;void ids;}
 void authority;
}
const focused=analyzeFocusedExplanation({birth,birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION});
const sharedUnits:InterpretationUnit[]=focused.core.units;
// @ts-expect-error no confirmed effectiveness
const confirmed:true=synthesis.units[0].effective;
// @ts-expect-error no confirmed interference
const interference:boolean=synthesis.conflictReview[0].roleTensions[0].effectiveInterference;
void [legacyUnits,sharedUnits,confirmed,interference];
