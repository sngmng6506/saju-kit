// H6-E: narrow source-conditional conclusions; no universal efficacy authority.
import {reviewJointTransformation} from './joint-transformation.mjs';
import {transformationInventory} from './transformation-inventory.mjs';
export const TRANSFORMATION_SOURCE_POLICY_VERSION='transformation-source-policy-v1';
const registry={
 'xu-local-metal':{source:'XU',scope:'non-day-pair',conclusion:'transformed',basis:'Yi-Geng on Shen/You; local branch support, explicit source example'},
 'xu-local-wood':{source:'XU',scope:'non-day-pair',conclusion:'transformed',basis:'Ding-Ren on Hai/Yin; explicit source example'},
 'xu-local-fire':{source:'XU',scope:'non-day-pair',conclusion:'transformed',basis:'Wu-Gui on Si/Wu; explicit source example'},
 'xu-zi-chou-earth':{source:'XU',scope:'six-harmony',conclusion:'transformed',basis:'Zi-Chou with visible Wu, Ji and Ding; literal narrow source prototype'},
 'xu-zi-chou-water':{source:'XU',scope:'six-harmony',conclusion:'not-transformed',basis:'Zi-Chou with visible Ren and Gui; literal narrow source prototype'},
 'xu-bing-xin-three':{source:'XU',scope:'day-master',conclusion:'not-transformed',basis:'three Bing compete for one Xin day stem, explicit source case; not generic competition veto'},
 'dt-ren-spring':{source:'DT_REN',scope:'day-master',conclusion:'true-transformation',basis:'Ren day paired with Ding in Mao month, rooted wood, sitting on Wu; narrow case-derived prototype, not universal condition'},
 'dt-false-root-resource':{source:'DT_FALSE',scope:'day-master',conclusion:'false-transformation',basis:'day-root or resource retention despite transformation support; only a review reason, not categorical conclusion'}
};
const sources={
 XU:{work:'子平真詮評註',section:'論十干合而不合, appended transformation discussion',url:'https://www.ncc.com.tw/fate/paleo/bg/bg_032.htm'},
 DT_REN:{work:'滴天髓闡微',section:'化象',url:'https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/047/'},
 DT_FALSE:{work:'滴天髓闡微',section:'假化',url:'https://guoxue3000.com/tw/books/378/chapters/53'}
};
const pairKey=a=>[...a].sort().join('');
const same=(a,b)=>pairKey(a)===pairKey(b);
const state=(row,id)=>row?.state??null;
function evaluate(node,local,inventory,complete){
 const {pillars,visible,hidden}=inventory,day=pillars.day.stem;
 const family=node.family,scope=family==='stem-pair'?(node.positions.includes('day')?'day-master':'non-day-pair'):family;
 const chars=node.positions.map(p=>pillars[p][node.layer]);
 const branches=node.positions.map(p=>pillars[p].branch);
 const stems=visible.map(v=>v.stem);
 const facts=[],rules=[];
 const fact=(id,value,refs)=>{const f={id,state:value===null?'unresolved':value?'observed':'not-observed',refs};facts.push(f);return id;};
 const rule=(id,premises,kind='source-prototype')=>{
  const missing=premises.filter(p=>facts.find(f=>f.id===p).state!=='observed');
  rules.push({id,...registry[id],kind,premises,unmet:missing,status:missing.length?'unresolved':'matched',authority:false});
 };
 const stemRefs=visible.map(v=>'stem:'+v.position);
 const branchRefs=node.positions.map(p=>'branch:'+p);
 const completeFact=fact('complete-chart',complete?true:null,['chart:hour']);
 if(scope==='non-day-pair'){
  for(const [id,pair,localBranches] of [['xu-local-metal',['을','경'],['신','유']],['xu-local-wood',['정','임'],['해','인']],['xu-local-fire',['무','계'],['사','오']]]){
   const pattern=fact(id+':local-pair',same(chars,pair)&&same(branches,localBranches),[...node.slots,...branchRefs]);
   rule(id,[completeFact,pattern]);
  }
 }
 if(scope==='six-harmony'&&same(chars,['자','축'])){
  const earth=fact('zi-chou-earth-literal-support',['무','기','정'].every(c=>stems.includes(c)),stemRefs);
  const water=fact('zi-chou-water-literal-support',['임','계'].every(c=>stems.includes(c)),stemRefs);
  rule('xu-zi-chou-earth',[completeFact,earth]);rule('xu-zi-chou-water',[completeFact,water]);
 }
 if(scope==='day-master'){
  const triple=fact('three-bing-one-xin',day==='신'&&same(chars,['병','신'])&&stems.filter(c=>c==='병').length===3,stemRefs);
  rule('xu-bing-xin-three',[completeFact,triple]);
  const spring=fact('ren-ding-mao-wu',day==='임'&&same(chars,['정','임'])&&pillars.month.branch==='묘'&&pillars.day.branch==='오',['stem:day','branch:day','branch:month',...node.slots]);
  const wood=fact('substantial-wood-root',hidden.some(h=>h.element==='wood'&&h.role!=='residual'),hidden.filter(h=>h.element==='wood'&&h.role!=='residual').map(h=>'branch:'+h.position));
  rule('dt-ren-spring',[completeFact,spring,wood]);
  const retention=fact('false-context-review',state(local.judgments['false-transformation-context'])==='supported'||state(local.judgments['false-transformation-context'])==='conflicting',[node.id+':false-transformation-context']);
  rule('dt-false-root-resource',[completeFact,retention],'review-reason');
 }
 const matched=rules.filter(r=>r.status==='matched'&&r.kind==='source-prototype');
 const conclusions=[...new Set(matched.map(r=>r.conclusion))];
 const reviewReasons=rules.filter(r=>r.status==='matched'&&r.kind==='review-reason').map(r=>r.id);
 const localStates=Object.fromEntries(Object.entries(local.judgments).map(([id,v])=>[id,v.state]));
 // No closed-world negation, no source vote, no rule failure -> opposite.
 // A source prototype is a conditional reading, not an established sufficient condition.
 const blockers=[
  ...(!complete?['missing-hour']:[]),
  ...(!node.allocationEligible?['allocation-scope:'+node.allocationExclusion]:[]),
  ...(!matched.length?['no-matched-source-prototype']:[]),
  ...(conclusions.length>1?['conflicting-source-prototypes']:[]),
  ...(reviewReasons.length?['unresolved-retention-or-insufficiency']:[]),
  ...(Object.values(localStates).includes('conflicting')?['conflicting-local-context']:[])
 ];
 const conditionalConclusion=complete&&conclusions.length===1?conclusions[0]:null;
 return {candidateId:node.id,scope,target:node.target,facts,rules,localStates,reviewReasons,blockers,
  sourceConditionalConclusion:conditionalConclusion,sourceConditionalStatus:!complete?'partial':conclusions.length>1?'conflicting':conditionalConclusion?'matched-prototype':'unresolved',
  sufficientConditionsValidated:false,necessaryConditionsValidated:false,transformation:null,effectConfirmed:null,selectionAuthority:false};
}
export function reviewTransformationSourcePolicy(saju){
 const joint=reviewJointTransformation(saju),inventory=transformationInventory(saju);
 const rows=new Map([...joint.localReviews.stem.candidates,...joint.localReviews.six.candidates,...joint.localReviews.group.candidates].map(r=>[r.id,r]));
 const candidates=joint.nodes.map(n=>evaluate(n,rows.get(n.id),inventory,joint.completeHour));
 return {version:TRANSFORMATION_SOURCE_POLICY_VERSION,status:joint.status,completeHour:joint.completeHour,candidates,
  sourceRegistry:JSON.parse(JSON.stringify(sources)),selectedScenario:null,transformation:null,selectionAuthority:false,
  limitations:['source-prototype-not-sufficient-condition','development-exposed','no-independent-adjudication','no-global-priority','no-effective-conversion']};
}
