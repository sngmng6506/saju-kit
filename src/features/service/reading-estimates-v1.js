import {getSaju} from '../../core/calendar.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {tenGodForStem} from '../../core/natal.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {analyzeDayMasterStrength,STRENGTH_POLICY_VERSION} from '../strength/hybrid.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

// Provisional reading estimates: a strength score with an editorial band, one
// pick per useful-element method, and per-frame formation transitions. These
// are estimates for narration. Native unresolved judgments are not overwritten.
export const READING_ESTIMATES_VERSION='reading-estimates-v1-preview';
export const READING_ESTIMATE_SOURCES=Object.freeze([
 {id:'killing-food-first',grade:'A',claim:'seven-killings-is-best-controlled-by-food',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 煞用食制者，上也'},
 {id:'killing-heavy-body-light-resource',grade:'A',claim:'heavy-killing-light-body-turns-to-resource',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 煞重身輕，用食則身不能當'},
 {id:'use-by-family',grade:'A',claim:'each-family-has-its-generating-and-protecting-use',url:'https://donglishuzhai.net/chapter/3721.html',locator:'子平真詮 論用神 · 財喜食神以相生 … 月劫透官以制伏'},
 {id:'officer-wealth-or-resource',grade:'A',claim:'officer-uses-wealth-to-generate-or-resource-to-protect',url:'https://donglishuzhai.net/chapter/3744.html',locator:'子平真詮 論正官 · 以印能護官 … 而財生官也',bodyCondition:'editorial'},
 {id:'wealth-strong-body',grade:'A',claim:'strong-body-wealth-uses-officer-or-food',url:'https://www.donglishuzhai.net/chapter/3746.html',locator:'子平真詮 論財 · 財旺生官者，身强 … 財用食生者，身强'},
 {id:'wealth-resource-supports-body',grade:'A',claim:'wealth-pattern-carries-resource-to-support-body',url:'https://www.donglishuzhai.net/chapter/3746.html',locator:'子平真詮 論財 · 孤財不貴，佩印幫身'},
 {id:'resource-strong-body',grade:'A',claim:'strong-body-heavy-resource-uses-output-or-wealth',url:'https://donglishuzhai.net/chapter/3748.html',locator:'子平真詮 論印 · 身强印旺 … 洩身 / 印重身强，透財以抑太過'},
 {id:'hurting-wealth-or-resource',grade:'A',claim:'hurting-officer-uses-wealth-when-strong-resource-when-weak',url:'https://donglishuzhai.net/chapter/3754.html',locator:'子平真詮 論傷官 · 身强而財有根 / 傷官佩印 … 身稍弱'},
 {id:'blade-officer-killing',grade:'A',claim:'yang-blade-likes-officer-or-killing-to-restrain',url:'https://donglishuzhai.net/chapter/3756.html',locator:'子平真詮 論陽刃 · 刃宜伏制，官煞皆宜'},
 {id:'peer-officer-wealth-output',grade:'A',claim:'jianlu-yuejie-take-officer-then-wealth-with-output-then-output',url:'https://www.donglishuzhai.net/chapter/3758.html',locator:'子平真詮 論建祿月劫 · 祿格用官 / 祿劫用財，須帶傷食 / 無財官而用傷食'},
 {id:'transit-formation-change',grade:'B',claim:'transits-can-complete-break-or-change-a-pattern',url:'https://donglishuzhai.net/chapter/3739.html',locator:'子平真詮 論行運成格變格'},
 {id:'mediation',grade:'C',claim:'mediating-element-between-conflicting-elements',url:'https://changxianyi.com/guji/ditian/chanwei-text-20260928/cw-020/',locator:'滴天髓闡微 通關'},
 {id:'strength-bands',grade:'D',claim:'support-share-bands-35-45-55-65',url:null,locator:'product editorial bands over strength-hybrid-v1 thresholds'},
 {id:'method-pick-rules',grade:'D',claim:'one-pick-per-method-rules',url:null,locator:'product editorial rules; not a classical algorithm'},
 {id:'month-command-clash',grade:'D',claim:'transit-clash-on-month-branch-shakes-the-pattern-root',url:null,locator:'common teaching; primary text not verified in this project'},
 {id:'huaqi-maintenance',grade:'D',claim:'transit-stems-sustain-contest-or-disrupt-a-stem-combination',url:null,locator:'common teaching; primary text not verified in this project'}
]);
const groups=['peer','resource','output','wealth','officer'];
const bandOf=s=>s<35?'weak':s<45?'weak-leaning':s<55?'balanced':s<65?'strong-leaning':'strong';
const bandKo={weak:'신약','weak-leaning':'약간 신약',balanced:'중화','strong-leaning':'약간 신강',strong:'신강'};
const familyKo={killing:'칠살격',officer:'정관격',resource:'인수격',food:'식신격','hurting-officer':'상관격',wealth:'재격',peer:'건록·월겁격',blade:'양인격',huaqi:'화기격'};
const groupKo={peer:'비겁',resource:'인성',output:'식상',wealth:'재성',officer:'관살'};
const familyOfTenGod={정관:'officer',편관:'killing',정인:'resource',편인:'resource',식신:'food',상관:'hurting-officer',정재:'wealth',편재:'wealth',비견:'peer',겁재:'peer'};
const stateKo={reinforced:'성격 강화',breaking:'파격 압력',contested:'성패 혼재',stable:'변화 신호 없음','uprooting-review':'격 소멸 검토','transformation-sustained':'화격 유지','dissolution-review':'화격 해소 검토'};
const elementOfGroup=(day,g)=>['wood','fire','earth','metal','water'].find(e=>{
 const r=elementRelation(day,e);
 return g==='peer'?r.type==='same':g==='output'?r.type==='generate'&&r.direction==='left-to-right':g==='resource'?r.type==='generate'&&r.direction==='right-to-left':g==='wealth'?r.type==='control'&&r.direction==='left-to-right':r.type==='control'&&r.direction==='right-to-left';
});
const groupOfElement=(day,e)=>groups.find(g=>elementOfGroup(day,g)===e);
const pick=(day,group,reason,extra={})=>group?{element:elementOfGroup(day,group),group,groupKo:groupKo[group],reason,...extra}:{element:null,group:null,groupKo:null,reason,...extra};

function strengthEstimate(chart){
 const s=analyzeDayMasterStrength({saju:chart,policy:STRENGTH_POLICY_VERSION,birthBasis:'verified-chart'});
 if(!s.quantitative)return null;
 const {min,max,baseline}=s.quantitative,score=(min+max)/2,band=bandOf(score);
 return {policy:STRENGTH_POLICY_VERSION,score,range:{min,max},baselineScore:baseline.lower,band,bandKo:bandKo[band],
  rangeBands:[...new Set([bandOf(min),bandOf(max)])],masses:baseline.categories,nativeStatus:s.status,nativeCategory:s.category,
  qualitativeRule:s.evidence.qualitativeRule.id,reviewFlags:s.reviewFlags,confirmed:false,sourceIds:['strength-bands']};
}
function useful(day,strength,native,family){
 const m=strength.masses,lean=strength.band,burden=['output','wealth','officer'].sort((a,b)=>m[b]-m[a]||groups.indexOf(a)-groups.indexOf(b))[0];
 const weakSide=lean==='weak'||lean==='weak-leaning',strongSide=lean==='strong'||lean==='strong-leaning';
 const balance=weakSide?pick(day,burden==='wealth'?'peer':'resource',burden==='wealth'?'weak-body-wealth-heavy-needs-peer':'weak-body-'+burden+'-heavy-needs-resource')
  :strongSide?pick(day,m.resource>=m.peer?'wealth':(m.officer>0?'officer':'output'),m.resource>=m.peer?'strong-body-resource-heavy-needs-wealth':'strong-body-peer-heavy-needs-control')
  :pick(day,null,'balanced-no-support-or-drain-need',{leaning:strength.score<50?'resource':'output'});
 const climateGroup=native?.climate?.baselineGroups?.[0];
 const climate=climateGroup?{element:stemInfo(climateGroup.stems[0]).element,stems:climateGroup.stems,group:groupOfElement(day,stemInfo(climateGroup.stems[0]).element),reason:'native-climate-baseline-first-stem',alternatives:native.climate.alternatives??[]}:{element:null,stems:[],reason:'native-climate-unavailable'};
 if(climate.group)climate.groupKo=groupKo[climate.group];
 const via={officer:'resource',wealth:'output',output:m.officer>0?'wealth':null}[burden];
 const viaElement=via?elementOfGroup(day,via):null;
 const mediation=pick(day,via,via?'largest-burden-'+burden+'-mediated-by-'+via:'no-mediation-target',{routeCount:(native?.mediation?.pairs??[]).find(p=>p.via===viaElement)?.routeCount??null,sourceIds:['mediation']});
 const totals={};for(const x of native?.remedy?.motifs??[])totals[x.remedyElement]=(totals[x.remedyElement]??0)+(x.observedRemedyCount??0);
 const remedyElement=Object.keys(totals).sort((a,b)=>totals[b]-totals[a])[0]??null;
 const remedy={disease:{element:elementOfGroup(day,burden),group:burden,groupKo:groupKo[burden]},element:remedyElement,group:remedyElement?groupOfElement(day,remedyElement):null,
  reason:'most-observed-native-remedy-element',observedTotals:totals};
 if(remedy.group)remedy.groupKo=groupKo[remedy.group];
 const pattern=patternPick(day,family,weakSide,strongSide,m);
 const methods={balance,climate,mediation,remedy,pattern},tally={};
 for(const [k,v] of Object.entries(methods))if(v.element)(tally[v.element]??=[]).push(k);
 const ranked=Object.entries(tally).sort((a,b)=>b[1].length-a[1].length);
 return {methods,tally:Object.fromEntries(ranked),leading:ranked.length?{element:ranked[0][0],group:groupOfElement(day,ranked[0][0]),methods:ranked[0][1],of:Object.keys(methods).length}:null,
  selection:'editorial-tally-not-a-vote',confirmed:false,sourceIds:['method-pick-rules']};
}
// One pick per ordinary family. The family's use follows 論用神; which side
// of it applies by body strength follows each family chapter. Where a chapter
// states no body condition the choice by side is editorial (bodyRule:'editorial').
function patternPick(day,family,weak,strong,m){
 // Exported below as estimatePatternUse for rule tests; not a public entrypoint.
 const side=weak?'weak':strong?'strong':'balanced';
 const P=(g,reason,ids,bodyRule='source')=>pick(day,g,reason,{side,bodyRule,sourceIds:ids});
 switch(family){
  case 'killing':return weak?P('resource','heavy-killing-light-body-uses-resource',['killing-heavy-body-light-resource']):P('output','killing-controlled-by-food',['killing-food-first']);
  case 'officer':return weak?P('resource','officer-protected-by-resource',['officer-wealth-or-resource','use-by-family'],'editorial'):P('wealth','officer-generated-by-wealth',['officer-wealth-or-resource','use-by-family'],'editorial');
  case 'wealth':return weak?P('resource','lone-wealth-carries-resource',['wealth-resource-supports-body']):P(m.officer>0?'officer':'output',m.officer>0?'strong-body-wealth-generates-officer':'strong-body-wealth-fed-by-food',['wealth-strong-body']);
  case 'resource':return strong?P(m.resource>=m.peer?'wealth':'output',m.resource>=m.peer?'heavy-resource-strong-body-uses-wealth':'strong-body-resource-drains-to-output',['resource-strong-body']):P('officer','resource-generated-by-officer',['use-by-family'],'editorial');
  case 'food':return weak?P('peer','food-needs-strong-body',['use-by-family'],'editorial'):P('wealth','food-generates-wealth',['use-by-family'],'editorial');
  case 'hurting-officer':return weak?P('resource','hurting-officer-wears-resource',['hurting-wealth-or-resource']):P('wealth','hurting-officer-generates-wealth',['hurting-wealth-or-resource']);
  case 'blade':return P(m.officer>0?'officer':'output',m.officer>0?'blade-restrained-by-officer-or-killing':'blade-without-officer-drains-to-output',['blade-officer-killing'],m.officer>0?'source':'editorial');
  case 'peer':return P(m.officer>0?'officer':m.wealth>0?'wealth':'output',m.officer>0?'peer-month-takes-officer':m.wealth>0?'peer-month-takes-wealth-with-output':'peer-month-drains-to-output',['peer-officer-wealth-output']);
  default:return pick(day,null,'family-rule-not-implemented',{family,side});
 }
}
export function estimatePatternUse({dayElement,family,band,masses}){
 return patternPick(dayElement,family,band==='weak'||band==='weak-leaning',band==='strong'||band==='strong-leaning',masses);
}
function huaqiState(dayStem,monthStem,transit){
 const members=[monthStem,dayStem],target=transit.filter(t=>t.layer!=='ilun');
 const transformed='water'; // 丙辛 combine; the only special family this module reads.
 const support=target.filter(t=>stemInfo(t.stem).element===transformed).map(t=>t.layer);
 const contest=target.filter(t=>members.includes(t.stem)).map(t=>t.layer);
 const disrupt=target.filter(t=>stemInfo(t.stem).element!==transformed&&members.some(m=>{const r=elementRelation(stemInfo(t.stem).element,stemInfo(m).element);return r.type==='control'&&r.direction==='left-to-right';})).map(t=>t.layer);
 const state=disrupt.length&&!support.length?'dissolution-review':support.length&&!disrupt.length&&!contest.length?'transformation-sustained':support.length||disrupt.length||contest.length?'contested':'stable';
 return {state,stateKo:stateKo[state],supportLayers:support,contestLayers:contest,disruptionLayers:disrupt,sourceIds:['huaqi-maintenance'],actualTransition:null};
}
export function projectReadingEstimates(result,{birth,birthBasis,gender,targets}){
 const envelope={version:READING_ESTIMATES_VERSION,sources:READING_ESTIMATE_SOURCES,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['estimates-not-native-judgments','bands-and-pick-rules-editorial','tally-is-not-a-vote','transition-states-not-outcomes','day-layer-reported-separately','sampled-instant-only']};
 if(birthBasis==='provisional-chart')return {...envelope,status:'restricted',strength:null,useful:null,frames:[]};
 const chart=getSaju(birth),day=stemInfo(chart.pillars.day.stem).element;
 const strength=strengthEstimate(chart);
 const hyps=result.modules.hypothesisSynthesis?.hypotheses??[];
 const preferred=hyps.find(h=>h.kind==='ordinary')?.family??null;
 const native=result.modules.unified.natal.packet.methodReview?.methods??null;
 const usefulEstimate=strength?useful(day,strength,native,preferred):null;
 const review=result.modules.interpretationConditionReview,synth=result.modules.hypothesisSynthesis,touqing=result.modules.touqingReview;
 const variantMeta=(review?.variants??[]).map((v,i)=>{const h=hyps.find(x=>x.id===v.hypothesisId);return {index:i,candidateId:v.candidateId,hypothesisId:v.hypothesisId,family:h?.family??null,kind:h?.kind??null};});
 const frames=(targets??[]).map((target,fi)=>{
  const t=evaluateTemporalContext({chart,birth:{...chart.solar,hh:birth.hh??null,mm:birth.mm??null,calendar:'solar',timezone:birth.timezone??'Asia/Seoul'},birthBasis,target,gender,policy:TEMPORAL_CONTEXT_VERSION});
  const pillars={daeun:t.daeun.band,seun:t.calendar.seun.pillar,wolun:t.calendar.wolun.pillar,ilun:t.calendar.ilun.pillar};
  const transit=Object.entries(pillars).filter(([,p])=>p).map(([layer,p])=>({layer,stem:p.stem,branch:p.branch}));
  const monthClash=transit.filter(x=>x.layer!=='ilun'&&branchRelationsV2(x.branch,chart.pillars.month.branch).some(s=>s.type==='branch.clash')).map(x=>x.layer);
  const tq=touqing?.frames?.[fi];
  const changeTargets=tq?.monthReview?.status==='conditional-formation-change-review'?tq.monthReview.projectionIndices.map(i=>tq.projectionReviews[i]).filter(Boolean).map(p=>({stem:p.stem,tenGod:p.tenGod,family:familyOfTenGod[p.tenGod]??null,familyKo:familyKo[familyOfTenGod[p.tenGod]]??null,layer:p.transitLayer})):[];
  const candidates=variantMeta.map(meta=>{
   if(meta.kind==='special')return {candidateId:meta.candidateId,family:meta.family,familyKo:familyKo[meta.family]??null,...huaqiState(chart.pillars.day.stem,chart.pillars.month.stem,transit)};
   const routes=review?.frames?.[fi]?.variants?.[meta.index]?.ordinaryRoutes??[];
   const split=k=>{const all=routes.filter(r=>r.kind===k||(k==='rescue'&&String(r.kind).includes('rescue')));
    // A route that needs the day layer at all belongs to the sampled day, not the month.
    return {layered:[...new Set(all.filter(r=>!r.requiredTransitLayers.includes('ilun')).map(r=>r.ruleId+'@'+r.requiredTransitLayers.join('+')))],dayOnly:[...new Set(all.filter(r=>r.requiredTransitLayers.includes('ilun')).map(r=>r.ruleId+'@'+r.requiredTransitLayers.join('+')))]};};
   const support=split('support'),damage=split('damage'),rescue=split('rescue');
   const s=support.layered.length>0,d=damage.layered.length>0;
   let state=s&&d?'contested':s?'reinforced':d?'breaking':'stable';
   if(monthClash.length&&d&&!s)state='uprooting-review';
   const change=changeTargets.filter(c=>c.family&&c.family!==meta.family);
   return {candidateId:meta.candidateId,family:meta.family,familyKo:familyKo[meta.family]??null,state,stateKo:stateKo[state],support,damage,rescue,
    monthCommandClashLayers:monthClash,changeReview:change.length?change:null,sourceIds:['transit-formation-change',...(monthClash.length?['month-command-clash']:[])],actualTransition:null};
  });
  return {target,transitPillars:Object.fromEntries(Object.entries(pillars).map(([k,p])=>[k,p?.text??null])),candidates,actualOutcome:null};
 });
 return {...envelope,status:strength&&usefulEstimate?'estimate':'partial',preferredFamily:preferred,strength,useful:usefulEstimate,frames};
}
