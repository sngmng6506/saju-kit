import {SajuError} from '../../core/error.js';
import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';

export const FUNCTIONAL_PATTERNS_VERSION='functional-patterns-v1-preview';
const positions=['year','month','day','hour'];
const W=['정재','편재'],I=['정인','편인'],B=['비견','겁재'],E=['식신','상관'];
const source='https://www.donglishuzhai.net/chapter/3722.html';
const killingSource='https://donglishuzhai.net/chapter/3752.html';
const binding=(ruleId,...roles)=>({ruleId,roles});
const make=(id,name,hanja,roles,edges,bindings,meaning,conditions,locator='論用神成敗救應',url=source,notation='classical-context-label')=>({
 id,name,hanja,category:'ten-god-functional',notation,source:{type:'classical-text',work:'자평진전',locator,url},
 roles,edges,bindings,traditionalMeaning:meaning,unresolved:conditions
});
const rows=[
 make('food-generates-wealth','식신생재','食神生財',[['식신'],W],[[0,1,'generate']],[binding('wealth-food','helper','target'),binding('food-wealth','target','helper'),binding('wealth-food-controls-killing','helper','target'),binding('peer-wealth-output','helper','wealth')],'식신의 생산·발산이 재성에 이어지는 구조를 긍정적으로 검토한다.',['일간의 감당 능력','식신과 재성의 실제 작용','재생살 등 방해'],'論用神成敗救應',source,'classical-phrase'),
 make('food-controls-killing','식신제살','食神制煞',[['식신'],['편관']],[[0,1,'control']],[binding('killing-food','helper','target'),binding('wealth-food-controls-killing','helper','obstacle'),binding('killing-food-regulation','helper','target')],'식신이 칠살의 압력을 조절하는 구조로 설명한다.',['일간의 감당 능력','식신과 칠살의 균형','인성의 제살 방해'],'論用神成敗救應',source,'classical-phrase'),
 make('hurting-wears-resource','상관패인','傷官佩印',[I,['상관']],[[0,1,'control']],[binding('hurting-resource','helper','target')],'왕한 상관을 통근한 인성으로 조절하는 경우를 성격 후보로 설명한다.',['상관의 왕쇠','인성의 통근 및 작용','재성의 인성 손상'],'論用神成敗救應',source,'classical-phrase'),
 make('killing-generates-resource','살인상생','煞印相生',[['편관'],I],[[0,1,'generate']],[binding('resource-killing','helper','target')],'칠살의 압력을 인성의 생조 경로로 연결하는 전통적 설명이다.',['인성의 보존','일간의 감당','식신제살과의 경합'],'論用神','https://donglishuzhai.net/chapter/3721.html','classical-phrase'),
 make('officer-generates-resource','관인상생','官印相生',[['정관'],I],[[0,1,'generate']],[binding('officer-resource','target','helper'),binding('resource-officer','helper','target')],'정관의 작용과 인성의 생조가 이어지는 구조를 검토한다.',['월령의 격국 맥락','관성과 인성의 실제 작용','형충과 손상']),
 make('wealth-generates-officer','재생관','財生官',[W,['정관']],[[0,1,'generate']],[binding('officer-wealth','helper','target'),binding('wealth-officer','target','helper')],'재성이 정관을 생하는 경로를 검토한다. 재관쌍미의 최종 성립과 동일하지 않다.',['재관의 세력','일간 감당','상관의 극관']),
 make('hurting-generates-wealth','상관생재','傷官生財',[['상관'],W],[[0,1,'generate']],[binding('hurting-wealth','target','helper'),binding('hurting-wealth-killing','target','wealth'),binding('peer-wealth-output','helper','wealth')],'상관의 발산이 재성으로 이어지는 구조다.',['일간의 감당','재성의 실제 작용','재생살'],'論用神成敗救應',source,'classical-phrase'),
 make('hurting-controls-officer','상관견관','傷官見官',[['상관'],['정관']],[[0,1,'control']],[binding('officer-hurting','obstacle','target'),binding('hurting-officer-conflict','target','obstacle'),binding('peer-officer-hurting','obstacle','controller')],'상관과 정관의 극제 관계를 검토하되 금수상관의 예외 및 구응을 고려한다.',['실제 극관','금수상관 예외','인성 등의 구응']),
 make('owl-controls-food','효신탈식','梟神奪食',[['편인'],['식신']],[[0,1,'control']],[binding('food-owl','obstacle','target')],'편인이 식신의 기능을 제한할 수 있으나 공존만으로 탈식을 판단하지 않는다.',['편인의 실제 극식','식신의 필요 여부','재성의 구응'],'論用神','https://donglishuzhai.net/chapter/3721.html','classical-phrase'),
 make('peer-controls-wealth','비겁쟁재','比劫爭財',[B,W],[[0,1,'control']],[binding('wealth-peer','obstacle','target')],'비겁이 재성과 경쟁하는 구조를 검토한다.',['비겁과 재성의 상대 세력','식상통관 및 관성 제어']),
 make('wealth-controls-resource','재극인','財剋印',[W,I],[[0,1,'control']],[binding('resource-wealth','obstacle','target'),binding('resource-wealth-regulation','helper','target')],'필요한 인성의 손상과 과중한 인성의 조절을 구분한다.',['인성의 필요성 및 과중 여부','재성의 실제 극제']),
 make('wealth-generates-killing','재생살','財生煞',[W,['편관']],[[0,1,'generate']],[binding('killing-wealth','obstacle','target'),binding('wealth-killing','target','obstacle'),binding('peer-wealth-killing','wealth','obstacle'),binding('hurting-wealth-killing','wealth','obstacle')],'재성의 생살은 제어 여부에 따라 부담 또는 다른 기능의 일부가 될 수 있다.',['칠살의 제어 여부','일간의 감당','구응 여부']),
 make('wealth-protects-food','재제편인호식','財制偏印護食',[W,['편인'],['식신']],[[0,1,'control'],[1,2,'control']],[binding('food-wealth-rescue','helper','obstacle','target')],'재성이 편인을 제어하여 식신을 보호하는 구응 구조다.',['편인의 실제 극식','재성의 제어 효과','식신의 기능 보존']),
 make('wealth-supplies-insufficient-killing','재자약살','財滋弱煞',[W,I,E,['편관']],[[0,1,'control'],[1,2,'control'],[2,3,'control'],[0,3,'generate']],[],'재성이 인성을 제어하여 식상의 제살을 보존하면서 부족한 칠살을 생할 수 있다는 편관론의 특수 맥락이다.',['칠살 부족 여부','인성의 제살 방해','식상 기능 회복','재성 생살의 순효과'],'論偏官',killingSource)
];
export function listFunctionalPatterns(){return structuredClone(rows);}
export function getFunctionalPattern(id){return structuredClone(rows.find(r=>r.id===id)??null);}
function inventory(p){
 return positions.flatMap(position=>{
  const q=p[position];if(!q)return [];
  const make=(stem,layer,id,hiddenRole=null)=>({id,position,stem,layer,hiddenRole,tenGod:tenGodForStem(p.day.stem,stem)});
  return [...(position==='day'?[]:[make(q.stem,'visible','visible:'+position)]),...getHiddenStems(q.branch).map(h=>make(h.stem,'hidden','hidden:'+position+':'+h.stem,h.role))];
 });
}
const key=(candidateId,ruleId,witnessId)=>JSON.stringify([candidateId,ruleId,witnessId]);
export function analyzeFunctionalPatterns(input){
 if(!input||input.policy!==FUNCTIONAL_PATTERNS_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||(input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))throw new SajuError('functional-pattern-input','십성 조합 정책과 출생 근거를 확인해 주세요.');
 return projectFunctionalPatterns(prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true}),input);
}
// Request-local native data only. Never infer a route from actor overlap.
export function projectFunctionalPatterns(prepared,input){
 const p=validateNatalPillars(prepared.saju),completeHour=!!p.hour;
 const base={version:FUNCTIONAL_PATTERNS_VERSION,completeHour,catalogSize:rows.length,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['occurrence-coexistence-not-effective-action','native-hypothesis-not-confirmed-formation','selected-ordinary-candidates-only','route-absence-not-evidence-of-no-action','no-universal-classical-rule','no-new-judgment']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',nativeScope:'restricted',actors:[],patterns:[],links:[]};
 const actors=inventory(p);
 const m=prepared.knowledge.mechanismKnowledge,scope=m.scope;
 const native=scope==='selected-ordinary-hypothesis'?m.witnesses:[];
 const nativeIndex=new Map(native.map(w=>[key(w.candidateId,w.ruleId,w.witnessId),w]));
 const chosen=new Set(prepared.knowledge.judgment.pattern?.candidateIds??[]);
 const compounds=scope==='selected-ordinary-hypothesis'?(prepared.bundle.compoundEvidence?.compoundReview??[]).filter(c=>chosen.has(c.candidateId)):[];
 const ref=w=>({candidateId:w.candidateId,ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,state:w.structuralState,conditions:structuredClone(w.conditions),source:w.source,threat:structuredClone(w.threat??null)});
 const patterns=listFunctionalPatterns().map(r=>{
  const roleInventory=r.roles.map((g,i)=>({role:i,tenGods:g,actorIds:actors.filter(a=>g.includes(a.tenGod)).map(a=>a.id)}));
  const missing=roleInventory.some(x=>!x.actorIds.length);
  const coexistence=missing?(completeHour?'not-matched':'undetermined'):'structural-match';
  const witnesses=[];
  for(const b of r.bindings)for(const w of native.filter(w=>w.ruleId===b.ruleId)){
   const ids=b.roles.map(k=>w.participants?.[k]?.id);
   if(ids.length!==r.roles.length||new Set(ids).size!==ids.length||!ids.every((id,i)=>roleInventory[i].actorIds.includes(id)))continue;
   witnesses.push({participantIds:ids,routeRefs:[ref(w)],kind:'native-route',effective:null});
  }
  if(r.id==='wealth-supplies-insufficient-killing')for(const c of compounds)for(const motif of (c.motifs??[]).filter(x=>x.id==='killing-wealth-rescue-with-killing-supply'))for(const w of motif.witnesses){
   const ids=[w.paths.wealthControlsResource.from,w.paths.resourceObstructsOutput.from,w.paths.outputControlsKilling.from,w.paths.outputControlsKilling.to];
   if(new Set(ids).size!==4||!ids.every((id,i)=>roleInventory[i].actorIds.includes(id)))continue;
   const refs=[w.left,w.right,w.boundThreat].map(x=>nativeIndex.get(key(c.candidateId,x.ruleId,x.witnessId)));
   if(refs.some(x=>!x))continue;
   const [a,b,t]=refs;
   if(a.participants?.helper?.id!==ids[0]||a.participants?.obstacle?.id!==ids[1]||a.participants?.food?.id!==ids[2]||a.participants?.target?.id!==ids[3]||b.participants?.obstacle?.id!==ids[0]||b.participants?.target?.id!==ids[3]||t.participants?.obstacle?.id!==ids[1]||t.participants?.food?.id!==ids[2]||t.participants?.target?.id!==ids[3])continue;
   witnesses.push({participantIds:ids,routeRefs:refs.map(ref),kind:'native-bound-compound',motifId:motif.id,effective:null});
  }
  const unique=[...new Map(witnesses.map(w=>[JSON.stringify([w.participantIds,w.routeRefs.map(x=>key(x.candidateId,x.ruleId,x.witnessId))]),w])).values()];
  return {...r,status:unique.length?'native-route-linked':coexistence,coexistence,roleInventory,witnesses:unique,actualFormation:null};
 });
 // Shared route references do not imply two independent confirmations.
 const shared=new Map();
 for(const r of patterns)for(const w of r.witnesses)for(const x of w.routeRefs){
  const k=key(x.candidateId,x.ruleId,x.witnessId);
  if(!shared.has(k))shared.set(k,new Set());shared.get(k).add(r.id);
 }
 const links=[...shared].filter(([,ids])=>ids.size>1).map(([routeKey,ids])=>({routeKey,patternIds:[...ids],independentEvidence:false}));
 return {...base,status:completeHour?'diagnostic':'partial',nativeScope:scope,actors,patterns:input.includeNonMatches?patterns:patterns.filter(r=>r.status!=='not-matched'),links};
}
