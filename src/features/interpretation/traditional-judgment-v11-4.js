import {reviewFormationScope} from './formation-scope-v1.js';
import {buildFunctionalJudgment,FUNCTIONAL_JUDGMENT_VERSION} from './traditional-judgment-v11-3.js';
import {interpretSpecialUsefulRole} from './special-useful-role-v1.js';
import {projectHuaqiAlternatives} from './huaqi-alternative-v1.js';
import {reviewFollowingQuality} from './following-quality-v1.js';
import {stemInfo} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
export const WHOLE_CHART_VERSION='traditional-judgment-v11.4-preview';

// Conservative practical screen: principal branch coherence and exposed
// actors, not numerical force or an assertion of classical necessity.
export function screenFormation(x){
 const empty={family:null,status:'unavailable',candidates:[],ordinaryApplicability:'unavailable'};
 if(x.status!=='diagnostic')return {...empty,status:x.status};
 const principal=x.actors.filter(a=>a.layer==='hidden'&&a.hiddenRole==='principal');
 const visible=x.actors.filter(a=>a.layer==='visible'&&a.role!=='day');
 const support=['peer','resource'],burden=['output','wealth','officer'];
 const profiles=[
  ['follow-wealth',['wealth'],['output','wealth'],support],
  ['follow-officer-killing',['officer'],['wealth','officer'],support],
  ['follow-output',['output'],['output','wealth'],['resource']],
  ['follow-prosperity',['peer'],support,burden],
  ['follow-strong',support,support,burden]
 ];
 const month=principal.find(a=>a.position==='month');
 const candidates=[];
 for(const [family,focus,compatible,opposition] of profiles){
  const anchors=principal.filter(a=>focus.includes(a.role));
  const opposing=x.actors.filter(a=>opposition.includes(a.role));
  const principalOpposition=principal.filter(a=>!compatible.includes(a.role));
  const visibleOpposition=visible.filter(a=>!compatible.includes(a.role));
  const rootedOpposition=opposing.filter(a=>a.uncontestedRootIds.length>0);
  const dayRootConflict=['follow-wealth','follow-officer-killing'].includes(family)&&x.day.uncontestedRootIds.length>0;
  if(!month||!focus.includes(month.role)||anchors.length<2)continue;
  const strict=principal.length===4&&!principalOpposition.length&&!visibleOpposition.length&&!rootedOpposition.length&&!dayRootConflict;
  candidates.push({family,status:strict?'preferred-candidate':'review',anchorIds:anchors.map(a=>a.id),principalOppositionIds:principalOpposition.map(a=>a.id),visibleOppositionIds:visibleOpposition.map(a=>a.id),rootedOppositionIds:rootedOpposition.map(a=>a.id),dayRootConflict});
 }
 // Prosperity is the more specific screen only if peer-led and no
 // competing non-nested candidate; joint support remains an alternative.
 const strict=candidates.filter(c=>c.status==='preferred-candidate');
 const preferred=strict.length===1?strict[0]:strict.length===2&&strict.some(c=>c.family==='follow-prosperity')&&strict.some(c=>c.family==='follow-strong')?strict.find(c=>c.family==='follow-prosperity'):null;
 if(x.h7.dayPairIds.length)candidates.push({family:'huaqi',status:'review',formationIds:x.h7.dayPairIds});
 // A day combination is not transformation, but prevents automatic
 // promotion of another special family in this first preview.
 const family=x.h7.dayPairIds.length?null:preferred?.family??null;
 return {family,status:family?'special-preferred':candidates.length?'competing-review':'ordinary-fallback',candidates,ordinaryApplicability:family?'alternative-only':candidates.length?'conditional':'assumed'};
}
export function analyzeWholeChartJudgment(input){
 return buildWholeChartJudgment(input).result;
}
// Internal request composition: preserve exact V11.4 public preview output.
export function buildWholeChartJudgment(input,{captureMethods=false,captureCompound=false,captureFormationScope=false}={}){
 if(!input||input.policy!==WHOLE_CHART_VERSION)throw new SajuError('pattern-policy','종합 해석 정책을 명시해야 합니다.');
 const scope=reviewFormationScope(input);
 const formation=screenFormation(scope);
 const {result:ordinary,routes,methodEvidence,compoundEvidence}=buildFunctionalJudgment({...input,policy:FUNCTIONAL_JUDGMENT_VERSION},{captureMethods,captureCompound});
 const j=ordinary.judgment;
 const selected=formation.family;
 const active=j&&ordinary.completeHour&&!selected;
 const special=selected?interpretSpecialUsefulRole({family:selected,dayElement:stemInfo(input.saju.pillars.day.stem).element,actors:scope.actors}):null;
 const packet={formation,ordinaryClassification:ordinary.ordinaryClassification,followingQuality:reviewFollowingQuality(scope,formation),huaqiAlternatives:projectHuaqiAlternatives(scope,input.saju),pattern:active?j.primary:null,strength:active?j.dayStrength:null,useful:special?.useful??(active?j.useful:null),assistant:active?j.assistant:null,favorableElements:special?.favorableElements??(active?j.favorableElements:[]),unfavorableElements:special?.unfavorableElements??(active?j.unfavorableElements:[]),mixedElements:active?j.mixedElements:[],tenGods:active?ordinary.tenGods:[],specialInterpretation:special,specialRoleDirection:selected?(['follow-prosperity','follow-strong'].includes(selected)?'support-led':'burden-or-output-led'):null};
 return {roles:ordinary.roles,routes,...(captureFormationScope?{formationScope:scope}:{}),...(captureCompound?{compoundEvidence}:{}),...(captureMethods?{methodEvidence}:{}),functionalReadings:j?.candidateReadings??[],result:{version:WHOLE_CHART_VERSION,status:selected?'special-preferred':ordinary.status,empiricallyValidated:false,independentlyValidated:false,packet,ordinaryAlternative:selected?j:null,limitations:['heuristic-principal-and-visible-screen','ordinary-fallback-not-confirmed-ordinary','special-useful-element-conditional-not-effective','huaqi-h7-not-evaluated','mixed-and-qi-following-not-screened','no-event-prediction']}};
}

