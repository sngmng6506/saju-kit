import {listFunctionalPatterns} from './functional-patterns-v1.js';

export const TEN_GOD_NARRATIVE_VERSION='surface-first-ten-god-narrative-v1-preview';
// Editorial plain-language glosses of traditional functional relationships,
// never personality findings, activation forecasts or new formation rules.
const themes={
 'food-generates-wealth':'배운 것을 만들어 내는 능력과 실질적인 성과를 연결하는 관계',
 'food-controls-killing':'기술과 생산적인 활동으로 압박이나 까다로운 과제를 조절하는 관계',
 'hurting-wears-resource':'표현력과 비판적 사고를 학습·검토·전문 지식으로 다듬는 관계',
 'killing-generates-resource':'압박이나 책임을 학습과 전문성으로 연결하는 관계',
 'officer-generates-resource':'규칙·책임과 학습·지원이 서로 이어지는 관계',
 'wealth-generates-officer':'실질적 자원과 사회적 역할·책임을 연결하는 관계',
 'hurting-generates-wealth':'표현과 아이디어를 실질적인 성과로 연결하는 관계',
 'hurting-controls-officer':'자율적인 표현과 규칙·책임 사이의 긴장을 검토하는 관계',
 'owl-controls-food':'깊은 검토나 학습이 생산과 표현을 제한할 수 있는 관계',
 'peer-controls-wealth':'동료·경쟁 관계와 자원 배분 사이의 긴장을 검토하는 관계',
 'wealth-controls-resource':'실용적 성과와 학습·지원 사이의 조절 또는 긴장 관계',
 'wealth-generates-killing':'실질적인 자원과 외부 요구·압박이 이어지는 관계',
 'wealth-protects-food':'실질적인 자원이 과도한 검토를 조절하여 생산을 돕는 조건부 관계',
 'wealth-supplies-insufficient-killing':'부족한 외부 요구를 자원이 보완하면서 생산 기능을 유지하는 복합 조건부 관계'
};
const copy=structuredClone;
function representative(witnesses,field,comparisonIndex,predicate=()=>true){
 // A local example makes the location comprehensible, not more powerful.
 const local=witnesses.findIndex(w=>predicate(w)&&(w.placement==='same-pillar'||w.placement==='within-single-branch'));
 const witnessIndex=local<0?witnesses.findIndex(predicate):local,w=witnesses[witnessIndex];
 if(!w)throw Error('missing narrative witness');
 return {comparisonIndex,field,witnessIndex,actorIds:copy(w.actorIds),edgeReviewIds:copy(w.edgeReviewIds),placement:w.placement,depth:w.depth};
}
export function projectTenGodNarrative(contrast){
 const base={version:TEN_GOD_NARRATIVE_VERSION,status:contrast.status,completeHour:contrast.completeHour,
  policy:'surface-first-editorial-not-strength',surfaceDefinition:'visible-stems-and-branch-principal',selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  surfacePatterns:[],latentSupplements:[],unresolvedSurfacePatternIds:[],internalComposition:[],
  guidance:[
   '십성 조합의 기본 해설은 천간과 지지 본기로 확인되는 표면 구조에 한정한다.',
   '천간과 중기·여기가 연결된 조합은 조건부 작용 검토로만 설명한다. 지장간끼리만 구성된 조합은 내부 구성 정보이며 성격·기질 해설에서 제외한다.',
   '표면에 이미 있는 조합의 추가 지장간 증거는 중복 해설하지 않고 보완 조건으로만 다룬다.',
   '중기·여기, 투간·통근, 실제 작용 및 방해 조건을 확인한다. 원국에 있다는 사실만으로 발현이나 행운 활성화를 주장하지 않는다.',
   '격국·성패구응·용신의 원본 판정에는 기존 지장간 근거를 그대로 사용한다. 이 해설 순서는 학파 공통 법칙이나 중요도·확률 순위가 아니다.'
  ]};
 if(contrast.status==='restricted')return {...base,guidance:['출생 근거가 잠정적이므로 십성 조합 해설을 제공하지 않는다.']};
 const rules=new Map(listFunctionalPatterns().map(r=>[r.id,r]));
 const locals=contrast.localWitnessReviews;
 for(const [i,c] of contrast.functionalComparisons.entries()){
  const rule=rules.get(c.patternId);
  if(!rule||!themes[c.patternId])throw Error('functional narrative definition missing');
  const row={patternId:c.patternId,name:c.name,theme:themes[c.patternId],
   traditionalContext:rule.traditionalMeaning,reviewConditions:copy(rule.unresolved),actualFormation:null,actualEffect:null};
  const mixed=w=>w.actorIds.some(id=>id.startsWith('visible:')),internal=w=>!mixed(w);
  const localIds=(visibility,predicate=()=>true)=>locals.filter(p=>p.patternId===c.patternId&&p.witnesses.some(w=>w.visibility===visibility&&predicate(w))).map(p=>p.positionPatternId);
  if(c.surfaceStatus==='undetermined')base.unresolvedSurfacePatternIds.push(c.patternId);
  if(c.surfaceWitnessCount)base.surfacePatterns.push({...row,tier:'primary-surface',scope:'observed-structure-not-formation',
   localPatternIds:localIds('surface'),example:representative(c.surfaceWitnesses,'surfaceWitnesses',i)});
  if(c.hiddenParticipantCounts['visible-and-hidden'])base.latentSupplements.push({...row,tier:'supplementary-hidden',
   scope:c.surfaceWitnessCount?'surface-pattern-supplement':c.surfaceStatus==='undetermined'?'surface-unresolved':'hidden-only-observed',
   localPatternIds:localIds('hidden-required',mixed),
   observedDepths:Object.keys(c.hiddenParticipantDepthCounts['visible-and-hidden']).filter(d=>c.hiddenParticipantDepthCounts['visible-and-hidden'][d]>0),
   example:representative(c.hiddenWitnessExamples,'hiddenWitnessExamples',i,mixed),
   interpretationScope:'conditional-action-review-not-trait',
   activationReview:['추가 지장간의 투간·통근·접근 여부','조합의 실제 생극 및 방해·구응 조건','행운에서 조건 변화 여부'],
   actualActivation:null});
  if(c.hiddenParticipantCounts['hidden-only'])base.internalComposition.push({patternId:c.patternId,name:c.name,scope:'composition-only-not-interpretation',
   localPatternIds:localIds('hidden-required',internal),witnessCount:c.hiddenParticipantCounts['hidden-only'],example:representative(c.hiddenWitnessExamples,'hiddenWitnessExamples',i,internal),actualEffect:null});
 }
 return base;
}
