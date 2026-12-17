// V17 editorial claim contract: references are relative to the V16 brief.
export const INTERPRETATION_PLAN_VERSION='interpretation-plan-v1-preview';
const list=x=>Array.isArray(x)?x:[];
const sectionOrder=['foundation','primary-classification','surface-structure','alternative-hypotheses','formation-conditions','strength-and-methods','conditional-tensions','latent-structure','temporal','supplementary'];
const esc=k=>String(k).replaceAll('~','~0').replaceAll('/','~1');
const path=(...p)=>'/'+p.map(esc).join('/');
const read=(o,p)=>p.split('/').slice(1).reduce((v,k)=>v?.[k.replaceAll('~1','/').replaceAll('~0','~')],o);
const kinds=x=>Object.entries(x??{}).filter(([,v])=>v.total>0).map(([k])=>k);
const koreanKind={support:'성격 검토',damage:'파격 검토',rescue:'구응 검토'};
const labels={wood:'목',fire:'화',earth:'토',metal:'금',water:'수'};
const jointText={'joint-model-witness':'모형상 함께 성립할 수 있는 근거 조합이 있으나 실제 동시 성립은 미확정','joint-model-conflict':'검토한 모형에서 조건 충돌이 있으나 일반적 교리상의 절대 배타성을 뜻하지 않음',unresolved:'양립 여부 미확정'};
const isTension=x=>list(x.crossTensions).length>0||list(x.withinHypothesisTensions).length>0||x.state==='cross-hypothesis-tension';
function sharedWitnesses(brief){
 const n=brief.natal;
 const related=new Map();
 const family=new Map(n.hypotheses.flatMap(h=>list(h.variants).map(v=>[v.candidateId,h.id])));
 for(const [i,v] of n.variants.entries())for(const [kind,rows] of Object.entries(v.routes??{}))for(const [j,row] of list(rows.items).entries()){
  const id=family.get(v.candidateId);
  if(!id||!row.witnessId||!row.ruleId)continue;
  const key=JSON.stringify([id,kind,row.ruleId,row.witnessId]);
  const g=related.get(key)??{scope:'natal',hypothesisId:id,kind,ruleId:row.ruleId,witnessId:row.witnessId,occurrences:[],independentConfirmation:false};
  g.occurrences.push({candidateId:v.candidateId,briefPointer:path('natal','variants',i,'routes',kind,'items',j)});
  related.set(key,g);
 }
 for(const [fi,f] of brief.frames.entries())for(const [vi,v] of f.variants.entries())for(const [kind,rows] of Object.entries(v.routeGroups??{}))for(const [ri,row] of list(rows.items).entries()){
  const id=family.get(v.candidateId);
  if(!id||!row.exampleWitnessId||!row.ruleId)continue;
  const key=JSON.stringify(['temporal',fi,id,kind,row.ruleId,row.exampleWitnessId,row.requiredTransitLayers,row.arrivalIds]);
  const g=related.get(key)??{scope:'temporal-example-only',frameIndex:fi,hypothesisId:id,kind,ruleId:row.ruleId,witnessId:row.exampleWitnessId,requiredTransitLayers:row.requiredTransitLayers,arrivalIds:row.arrivalIds,occurrences:[],independentConfirmation:false};
  g.occurrences.push({candidateId:v.candidateId,briefPointer:path('frames',fi,'variants',vi,'routeGroups',kind,'items',ri)});
  related.set(key,g);
 }
 return [...related.values()].filter(g=>new Set(g.occurrences.map(x=>x.candidateId)).size>1);
}
export function projectInterpretationPlan(brief){
 const claims=[];
 function add(id,section,modality,label,briefPointers,required=false){
  if(briefPointers.some(p=>read(brief,p)===undefined))throw Error('interpretation plan pointer missing: '+id);
  claims.push({id,section,modality,label,briefPointers,required,actualOutcome:null});
 }
 const base={version:INTERPRETATION_PLAN_VERSION,status:brief.status,sourceVersion:brief.version,pointerBasis:'interpretation-brief-relative-json-pointer',selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['editorial-order-not-probability','no-free-text-semantic-validation','no-confirmed-formation-from-candidate','unknown-not-absent','shared-witnesses-not-independent-confirmation','internal-composition-not-personality','symbolic-not-causal','no-event-prediction','bounded-brief-not-full-native-inventory']};
 add('chart','foundation','observation','원국·일간 및 표면 오행 분포', ['/chart'],true);
 if(!brief.completeHour)add('hour-unavailable','foundation','unresolved','출생 시주가 완전하지 않아 시간·시지 및 관련 구조를 확정할 수 없음',['/completeHour'],true);
 if(!brief.natal){
  add('restricted','foundation','unresolved','출생 근거 제한으로 중립 명식 외 통변 유보',['/birthBasis','/status'],true);
  return {...base,sections:sectionOrder.filter(s=>claims.some(c=>c.section===s)).map(id=>({id,claimIds:claims.filter(c=>c.section===id).map(c=>c.id)})),claims,sharedWitnesses:[],coverage:{nativeHypotheses:0,temporalFrames:0,requestedFrames:brief.requested.temporalFrames}};
 }
 const n=brief.natal;
 if(n.classification)add('classification','primary-classification',n.classification.hypothesis?'classification-context':'unresolved','월령·투간에 따른 일반격 우선 분류 (실제 성격과 구분)',['/natal/classification'],true);
 else add('classification-unavailable','primary-classification','unresolved','월령 기준 분류 근거가 제공되지 않음',['/natal/classification'],true);
 if(!n.hypotheses.length)add('hypotheses-unavailable','primary-classification','unresolved','격국 가설 목록을 평가할 수 없는 범위',['/natal/hypotheses'],true);
 for(const [i,h] of n.hypotheses.entries()){
  const primary=n.primaryHypothesisIds.includes(h.id);
  add('hypothesis:'+h.id,primary?'primary-classification':'alternative-hypotheses',primary?'classification-context':'conditional',h.label+(primary?' 우선 분류 맥락':' 조건부 후보')+' — 성격·양립 미확정',[path('natal','hypotheses',i)],true);
 }
 if(n.formation)add('formation','primary-classification','conditional','특수격과 일반격의 적용 범위 및 성립 조건',['/natal/formation'],true);
 for(const [i,x] of n.surface.entries())add('surface:'+x.patternId,'surface-structure','observation',x.name+' 표면 조합 관측 — 성격 또는 성격적 특질의 확정 아님',[path('natal','surface',i),'/chart/structure'],true);
 if(n.hourSingle)add('hour-screen','surface-structure',n.hourSingle.status==='structural-match'?'observation':'conditional','시상일위 일반화 검토 — 표면과 지장간 확장 결과를 별도로 설명',['/natal/hourSingle'],n.hourSingle.status==='structural-match');
 if(n.latent.length)add('latent-scope','latent-structure','conditional','표면에 드러나지 않은 잠재 구조는 보조 해석으로만 사용',['/natal/latent'],true);
 for(const [i,x] of n.latent.entries())add('latent:'+x.patternId,'latent-structure','conditional',x.name+' 지장간 잠재 구조 — 실제 투간·통근·작용 조건 필요',[path('natal','latent',i)]);
 if(n.internal.length)add('internal','supplementary','context-only','동일 지지 내부 지장간 구성 — 독립 작용 및 성향 근거로 사용하지 않음',['/natal/internal']);
 add('strength','strength-and-methods',n.strength?.direction?'native-review':'unresolved','강약 원본 판단 및 미확정 근거를 유지',['/natal/strength'],true);
 add('useful','strength-and-methods',n.useful?.element?'native-review':'unresolved','용신 원본 판단 — 단일 용신 임의 선정 금지',['/natal/useful'],true);
 for(const k of ['balance','climate','mediation','remedy'])if(n.methods?.[k])add('method:'+k,'strength-and-methods','conditional',({balance:'억부: 강약 가정별 후보',climate:'조후: 정확한 천간과 조건부 대안',mediation:'통관: 매개 관계 후보',remedy:'병약: 병과 약의 조건부 대응'})[k],[path('natal','methods',k)],k==='balance'||k==='climate');
 for(const [i,v] of n.variants.entries())if(kinds(v.routes).length||v.conditionInventory.total||v.specialPair){
  add('variant:'+v.candidateId,'formation-conditions','conditional','후보별 성패구응 조건과 관측 경로 — 근거 개수는 강도 아님',[path('natal','variants',i)],n.hypotheses.some(h=>n.primaryHypothesisIds.includes(h.id)&&h.variants.some(x=>x.candidateId===v.candidateId)));
 }
 for(const [i,j] of n.jointReviews.items.entries()){
  add('joint:'+i,'conditional-tensions','conditional',jointText[j.state]??'모형상 양립 검토 — 실제 양립 미확정',[path('natal','jointReviews','items',i)],j.state==='joint-model-conflict'||j.state==='joint-model-witness'||j.hypothesisIds.some(id=>n.primaryHypothesisIds.includes(id)));
 }
 for(const [i,x] of n.directions.entries())if(isTension(x))add('direction:'+x.element,'conditional-tensions','conditional',(labels[x.element]??x.element)+' 오행의 가설별 지지·반대 작용이 상충 — 단일 길흉 결론 금지',[path('natal','directions',i)],true);
 for(const [i,f] of brief.frames.entries()){
  const fp=path('frames',i);add('frame:'+i,'temporal',f.coverage==='hypothesis-temporal-review-unavailable'?'unresolved':'conditional','요청한 행운 표본과 누락 범위 — 원국 재분류 또는 사건 예측 아님',[fp],true);
  for(const [j,v] of f.variants.entries())if(kinds(v.routeGroups).length||v.specialConditions.length||v.specialLayers.length){
   const ks=kinds(v.routeGroups);
   add('frame:'+i+':variant:'+v.candidateId,'temporal','conditional',(ks.map(k=>koreanKind[k]??k).join('·')||'특수격 유지 조건')+' — 후보 및 정확한 행운 층위에 한정',[path('frames',i,'variants',j)],true);
  }
  for(const [j,t] of f.tensions.items.entries())add('frame:'+i+':tension:'+j,'temporal','conditional','격국 작용과 가정별 용신 방향의 상충 — 동일 행운 성분·층위 범위에서만 설명',[path('frames',i,'tensions','items',j)],true);
  if(f.touqing)add('frame:'+i+':touqing','temporal','conditional','지장간과 일치하는 행운 천간의 투청 검토 — 잠재 조건 변화이며 성격 확정 아님',[path('frames',i,'touqing')]);
 }
 if(n.bodyViews.length)add('body','supplementary','context-only','기준 천간별 체용 관점 — 일간 기준 판단을 대체하지 않음',['/natal/bodyViews']);
 if(n.namedPatterns.items.length)add('named','supplementary','context-only','고전·명명 구조 관측 — 명칭 귀속 및 성립 제한 유지',['/natal/namedPatterns']);
 add('auxiliary','supplementary','context-only','신살·십이운성 및 보조 주기 — 전통적 상징으로만 사용',['/natal/auxiliary']);
 const sections=sectionOrder.filter(s=>claims.some(c=>c.section===s)).map(id=>({id,claimIds:claims.filter(c=>c.section===id).map(c=>c.id)}));
 if(new Set(claims.map(c=>c.id)).size!==claims.length)throw Error('interpretation claim identity collision');
 return {...base,sections,claims,sharedWitnesses:sharedWitnesses(brief),coverage:{nativeHypotheses:n.hypotheses.length,temporalFrames:brief.frames.length,requestedFrames:brief.requested.temporalFrames}};
}
// Structural audit of the claims an LLM declares. No check of natural-language
// entailment: a consumer must independently review whether prose matches declarations.
export function validateInterpretationDraft(plan,items){
 if(plan?.version!==INTERPRETATION_PLAN_VERSION||!Array.isArray(plan.claims)||!Array.isArray(items))throw TypeError('interpretation plan and draft claim array required');
 const expected=new Map(plan.claims.map(c=>[c.id,c])),seen=new Set(),valid=new Set(),errors=[];
 for(const [index,item] of items.entries()){
  const c=expected.get(item?.claimId);
  if(!c){errors.push({index,code:'unknown-claim',claimId:item?.claimId??null});continue;}
  const previousErrors=errors.length;
  if(seen.has(c.id))errors.push({index,code:'duplicate-claim',claimId:c.id});
  if(item.modality!==c.modality)errors.push({index,code:'modality-mismatch',claimId:c.id,expected:c.modality});
  // References must be the complete scope, not a cherry-picked subset.
  const refs=item.briefPointers;
  if(!Array.isArray(refs)||refs.length!==c.briefPointers.length||new Set(refs).size!==refs.length||c.briefPointers.some(p=>!refs.includes(p)))errors.push({index,code:'scope-mismatch',claimId:c.id});
  seen.add(c.id);if(errors.length===previousErrors)valid.add(c.id);
 }
 const missingRequired=plan.claims.filter(c=>c.required&&!valid.has(c.id)).map(c=>c.id);
 return {status:errors.length||missingRequired.length?'review-required':'structural-pass',errors,missingRequired,acceptedClaimCount:valid.size,freeTextValidated:false,actualOutcome:null};
}
