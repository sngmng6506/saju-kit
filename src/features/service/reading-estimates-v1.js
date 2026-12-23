import {getSaju} from '../../core/calendar.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {tenGodForStem} from '../../core/natal.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {stemCombination} from '../../core/relations.js';
import {analyzeDayMasterStrength,STRENGTH_POLICY_VERSION} from '../strength/hybrid.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

// Provisional reading estimates: a strength band, one pick per useful-element
// method, and per-frame formation transitions. These are estimates for narration.
// The native strength direction decides the band whenever it exists; the share of
// peer and resource weight only fills in when the native decision abstains, because
// that share has no command or root credit and reads rooted charts as weak.
export const READING_ESTIMATES_VERSION='reading-estimates-v2-preview';
export const READING_ESTIMATE_SOURCES=Object.freeze([
 {id:'killing-food-first',grade:'A',claim:'seven-killings-is-best-controlled-by-food',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 煞用食制者，上也'},
 {id:'killing-heavy-body-light-resource',grade:'A',claim:'heavy-killing-light-body-turns-to-resource',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 煞重身輕，用食則身不能當'},
 {id:'use-by-family',grade:'A',claim:'each-family-has-its-generating-and-protecting-use',url:'https://donglishuzhai.net/chapter/3721.html',locator:'子平真詮 論用神 · 財喜食神以相生 … 月劫透官以制伏'},
 {id:'officer-wealth-or-resource',grade:'A',claim:'officer-uses-wealth-to-generate-or-resource-to-protect',url:'https://donglishuzhai.net/chapter/3744.html',locator:'子平真詮 論正官 · 以印能護官 … 而財生官也',bodyCondition:'editorial'},
 {id:'wealth-strong-body',grade:'A',claim:'strong-body-wealth-uses-officer-or-food',url:'https://www.donglishuzhai.net/chapter/3746.html',locator:'子平真詮 論財 · 財旺生官者，身强 … 財用食生者，身强'},
 {id:'wealth-resource-supports-body',grade:'A',claim:'wealth-pattern-carries-resource-to-support-body',url:'https://www.donglishuzhai.net/chapter/3746.html',locator:'子平真詮 論財 · 孤財不貴，佩印幫身'},
 {id:'resource-strong-body',grade:'A',claim:'strong-body-heavy-resource-uses-output-or-wealth',url:'https://donglishuzhai.net/chapter/3748.html',locator:'子平真詮 論印 · 身强印旺 … 洩身 / 印重身强，透財以抑太過'},
 {id:'hurting-wealth-or-resource',grade:'A',claim:'hurting-officer-uses-wealth-when-strong-resource-when-weak',url:'https://donglishuzhai.net/chapter/3754.html',locator:'子平真詮 論傷官 · 身强而財有根 / 傷官佩印 … 身稍弱'},
 {id:'killing-uses-wealth',grade:'A',claim:'killing-not-transparent-is-generated-by-wealth',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 有煞而用財 (財以清食 生不足之煞)'},
 {id:'killing-uses-blade',grade:'A',claim:'killing-without-food-uses-blade',url:'https://donglishuzhai.net/chapter/3752.html',locator:'子平真詮 論偏官 · 有煞無食制而用刃'},
 {id:'hurting-wealth-to-officer',grade:'B',claim:'hurting-turned-to-wealth-generating-officer-uses-officer',url:'https://donglishuzhai.net/chapter/3754.html',locator:'子平真詮 論傷官 · 傷官用官 (化傷爲財 作財旺生官)'},
 {id:'hurting-metal-water-officer',grade:'B',claim:'winter-metal-hurting-officer-uses-officer',url:'https://donglishuzhai.net/chapter/3754.html',locator:'子平真詮 論傷官 · 傷官用官 (冬金用官)'},
 {id:'hurting-killing-resource',grade:'A',claim:'heavy-hurting-weak-body-uses-killing-generating-resource',url:'https://donglishuzhai.net/chapter/3754.html',locator:'子平真詮 論傷官 · 有傷官用煞印者，傷多身弱，賴煞生印以幫身而制傷'},
 {id:'resource-uses-officer',grade:'A',claim:'resource-pattern-uses-transparent-officer-or-killing',url:'https://donglishuzhai.net/chapter/3748.html',locator:'子平真詮 論印 · 印透官 / 印用偏官 examples; 論用神 印喜官杀以相生'},
 {id:'blade-officer-killing',grade:'A',claim:'yang-blade-likes-officer-or-killing-to-restrain',url:'https://donglishuzhai.net/chapter/3756.html',locator:'子平真詮 論陽刃 · 刃宜伏制，官煞皆宜'},
 {id:'peer-officer-wealth-output',grade:'A',claim:'jianlu-yuejie-take-officer-then-wealth-with-output-then-output',url:'https://www.donglishuzhai.net/chapter/3758.html',locator:'子平真詮 論建祿月劫 · 祿格用官 / 祿劫用財，須帶傷食 / 無財官而用傷食'},
 {id:'transit-formation-change',grade:'B',claim:'transits-can-complete-break-or-change-a-pattern',url:'https://donglishuzhai.net/chapter/3739.html',locator:'子平真詮 論行運成格變格'},
 {id:'mediation',grade:'C',claim:'mediating-element-between-conflicting-elements',url:'https://changxianyi.com/guji/ditian/chanwei-text-20260928/cw-020/',locator:'滴天髓闡微 通關'},
 {id:'strength-bands',grade:'D',claim:'support-share-bands-35-45-55-65',url:null,locator:'product editorial bands over strength-hybrid-v1 thresholds; fallback only'},
 {id:'native-strength-direction',grade:'D',claim:'native-strength-decision-sets-the-band',url:null,locator:'strength-decision-v1 hypothesis; project policy, not a classical text'},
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

function strengthEstimate(chart,nativeDirection){
 const s=analyzeDayMasterStrength({saju:chart,policy:STRENGTH_POLICY_VERSION,birthBasis:'verified-chart'});
 if(!s.quantitative)return null;
 const {min,max,baseline}=s.quantitative,supportShare=(min+max)/2,shareBand=bandOf(supportShare);
 const direction=['strong','weak'].includes(nativeDirection)?nativeDirection:null,band=direction??shareBand;
 return {policy:STRENGTH_POLICY_VERSION,basis:direction?'native-decision':'support-share-estimate',nativeDirection:direction,supportShare,score:supportShare,range:{min,max},baselineScore:baseline.lower,band,bandKo:direction?bandKo[band]:bandKo[band]+'(추정)',shareBand,
  rangeBands:[...new Set([bandOf(min),bandOf(max)])],masses:baseline.categories,nativeStatus:s.status,nativeCategory:s.category,
  qualitativeRule:s.evidence.qualitativeRule.id,reviewFlags:s.reviewFlags,confirmed:false,sourceIds:[direction?'native-strength-direction':'strength-bands']};
}
function useful(day,strength,native,family,ctx){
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
 // A strong body is ill from its own excess, so the remedy is what controls that
 // excess. It then restates the balance rule and must not count as a second vote.
 const excess=strongSide?(m.resource>=m.peer?'resource':'peer'):null,disease=excess??burden;
 const remedyElement=excess?elementOfGroup(day,excess==='resource'?'wealth':'officer'):Object.keys(totals).sort((a,b)=>totals[b]-totals[a])[0]??null;
 const remedy={disease:{element:elementOfGroup(day,disease),group:disease,groupKo:groupKo[disease]},element:remedyElement,group:remedyElement?groupOfElement(day,remedyElement):null,
  reason:excess?'strong-body-'+excess+'-excess-controlled':'most-observed-native-remedy-element',observedTotals:totals,sharedRuleWith:excess?'balance':null};
 if(remedy.group)remedy.groupKo=groupKo[remedy.group];
 const pattern=patternPick(day,family,weakSide,strongSide,m,ctx);
 const methods={balance,climate,mediation,remedy,pattern},tally={};
 for(const [k,v] of Object.entries(methods))if(v.element&&!(v.sharedRuleWith&&methods[v.sharedRuleWith].element===v.element))(tally[v.element]??=[]).push(k);
 const ranked=Object.entries(tally).sort((a,b)=>b[1].length-a[1].length);
 return {methods,tally:Object.fromEntries(ranked),leading:ranked.length?{element:ranked[0][0],group:groupOfElement(day,ranked[0][0]),methods:ranked[0][1],of:Object.keys(methods).length}:null,
  selection:'editorial-tally-not-a-vote',confirmed:false,sourceIds:['method-pick-rules']};
}
// One pick per ordinary family. The family chapters name their uses by what is
// transparent (透): 煞用食制, 七煞用印, 有煞而用財, 傷官生財, 傷官佩印, 印透官,
// 祿格用官, 祿劫用財 … So visible stems (year, month, hour) decide first and
// body strength only breaks ties. Where a chapter states no condition the choice
// is editorial (bodyRule:'editorial').
const groupOfTenGod={비견:'peer',겁재:'peer',식신:'output',상관:'output',정재:'wealth',편재:'wealth',정관:'officer',편관:'officer',정인:'resource',편인:'resource'};
function patternPick(day,family,weak,strong,m,ctx={}){
 const side=weak?'weak':strong?'strong':'balanced',v=new Set(ctx.visible??[]);
 const P=(g,reason,ids,bodyRule='source')=>pick(day,g,reason,{side,bodyRule,visibleGroups:[...v],sourceIds:ids});
 switch(family){
  case 'killing':
   if(!v.has('officer')&&v.has('wealth'))return P('wealth','hidden-killing-generated-by-visible-wealth',['killing-uses-wealth']);
   if(weak&&m.resource>0)return P('resource','heavy-killing-light-body-uses-resource',['killing-heavy-body-light-resource']);
   if(v.has('output'))return P('output','killing-controlled-by-visible-food',['killing-food-first']);
   if(v.has('resource'))return P('resource','killing-and-visible-resource',['killing-heavy-body-light-resource']);
   if(v.has('peer'))return P('peer','killing-without-food-uses-blade',['killing-uses-blade']);
   return weak?P('resource','heavy-killing-light-body-uses-resource',['killing-heavy-body-light-resource']):P('output','killing-controlled-by-food',['killing-food-first'],'editorial');
  case 'officer':
   if(v.has('resource')&&(v.has('output')||!strong))return P('resource','officer-protected-by-visible-resource',['officer-wealth-or-resource']);
   if(v.has('wealth'))return P('wealth','officer-generated-by-visible-wealth',['officer-wealth-or-resource']);
   if(v.has('resource'))return P('resource','officer-protected-by-visible-resource',['officer-wealth-or-resource']);
   return weak?P('resource','officer-protected-by-resource',['officer-wealth-or-resource','use-by-family'],'editorial'):P('wealth','officer-generated-by-wealth',['officer-wealth-or-resource','use-by-family'],'editorial');
  case 'wealth':
   if(v.has('officer'))return P('officer','wealth-generates-visible-officer',['wealth-strong-body']);
   if(v.has('resource')&&weak)return P('resource','lone-wealth-carries-visible-resource',['wealth-resource-supports-body']);
   if(v.has('output'))return P('output','wealth-fed-by-visible-food',['wealth-strong-body']);
   if(v.has('resource'))return P('resource','wealth-carries-visible-resource',['wealth-resource-supports-body']);
   return weak?P('resource','lone-wealth-carries-resource',['wealth-resource-supports-body'],'editorial'):P(m.officer>0?'officer':'output',m.officer>0?'strong-body-wealth-generates-officer':'strong-body-wealth-fed-by-food',['wealth-strong-body'],'editorial');
  case 'resource':
   if(v.has('officer'))return P('officer','resource-uses-visible-officer',['resource-uses-officer']);
   return strong||!weak?P(m.resource>=m.peer?'wealth':'output',m.resource>=m.peer?'heavy-resource-strong-body-uses-wealth':'strong-body-resource-drains-to-output',['resource-strong-body']):P('officer','resource-generated-by-officer',['use-by-family'],'editorial');
  case 'food':return weak?P('peer','food-needs-strong-body',['use-by-family'],'editorial'):P('wealth','food-generates-wealth',['use-by-family'],'editorial');
  case 'hurting-officer':{
   const metalWater=day==='metal'&&['해','자'].includes(ctx.monthBranch);
   if(v.has('wealth')&&v.has('officer'))return P('officer','hurting-to-wealth-to-officer',['hurting-wealth-to-officer']);
   if(v.has('wealth'))return P('wealth','hurting-officer-generates-visible-wealth',['hurting-wealth-or-resource']);
   if(v.has('officer'))return metalWater?P('officer','metal-water-hurting-sees-officer',['hurting-metal-water-officer']):P('resource','hurting-uses-killing-and-resource',['hurting-killing-resource']);
   if(v.has('resource'))return P('resource','hurting-officer-wears-visible-resource',['hurting-wealth-or-resource']);
   return weak?P('resource','hurting-officer-wears-resource',['hurting-wealth-or-resource']):P('wealth','hurting-officer-generates-wealth',['hurting-wealth-or-resource']);}
  case 'blade':return P(m.officer>0?'officer':'output',m.officer>0?'blade-restrained-by-officer-or-killing':'blade-without-officer-drains-to-output',['blade-officer-killing'],m.officer>0?'source':'editorial');
  case 'peer':return P(v.has('officer')?'officer':v.has('wealth')?'wealth':'output',v.has('officer')?'peer-month-takes-visible-officer':v.has('wealth')?'peer-month-takes-visible-wealth':'peer-month-drains-to-output',['peer-officer-wealth-output']);
  default:return pick(day,null,'family-rule-not-implemented',{family,side});
 }
}
export function estimatePatternUse({dayElement,family,band,masses,visible=[],monthBranch=null}){
 return patternPick(dayElement,family,band==='weak'||band==='weak-leaning',band==='strong'||band==='strong-leaning',masses,{visible,monthBranch});
}
// Reads the combining pair from the candidate id (special:huaqi:stem.combine:<a>-<b>)
// so every stem combination, not only 丙辛, gets the same maintenance reading.
function huaqiState(chart,candidateId,transit){
 const pos=String(candidateId).split(':').at(-1).split('-');
 const members=pos.map(p=>chart.pillars[p]?.stem).filter(Boolean);
 const combo=members.length===2?stemCombination(members[0],members[1]):null;
 const transformed=combo?.associatedElement??null;
 if(!transformed)return {state:'stable',stateKo:stateKo.stable,pair:members,transformedElement:null,supportLayers:[],contestLayers:[],disruptionLayers:[],reason:'pair-not-resolved',sourceIds:['huaqi-maintenance'],actualTransition:null};
 const target=transit.filter(t=>t.layer!=='ilun');
 const support=target.filter(t=>stemInfo(t.stem).element===transformed).map(t=>t.layer);
 const contest=target.filter(t=>members.includes(t.stem)).map(t=>t.layer);
 // A stem equal to a pair member is a contest (爭合), not also a disruption.
 const disrupt=target.filter(t=>!members.includes(t.stem)&&stemInfo(t.stem).element!==transformed&&members.some(m=>{const r=elementRelation(stemInfo(t.stem).element,stemInfo(m).element);return r.type==='control'&&r.direction==='left-to-right';})).map(t=>t.layer);
 const state=disrupt.length&&!support.length?'dissolution-review':support.length&&!disrupt.length&&!contest.length?'transformation-sustained':support.length||disrupt.length||contest.length?'contested':'stable';
 return {state,stateKo:stateKo[state],pair:members,pairPositions:pos,transformedElement:transformed,supportLayers:support,contestLayers:contest,disruptionLayers:disrupt,sourceIds:['huaqi-maintenance'],actualTransition:null};
}
export function projectReadingEstimates(result,{birth,birthBasis,gender,targets}){
 const envelope={version:READING_ESTIMATES_VERSION,sources:READING_ESTIMATE_SOURCES,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['estimates-not-native-judgments','bands-and-pick-rules-editorial','tally-is-not-a-vote','transition-states-not-outcomes','day-layer-reported-separately','sampled-instant-only']};
 if(birthBasis==='provisional-chart')return {...envelope,status:'restricted',strength:null,useful:null,frames:[]};
 const chart=getSaju(birth),day=stemInfo(chart.pillars.day.stem).element;
 const strength=strengthEstimate(chart,result.modules.unified.natal.packet.judgment?.strength);
 const hyps=result.modules.hypothesisSynthesis?.hypotheses??[];
 const preferred=hyps.find(h=>h.kind==='ordinary')?.family??null;
 const native=result.modules.unified.natal.packet.methodReview?.methods??null;
 const ctx={visible:['year','month','hour'].map(k=>chart.pillars[k]?.stem).filter(Boolean).map(x=>groupOfTenGod[tenGodForStem(chart.pillars.day.stem,x)]),monthBranch:chart.pillars.month.branch};
 const usefulEstimate=strength?useful(day,strength,native,preferred,ctx):null;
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
   if(meta.kind==='special')return {candidateId:meta.candidateId,family:meta.family,familyKo:familyKo[meta.family]??null,...huaqiState(chart,meta.candidateId,transit)};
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
