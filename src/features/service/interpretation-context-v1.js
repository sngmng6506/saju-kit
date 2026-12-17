// Request-local, path-only index. No engine decisions or duplicate evidence
// votes; the original comprehensive result remains the authority.
export const INTERPRETATION_CONTEXT_VERSION='balanced-interpretation-context-v1-preview';
const root=['modules','unified','natal'],packet=[...root,'packet'],chart=['modules','unified','chart'];
const key=JSON.stringify,uniq=xs=>[...new Set(xs)];
const read=(o,p)=>p.reduce((v,k)=>v!=null&&Object.hasOwn(v,k)?v[k]:undefined,o);
const pointer=p=>'/'+p.map(k=>String(k).replaceAll('~','~0').replaceAll('/','~1')).join('/');
const meaningful=v=>v!==undefined&&v!==null&&(!Array.isArray(v)||v.length>0);
const domains=[
 ['structure','원국·계절·강약'],['pattern','격국·성패구응'],['useful','용신·통관·병약'],
 ['disposition','기질·성격'],['learning','학습·역량'],['career','직업·사회활동'],
 ['wealth','재물·경제활동'],['social','사회관계'],['relationships','연애·결혼'],
 ['family','부모·형제·자녀·양가'],['temporal','행운·시기'],['symbolic','물상·고전 조합·보조 상징']
];
const domainTopics=['disposition','learning','career','wealth','social','relationships'];
const usefulMethods=['pattern','balance','climate','mediation','remedy'];
// Presence of a returned module is not evidence that its judgment succeeded.
export function projectInterpretationContext(result){
 const restricted=result.status==='restricted',refs=[],byPath=new Map();
 const add=(path,kind,method,scope='natal')=>{
  const v=read(result,path);if(!meaningful(v))return null;
  const k=key(path);if(byPath.has(k))return byPath.get(k);
  const id='I'+(refs.length+1);
  refs.push({id,pointer:pointer(path),kind,method,scope,independentEvidence:false});
  byPath.set(k,id);return id;
 };
 const addMany=(prefix,fields,kind,method,scope)=>fields.map(k=>add([...prefix,k],kind,method,scope)).filter(Boolean);
 const rows=(prefix,kind,method,scope,predicate=()=>true)=>{
  const a=read(result,prefix);return Array.isArray(a)?a.flatMap((v,i)=>predicate(v,i)?[add([...prefix,i],kind,method,scope)].filter(Boolean):[]):[];
 };
 const chartId=add([...chart,'pillars'],'observation','calendar');
 const limitations=addMany([],['status','completeHour','birthBasis','moduleStatuses','limitations'],'limitation','scope');
 const common=[chartId,...limitations].filter(Boolean);
 const empty=()=>({evidenceIds:[],contextIds:[],status:'unavailable',reason:'no-applicable-evidence'});
 if(restricted)return {version:INTERPRETATION_CONTEXT_VERSION,status:'restricted',references:refs,
  evidenceAggregation:{methods:[],sharedEvidencePolicy:'no-independent-vote',actualOutcome:null},
  crossMethodAgreement:[],crossMethodConflict:[],sharedMethodContexts:[],domainCoverage:domains.map(([id,label])=>({id,label,...empty(),status:'restricted',reason:'provisional-chart',contextIds:common})),
  interpretationPriority:{requiredDomainIds:domains.map(x=>x[0]),sections:[],policy:'restricted-scope-only',actualPriority:null},
  interpretationGuidance:['출생 근거가 잠정적이므로 원국과 제한만 설명한다.'],selectionAuthority:false,empiricallyValidated:false,actualOutcome:null};
 const j=read(result,[...packet,'judgment'])??{},m=read(result,[...packet,'methodReview']);
 const structure=add([...chart,'structure'],'observation','structure');
 const judgment=Object.fromEntries(Object.keys(j).map(k=>[k,add([...packet,'judgment',k],'native-judgment',k)]));
 const native=addMany(packet,['priority','special','alternatives','units','routes','actors','objectives','conditions','conflictReview','recoveryLinks'],'native-conditional','pattern');
 const methodRefs=Object.fromEntries(usefulMethods.map(k=>[k,add([...packet,'methodReview','methods',k],'method-context',k)]));
 const methodScope=addMany([...packet,'methodReview'],['scope','strengthComparison','inventory','scenarios','priorityClauses','nativePreference','selectionGate'],'method-review','cross-method');
 const perspectives=addMany(root,['reference','routeContext','functionalContext','synthesis'],'relative-context','perspectives');
 const body=add(['modules','bodyUseTransition','natal','views'],'relative-context','body-use');
 const bodyOutcome=add(['modules','bodyUseTransition','outcomeReview','natal'],'conditional','body-use');
 const bodyFrames=add(['modules','bodyUseTransition','frames'],'sampled-temporal','body-use','temporal');
 const family=add(['modules','familyPerspectives','rolePalaceReferences'],'relative-context','family');
 const familyReview=add(['modules','familyPerspectives','conditionalReview','roleReviews'],'conditional','family');
 const familyPressure=add(['modules','familyPerspectives','conditionalReview','pressures'],'conditional','family');
 const familyBody=add(['modules','familyPerspectives','conditionalReview','bodyReviews'],'conditional','family');
 const familySources=add(['modules','familyPerspectives','sources'],'relative-context','family');
 const cyclesRoot=['modules','cycles','modules'];
 const stages=add([...cyclesRoot,'lifeStages'],'symbolic','life-stages');
 const symbolic=addMany(cyclesRoot,['nayinTaiyuan','minggongShengong','gongmang','shinsal'],'symbolic','auxiliary');
 const minor=add([...cyclesRoot,'minorLuck'],'symbolic','minor-luck','temporal');
 const auxiliary=add([...packet,'auxiliary'],'symbolic','auxiliary');
 const patternsRoot=['modules','classicalPatterns'];
 const patternSummary=add([...patternsRoot,'summary'],'limitation','classical');
 const tenGodNarrative=read(result,[...patternsRoot,'tenGodNarrative']);
 const surfaceFunctionalIds=tenGodNarrative?new Set(tenGodNarrative.surfacePatterns.map(p=>p.patternId)):null;
 const classical=rows([...patternsRoot,'patterns'],'symbolic','classical','natal',p=>['structural-match','native-route-linked','review-candidate'].includes(p.status)&&(!surfaceFunctionalIds||p.family!=='functional'||surfaceFunctionalIds.has(p.id)));
 const hiddenFunctional=surfaceFunctionalIds?rows([...patternsRoot,'patterns'],'conditional','surface-hidden-structure','natal',p=>p.family==='functional'&&!surfaceFunctionalIds.has(p.id)&&['structural-match','native-route-linked','review-candidate'].includes(p.status)):[];
 const surfaceNarrative=add([...patternsRoot,'tenGodNarrative','surfacePatterns'],'symbolic','ten-god-surface-first');
 const internalComposition=add([...patternsRoot,'tenGodNarrative','internalComposition'],'limitation','ten-god-surface-first');
 const latentNarrative=add([...patternsRoot,'tenGodNarrative','latentSupplements'],'conditional','ten-god-surface-first');
 const unresolvedNarrative=add([...patternsRoot,'tenGodNarrative','unresolvedSurfacePatternIds'],'limitation','ten-god-surface-first');
 const narrativeRules=add([...patternsRoot,'tenGodNarrative','guidance'],'limitation','ten-god-surface-first');
 const classicalLinks=add([...patternsRoot,'links'],'relative-context','classical');
 const structureContrast=add([...patternsRoot,'structureContrast'],'conditional','surface-hidden-structure');
 const positionPatterns=add([...patternsRoot,'positionPatterns'],'symbolic','position-patterns');
 const hourSingle=read(result,[...patternsRoot,'positionPatterns','hourSingleElement','status'])==='structural-match'?add([...patternsRoot,'positionPatterns','hourSingleElement'],'symbolic','position-patterns'):null;
 // Layer readings keep 투출/표면 지지/지장간 separate for narration; they never vote.
 const hourLayers=read(result,[...patternsRoot,'positionPatterns','hourSingleElement','layerReading'])?add([...patternsRoot,'positionPatterns','hourSingleElement','layerReading'],'symbolic','position-patterns'):null;
 const positionLayers=read(result,[...patternsRoot,'positionPatterns','layerSummary'])?add([...patternsRoot,'positionPatterns','layerSummary'],'symbolic','position-patterns'):null;
 const sensitivity=add(['modules','interpretationConditionSensitivity'],'conditional','interpretation-condition-sensitivity');
 const sensitivityFrames=add(['modules','interpretationConditionSensitivity','frames'],'conditional','interpretation-condition-sensitivity','temporal');
 const groundedConditions=add(['modules','interpretationConditionEvidence'],'conditional','interpretation-condition-evidence');
 const groundedConditionFrames=add(['modules','interpretationConditionEvidence','frames'],'conditional','interpretation-condition-evidence','temporal');
 const conditionNatal=add(['modules','interpretationConditionReview'],'conditional','interpretation-condition-review');
 const conditionFrames=add(['modules','interpretationConditionReview','frames'],'conditional','interpretation-condition-review','temporal');
 const scenarioNatal=add(['modules','interpretationScenarios','hypotheses'],'conditional','interpretation-scenarios');
 const scenarioJoint=add(['modules','interpretationScenarios','jointReviews'],'conditional','interpretation-scenarios');
 const scenarioAssumptions=add(['modules','interpretationScenarios','scenarios'],'conditional','interpretation-scenarios');
 const scenarioFrames=add(['modules','interpretationScenarios','frames'],'conditional','interpretation-scenarios','temporal');
 const temporalMethods=add(['modules','temporalMethodSynthesis'],'conditional','temporal-method-synthesis','temporal');
 const touqingFormation=add(['modules','touqingFormationReview'],'conditional','touqing-formation','temporal');
 const touqing=add(['modules','touqingReview'],'conditional','touqing','temporal');
 const timeRoot=['modules','unified','temporal'];
 const frames=read(result,[...timeRoot,'frames'])??[];
 const timeRefs=rows([...timeRoot,'frames'],'sampled-temporal','temporal','temporal');
 const temporalShared=addMany(timeRoot,['shared','transitions','limitations'],'sampled-temporal','temporal','temporal');
 const timeLinks=add(['modules','unified','natalReferences'],'reference-closure','temporal','temporal');
 const lifeEvents=add(['modules','lifeEventHypotheses'],'editorial-event-alternatives','event-hypotheses','temporal');
 const familyFrames=add(['modules','familyPerspectives','frames'],'sampled-temporal','family','temporal');
 const hypothesisRoot=['modules','hypothesisSynthesis'];
 const hasHypotheses=read(result,[...hypothesisRoot,'status'])==='diagnostic';
 const hypothesisRefs=hasHypotheses?Object.fromEntries(['hypotheses','jointHypotheses','natalDirections','sharedOrdinaryMethodMemberships','frames'].map(k=>[k,add([...hypothesisRoot,k],'conditional','multi-hypothesis',k==='frames'?'temporal':'natal')])):{};
 const contextIds=uniq([...common,structure,...Object.values(judgment),...native,...Object.values(methodRefs),...methodScope].filter(Boolean));
 const methodInventory=[
  ['calendar',[chartId]],['structure',[structure]],['strength',[judgment.strength,methodRefs.balance]],
  ['formation',[judgment.formation,judgment.followingQuality,judgment.huaqiAlternatives,judgment.pattern,methodRefs.pattern]],
  ['pattern-outcome',native],['balance',[methodRefs.balance]],['climate',[methodRefs.climate]],['mediation',[methodRefs.mediation]],['remedy',[methodRefs.remedy]],
  ['useful-selection',[judgment.useful,judgment.assistant,...methodScope]],['perspectives',perspectives],
  ['body-use',[body,bodyOutcome,bodyFrames]],['family',[family,familyReview,familyPressure,familyBody,familySources]],['life-stages',[stages]],['classical',[patternSummary,...classical,classicalLinks,positionPatterns,hourLayers,positionLayers,structureContrast,surfaceNarrative,latentNarrative,internalComposition,unresolvedNarrative,narrativeRules,...hiddenFunctional]],
  ['auxiliary',[...symbolic,auxiliary]],['condition-review',[sensitivity,sensitivityFrames,groundedConditions,groundedConditionFrames,conditionNatal,conditionFrames]],['scenario-order',[scenarioNatal,scenarioJoint,scenarioAssumptions,scenarioFrames]],['temporal',[temporalMethods,touqing,touqingFormation,...timeRefs,...temporalShared,timeLinks,minor,familyFrames,bodyFrames]]
 ].map(([id,ids])=>({id,evidenceIds:uniq(ids.filter(Boolean)),status:ids.some(Boolean)?'returned':'unavailable',independentEvidence:false}));
 const crossMethodAgreement=[],crossMethodConflict=[],sharedMethodContexts=[];
 const comparison=m?.strengthComparison;
 const comparisonId=add([...packet,'methodReview','strengthComparison'],'method-review','cross-method');
 if(comparison&&comparison.balanceDirection!=null&&comparison.patternDirection!=null){
  const row={id:'native-strength-comparison',scope:m.scope,state:comparison.state,balanceDirection:comparison.balanceDirection,patternDirection:comparison.patternDirection,evidenceIds:[comparisonId],actualAgreement:null};
  (comparison.balanceDirection===comparison.patternDirection?crossMethodAgreement:crossMethodConflict).push({...row,kind:comparison.balanceDirection===comparison.patternDirection?'same-reported-direction':'different-reported-direction'});
 }
 // A shared element across methods is NOT a shared conclusion. Keep branch,
 // candidate, exact role and adverse routes instead of counting methods.
 for(const [i,s] of (m?.scenarios??[]).entries())for(const [k,e] of (s.elements??[]).entries()){
  const methods=uniq((e.contexts??[]).map(c=>c.method));
  const id=add([...packet,'methodReview','scenarios',i,'elements',k],'method-review','cross-method');
  const row={candidateId:s.candidateId,assumedDirection:s.assumedDirection,scope:m.scope,element:e.element,methods,
   patternSupportRouteIds:e.patternSupportRouteIds??[],patternAdverseRouteIds:e.patternAdverseRouteIds??[],evidenceIds:[id],actualAgreement:null,actualInterference:null};
  if(methods.length>1)sharedMethodContexts.push({...row,kind:'shared-element-context-not-agreement',state:e.crossMethodContext??'unresolved'});
  if(e.reviewRequired||(row.patternSupportRouteIds.length&&row.patternAdverseRouteIds.length))crossMethodConflict.push({...row,kind:'conditional-role-tension',state:'requires-review'});
 }
 const nativeConflicts=rows([...packet,'conflictReview'],'native-conditional','pattern');
 for(const id of nativeConflicts)crossMethodConflict.push({kind:'native-candidate-conflict-review',evidenceIds:[id],actualInterference:null});
 const domainContext=read(result,[...root,'domainContext','candidates'])??[];
 const nativeRoutes=read(result,[...packet,'routes'])??[];
 const temporalRows=frames.flatMap((f,i)=>(f.temporalContext?.rows??[]).map((row,k)=>({row,i,k})));
 const topicRows=topic=>{
  const seedIds=new Set(),candidateIds=new Set(),local=[];
  for(const [i,c] of domainContext.entries())if((c.routes??[]).some(r=>r.domains?.includes(topic))){
   candidateIds.add(c.candidateId);
   for(const r of c.routes)if(r.domains?.includes(topic))seedIds.add(r.routeId);
   // Whole candidate retains competing damage/recovery paths.
   local.push(add([...root,'domainContext','candidates',i],'domain-context','domain-association'));
  }
  for(const {row,i,k} of temporalRows)if(row.domains?.includes(topic)){
   if(row.evidence?.candidateId)candidateIds.add(row.evidence.candidateId);
   local.push(add([...timeRoot,'frames',i,'temporalContext','rows',k],'sampled-temporal','domain-association','temporal'));
  }
  for(const [i,r] of nativeRoutes.entries())if(candidateIds.has(r.candidateId))local.push(add([...packet,'routes',i],'native-conditional','pattern'));
  const related=new Set(nativeRoutes.filter(r=>candidateIds.has(r.candidateId)).map(r=>r.id));
  for(const [i,c] of (read(result,[...packet,'conditions'])??[]).entries())if(related.has(c.routeId))local.push(add([...packet,'conditions',i],'native-conditional','pattern'));
  for(const [i,c] of (read(result,[...packet,'recoveryLinks'])??[]).entries())if(related.has(c.recoveryId)||related.has(c.threatId))local.push(add([...packet,'recoveryLinks',i],'native-conditional','pattern'));
  for(const {row,i,k} of temporalRows)if(candidateIds.has(row.evidence?.candidateId))local.push(add([...timeRoot,'frames',i,'temporalContext','rows',k],'sampled-temporal','domain-association','temporal'));
  return {local:uniq(local.filter(Boolean)),candidateIds:[...candidateIds],seedRouteIds:[...seedIds]};
 };
 const scope=result.status==='partial'?'partial':'diagnostic';
 const coverage=domains.map(([id,label])=>{
  let ids=[],reason=null,extra={};
  switch(id){
   case 'structure':ids=[structure,structureContrast,judgment.strength,judgment.formation,methodRefs.balance,...perspectives.slice(0,1),stages];break;
   case 'pattern':ids=[sensitivity,groundedConditions,conditionNatal,scenarioNatal,scenarioJoint,judgment.formation,judgment.pattern,judgment.ordinaryClassification,hypothesisRefs.hypotheses,hypothesisRefs.jointHypotheses,judgment.followingQuality,judgment.huaqiAlternatives,methodRefs.pattern,hourSingle,hourLayers,...native];break;
   case 'useful':ids=[sensitivity,groundedConditions,conditionNatal,scenarioAssumptions,judgment.useful,judgment.assistant,hypothesisRefs.natalDirections,hypothesisRefs.sharedOrdinaryMethodMemberships,...Object.values(methodRefs),...methodScope];break;
   case 'family':ids=[family,familyReview,familyPressure,familyBody,familySources];if(!family)reason='family-convention-or-module-unavailable';break;
   case 'temporal':ids=[sensitivityFrames,groundedConditionFrames,conditionFrames,scenarioFrames,temporalMethods,touqing,touqingFormation,hypothesisRefs.frames,...timeRefs,...temporalShared,timeLinks,minor,familyFrames,lifeEvents];if(!timeRefs.length)reason='no-requested-temporal-frames';break;
   case 'symbolic':ids=[surfaceNarrative,...classical,...symbolic,stages,auxiliary,...(tenGodNarrative?[]:[classicalLinks]),patternSummary,...(tenGodNarrative?[]:[positionPatterns,positionLayers,structureContrast])];break;
   default:{
    const t=topicRows(id);ids=t.local;extra={candidateIds:t.candidateIds,seedRouteIds:t.seedRouteIds};
    // Relative and symbolic context is not domain-specific native route
    // evidence. Distinguish fallback context from actual topical witnesses.
    if(!ids.length)reason='no-native-domain-route-observed';
   }
  }
  const local=uniq(ids.filter(Boolean));
  const supplemental=id==='symbolic'?[latentNarrative,internalComposition,unresolvedNarrative,narrativeRules,...hiddenFunctional,...(tenGodNarrative?[positionPatterns,positionLayers,structureContrast,classicalLinks]:[])]:id==='relationships'?[family,familyReview,familyPressure,stages]:['disposition','learning','career','wealth','social'].includes(id)?[...perspectives,body,bodyOutcome,stages]:[];
  const status=local.length?(scope==='partial'?'partial':'evidence-returned'):supplemental.some(Boolean)?'context-only':'unavailable';
  // Even a nonempty envelope can contain only unavailable auxiliary data.
  if(id==='temporal'&&!timeRefs.length&&local.length)reason='no-requested-temporal-frames; auxiliary-only';
  return {id,label,status,reason,evidenceIds:local,contextIds:uniq([...contextIds,...supplemental.filter(Boolean)]),...extra,actualOutcome:null};
 });
 // Stable section order is an editorial coverage rule, not a strength
 // score or a claim about importance. No extra credit for large modules.
 const sections=[
  {id:'foundation',domainIds:['structure','pattern','useful'],tier:'primary'},
  {id:'individual',domainIds:['disposition','learning'],tier:'primary'},
  {id:'activity',domainIds:['career','wealth','social'],tier:'primary'},
  {id:'relationships',domainIds:['relationships','family'],tier:'primary'},
  {id:'timing',domainIds:['temporal'],tier:'primary'},
  {id:'supplement',domainIds:['symbolic'],tier:'secondary'}
 ];
 return {version:INTERPRETATION_CONTEXT_VERSION,status:scope,references:refs,
  evidenceAggregation:{methods:methodInventory,sharedEvidencePolicy:'same-request-derived-observations-not-independent-votes',actualOutcome:null},
  crossMethodAgreement,crossMethodConflict,sharedMethodContexts,domainCoverage:coverage,
  interpretationPriority:{policy:'balanced-domain-coverage-not-module-volume',requiredDomainIds:domains.map(x=>x[0]),sections,nativePriorityId:byPath.get(key([...packet,'priority']))??null,
   nativeSelectionGateId:byPath.get(key([...packet,'methodReview','selectionGate']))??null,actualPriority:null},
  interpretationGuidance:[
   '원국·격국·강약과 용신 조건을 먼저 검토하고 모든 영역의 근거를 확인한다.',
   '공통 근거와 영역별 직접 근거를 구분한다. 근거 수와 신규 기능의 분량을 중요도로 삼지 않는다.',
   '직업·재물·기질·가족·행운을 균형 있게 다루고 근거가 없는 영역은 짧게 제한을 밝힌다.',
   '동일 후보의 지지·손상·구응·반대·미확정 조건을 함께 확인한다. 공통 오행을 합의로 간주하지 않는다.',
   '신살·납음·십이운성·고전 조합은 보조적 상징이며 실제 길흉과 강약을 독립 확정하지 않는다.',
   ...(tenGodNarrative?tenGodNarrative.guidance:[]),
   ...(structureContrast?['표면 본기 별칭은 지장간 본기와 동일 원본 성분이다. 표면 조합, 추가 지장간 조합, 정확한 투간, 원본 작용 문맥을 구분한다. 같은 지지 내부 성분은 독립 그래프 작용으로 해석하지 않고 개수는 세력 또는 확률이 아니다.']:[]),
   ...(positionPatterns?['시상일위의 팔자 표면 오행 유일성과 지장간 포함 결과를 구별한다. 같은 주의 십성 조합은 위치적 구조이며 실제 성패와 원본 경로를 별도로 확인한다.','지장간 출현은 투출 중복·지지 본기·중기·여기 층을 구분해 읽고, 같은 오행 개수를 동등한 세력으로 합산하지 않는다. layerSummary는 층별 분류일 뿐 투표나 강도가 아니다.']:[]),
   '조건부 전통 해석과 엔진 확정값을 구분한다. 실제 인물·사건·미래를 확정하지 않는다.',
   ...(hasHypotheses?['다중 가설의 원국 공통 방향·조건부 방향·상충·미확정을 분리한다. 격국 계열 우선순위, 모형의 양립 근거, 실제 성격 여부를 동일시하지 않는다. 행운은 후보별 원본 경로의 필수 층위와 조건을 확인한다. 외격은 specialReview에서 합 경쟁·근 접근·유지 및 반대 유입을 구별하며, 조건 관측을 실제 성립으로 해석하지 않는다.']:[]),
   ...(sensitivity?['조건 민감도는 원본 명시적 필요조건의 가정에 따른 논리 게이트이며 실제 성격·파격과 다르다. 공통 후보 적용성 외의 조건은 정확한 경로에 한정한다. 구응은 자동 취소가 아니고 신규 행운의 질문을 원국 게이트처럼 처리하지 않는다.']:[]),
   ...(groundedConditions?['조건의 원본 진단·관측된 방해·관련 문맥·미평가를 구별한다. 진단의 supported/opposed는 실제 작용이나 조건 충족으로 승격하지 않는다. 신규 행운 참여자에 원국 세력을 대입하지 않는다.']:[]),
   ...(conditionNatal?['조건 검토는 정확한 후보와 원본 경로의 필수·미확정 조건을 보존한다. 같은 규칙의 신규 경로는 기존 경로의 성립을 증명하지 않는다. 공통 질문과 가설별 질문을 구분하고 미출현을 불충족으로 간주하지 않는다.']:[]),
   ...(scenarioNatal?['통변 순서는 원본 분류 우선순위이며 성격이나 확률 순위가 아니다. 양립 모형의 증거는 정확한 후보 변형에 한정하고 전체 후보의 실제 양립을 확정하지 않는다. 신강·신약 가정은 동등하게 유지하고 조건 미충족과 미평가를 혼동하지 않는다.']:[]),
   ...(temporalMethods?['행운 방법론 종합은 원국 후보와 정확한 유입 및 필수 층위 집합을 연결한다. 조후의 동일 오행은 동일 천간이 아니며, 억부 후보 밖은 기신이 아니다. 체용 역할과 격국 경로의 접촉은 실제 길흉이나 상충 확정이 아니다.']:[]),
   ...(touqingFormation?['투청 연계 성패구응은 후보별 원본 지지·손상·구응 및 기존 경로 접촉을 구별한다. 하나의 유입에 대응하는 여러 지장간을 중복 투표하지 않는다. 구응은 정확한 위협 경로 연결을 검토하고 취소·충족·격국 변화를 확정하지 않는다. 원본 미평가 후보는 미확정으로 유지한다. 전체 시점의 혼재를 세운만의 영향으로 설명하지 말고 정확한 필수 행운 층위 집합을 읽는다.']:[]),
   ...(touqing?['투청은 행운 천간과 원국 지장간의 정확한 동간 일치만을 말한다. 이미 투출된 성분의 반복 및 동오행 타간, 새 회국을 구별하고 월령 투청·회국도 실제 성격변격으로 확정하지 않는다.']:[]),
   ...(lifeEvents?['생활 사건 후보는 서로 배타적이지 않은 편집적 사례다. 원본 근거와 필수 행운 층위를 확인하고 사건 발생, 길흉, 확률을 단정하지 않는다. sourceReview는 고전 원리와 현대 사건 예시를 구분한다. mechanismReview의 기존 변화·신규 경로 및 정확한 손상·구응 연결을 확인하고, 경로 방향을 사건 길흉과 동일시하지 않는다. movementReview에서 역마의 직접 유입과 원국 역마 궁위 접촉을 구분하며, 동일 층위의 목적 후보를 실제 이동이나 국내외 목적지로 확정하지 않는다.']:[]),
   'references의 JSON Pointer는 원래 종합 결과를 가리킨다. 포인터를 읽지 않았다면 해당 근거를 확인했다고 주장하지 않는다.'
  ],selectionAuthority:false,empiricallyValidated:false,actualOutcome:null};
}
