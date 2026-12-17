// Editorial event alternatives, not a predictive or native judgment module.
export const LIFE_EVENT_HYPOTHESES_VERSION='life-event-hypotheses-v1-preview';
const B=['modules','bodyUseTransition','frames'], U=['modules','unified','temporal','frames'];
const ptr=p=>'/'+p.map(k=>String(k).replaceAll('~','~0').replaceAll('/','~1')).join('/');
const array=x=>Array.isArray(x)?x:[];
const layers=['daeun','seun','wolun','ilun'];
const palaceRules={
 year:{domain:'family',label:'본가·성장환경의 변화',examples:['가족 내 역할 조정','본가 방문·생활권 조정']},
 month:{domain:'career',label:'업무·사회환경의 변화',examples:['담당 업무 또는 팀 조정','직장·협업 환경 변경']},
 day:{domain:'daily-life',label:'개인생활 기반의 변화',examples:['주거·생활 방식 조정','가까운 관계의 재정립']},
 hour:{domain:'projects',label:'장기 계획·활동의 변화',examples:['프로젝트 범위 조정','장기 계획 변경']}
};
const contactKinds=new Set(['branch.clash','branch.sixHarmony','branch.harm','branch.break','branch.mutualPunishment','branch.wonjin']);
const majorKinds=new Set(['branch.clash','branch.sixHarmony']);
const roleGroups={wealth:['정재','편재'],officer:['정관','편관'],resource:['정인','편인'],output:['식신','상관']};
const group=t=>Object.keys(roleGroups).find(k=>roleGroups[k].includes(t));
const layerOrder=x=>layers.indexOf(x);
// Textual principles and modern event examples are deliberately separate.
const sourceCatalog=[
 {id:'sanming-horse',work:'三命通會',section:'卷三·論驛馬',url:'https://zh.wikisource.org/zh-hant/三命通會/卷三',principle:'역마에 행운이 이르거나 합할 때 관직과 이동의 변화를 검토하며 다른 조건도 함께 살핀다.',scope:'classical-principle'},
 {id:'ziping-palace',work:'子平真詮',section:'論宮分用神配六親',url:'https://www.donglishuzhai.net/chapter/3736.html',principle:'육친의 궁위와 명식 안의 희기를 함께 검토한다.',scope:'classical-principle'},
 {id:'ziping-outcome',work:'子平真詮',section:'論用神成敗救應',url:'https://www.donglishuzhai.net/chapter/3722.html',principle:'격국의 성립·손상·구응 및 그 조건을 구별한다.',scope:'classical-principle'},
 {id:'ziping-transit',work:'子平真詮',section:'論行運',url:'https://www.donglishuzhai.net/chapter/3738.html',principle:'행운은 원국과 배합하여 필요한 역할과 방해를 살핀다.',scope:'classical-principle'},
 {id:'ziping-contact',work:'子平真詮',section:'論刑沖會合解法',url:'https://www.donglishuzhai.net/chapter/3720.html',principle:'형충과 회합의 상호 작용을 검토한다.',scope:'classical-principle'}
];
const routeMap={
 'officer-wealth':['career','재생관'], 'wealth-officer':['career','재생관'],
 'officer-resource':['career','관인상생 검토'],'resource-officer':['career','관인상생 검토'],'resource-killing':['career','살인상생 검토'],
 'officer-hurting':['career','상관견관'],'hurting-officer-conflict':['career','상관견관'],'peer-officer-hurting':['career','상관극관'],
 'officer-resource-rescue':['career','인성제상호관'],'officer-combine-killing':['career','합살유관 검토'],
 'wealth-killing':['career','재생살'],'killing-wealth':['career','재생살'],'peer-wealth-killing':['career','재생살'],
 'killing-food':['career','식신제살'],'wealth-food-controls-killing':['career','식신제살·생재 검토'],
 'hurting-resource':['learning','상관패인 검토'],'wealth-food':['wealth','식신생재'],'food-wealth':['wealth','식신생재'],
 'hurting-wealth':['wealth','상관생재'],'peer-wealth-output':['wealth','식상생재'],
 'wealth-peer':['wealth','비겁쟁재'],'wealth-food-mediation':['wealth','식상통관'],'wealth-officer-rescue':['wealth','관제비겁호재'],
 'resource-wealth':['contracts','재극인'],'resource-peer-rescue':['contracts','비겁호인'],'resource-combine-wealth':['contracts','합재호인 검토'],
 'wealth-secondary-officer-damage':['career','부차적 정관 손상 검토'],'resource-secondary-officer-damage':['career','부차적 정관 손상 검토'],
 'wealth-secondary-officer-resource-rescue':['career','부차적 정관 보호 검토'],'resource-secondary-officer-resource-rescue':['career','부차적 정관 보호 검토']
};
const positive=new Set(['maintenance-candidate','recovery-candidate','pressure-relief-candidate']);
const adverse=new Set(['injury-candidate','pressure-increase-candidate','opposition-candidate']);
const sourceReview=ruleId=>({
 sourceIds:ruleId.startsWith('movement-')?['sanming-horse','ziping-transit','ziping-contact']:
 ruleId.startsWith('native-route-')||ruleId.startsWith('existing-route-')?['ziping-outcome','ziping-transit']:
 ruleId==='relationship-role-contact'?['ziping-palace','ziping-transit','ziping-contact']:
 ruleId==='career-role-contact'?['ziping-outcome','ziping-transit','ziping-contact']:
 ruleId==='residence-resource-contact'?['ziping-transit','ziping-contact']:
 ruleId.startsWith('palace-')?['ziping-palace','ziping-contact']:[],
 correspondence:'contextual-principle-not-exact-event-rule',eventAttribution:'modern-editorial-extension',classicalEventClaim:false
});
const identity=r=>typeof r.candidateId==='string'&&typeof r.ruleId==='string'&&typeof r.witnessId==='string'?JSON.stringify([r.candidateId,r.ruleId,r.witnessId,r.threat??null]):null;
const threatIdentity=r=>typeof r.candidateId==='string'&&typeof r.threat?.ruleId==='string'&&typeof r.threat?.witnessId==='string'?JSON.stringify([r.candidateId,r.threat.ruleId,r.threat.witnessId,null]):null;

export function projectLifeEventHypotheses(result){
 const envelope={version:LIFE_EVENT_HYPOTHESES_VERSION,reviewVersion:'source-outcome-review-v3-preview',movementVersion:'movement-purpose-v4-preview',sources:sourceCatalog.map(s=>({...s})),interpretationScope:'editorial-event-alternatives-not-classical-complete-rules',selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['symbolic-association-not-event-evidence','no-event-probability-or-direction-certification','alternatives-nonexclusive-including-no-change','sampled-frames-not-continuous-periods','same-observation-not-independent-confirmation','no-specific-health-death-crime-or-financial-loss-prediction']};
 if(result.status==='restricted')return {...envelope,status:'restricted',frames:[],reason:'provisional-chart'};
 const body=result.modules?.bodyUseTransition, temporal=result.modules?.unified?.temporal;
 const frames=array(body?.frames);
 if(!frames.length)return {...envelope,status:'unavailable',frames:[],reason:'no-body-use-temporal-frames'};
 const spouseRefs=array(result.modules?.familyPerspectives?.rolePalaceReferences).flatMap((r,i)=>r.role==='spouse'&&r.stem&&r.tenGod?[{stem:r.stem,tenGod:r.tenGod,pointer:ptr(['modules','familyPerspectives','rolePalaceReferences',i])}]:[]);
 const output=frames.map((f,i)=>{
  const candidates=[], contacts=[], stars=[], routes=[],mechanismRows=[];
  const tf=temporal?.frames?.[i];
  const aligned=tf&&f.target&&tf.target&&['y','m','d','hh','mm'].every(k=>tf.target[k]===f.target[k]);
  const available=new Set(array(f.availableLayers));
  const valid=ls=>ls.length>0&&ls.every(l=>layers.includes(l)&&available.has(l));
  for(const [j,r] of array(f.relations).entries()){
   const ls=array(r.requiredTransitLayers);
   if(!valid(ls))continue;
   const slots=array(r.slots), natal=slots.filter(s=>Object.hasOwn(palaceRules,s));
   if(slots.length!==2||natal.length!==1||!slots.some(s=>ls.includes(s)))continue;
   const palace=natal[0];
   if(palace==='hour'&&!result.completeHour)continue;
   for(const [k,s] of array(r.branchSignals).entries()){
    if(!contactKinds.has(s.type))continue;
    contacts.push({palace,kind:s.type,layers:ls,pointer:ptr([...B,i,'relations',j,'branchSignals',k]),major:majorKinds.has(s.type)});
   }
  }
  // Native arrivals are literal references, never presumed effective.
  for(const [j,a] of array(f.arrivals).entries()){
   const ls=[a.transitLayer];if(!valid(ls)||!group(a.canonicalTenGod))continue;
   stars.push({stem:a.stem,tenGod:a.canonicalTenGod,group:group(a.canonicalTenGod),layers:ls,pointer:ptr([...B,i,'arrivals',j]),location:'visible'});
  }
  // Timeline deduplication hoists equal fields (all fields for one frame).
  // Use the real owning path, not a synthetic frame-local pointer.
  const temporalPath=aligned?(Object.hasOwn(tf.packet??{},'temporal')?[...U,i,'packet','temporal']:Object.hasOwn(temporal?.shared?.packet??{},'temporal')?['modules','unified','temporal','shared','packet','temporal']:array(result.modules?.unified?.natalReferences?.packet).includes('temporal')?['modules','unified','natal','packet','temporal']:null):null;
  const temporalValue=temporalPath?.reduce((v,k)=>v?.[k],result);
  const knowledge=temporalValue?.knowledge;
  const knowledgePath=temporalPath?[...temporalPath,'knowledge']:[];
  const routeLabels=['재생살','식신제살','상관패인','식신생재','식상통관','재극인','관제비겁호재'];
  const recordRoute=(r,p,existingLayer=null)=>{
   const ls=existingLayer?[existingLayer]:array(r.requiredTransitLayers),label=r.knowledge?.label;
   if(!valid(ls)||(!existingLayer&&r.status!=='new-structural-witness'))return;
   const mapping=Object.hasOwn(routeMap,r.ruleId)?routeMap[r.ruleId]:null;
   const id=identity(r);
   // Native identities are required for source/outcome review, not for legacy V1 alternatives.
   if(id){
    const signals=array(r.signals).flatMap((s,k)=>typeof s.direction==='string'?[{direction:s.direction,pointer:ptr([...p,'signals',k]),effective:null}]:[]);
    const directions=signals.map(s=>s.direction);
    const review=existingLayer?(directions.some(x=>positive.has(x))&&directions.some(x=>adverse.has(x))?'mixed-candidates':directions.some(x=>positive.has(x))?'support-or-recovery-candidate':directions.some(x=>adverse.has(x))?'pressure-or-injury-candidate':'unresolved'):
      r.kind==='support'?'support-structure':r.kind==='damage'?'damage-structure':r.kind==='rescue'?'recovery-structure':'unresolved';
    mechanismRows.push({identity:id,candidateId:r.candidateId,ruleId:r.ruleId,witnessId:r.witnessId,kind:r.kind??null,origin:existingLayer?'existing-change':'new-witness',nativeStatus:r.status??null,domain:mapping?.[0]??null,label:mapping?.[1]??label??null,requiredTransitLayers:ls,scope:[...ls].sort((a,b)=>layerOrder(a)-layerOrder(b)).at(-1),pointer:ptr(p),source:r.source??null,conditions:array(r.conditions),signals,review,threatIdentity:threatIdentity(r),natalRoutePointers:[],threatPointers:[],actualEffect:null});
   }
   if(!existingLayer&&routeLabels.includes(label))routes.push({label,kind:r.kind,layers:ls,pointer:ptr(p)});
  };
  for(const [j,l] of array(knowledge?.layers).entries()){
   if(!valid([l.layer]))continue;
   for(const [k,a] of array(l.arrivals).entries()){
    if(a.location!=='hidden-stem'||!group(a.tenGod))continue;
    stars.push({stem:a.stem,tenGod:a.tenGod,group:group(a.tenGod),layers:[l.layer],pointer:ptr([...knowledgePath,'layers',j,'arrivals',k]),location:'hidden'});
   }
   for(const [k,r] of array(l.existingChanges).entries())recordRoute(r,[...knowledgePath,'layers',j,'existingChanges',k],l.layer);
   for(const [k,r] of array(l.newRoutes).entries())recordRoute(r,[...knowledgePath,'layers',j,'newRoutes',k]);
  }
  for(const [k,r] of array(knowledge?.jointRoutes).entries())recordRoute(r,[...knowledgePath,'jointRoutes',k]);
  const add=(ruleId,domain,label,examples,refs,conditions)=>{
   const ls=[...new Set(refs.flatMap(r=>r.layers??[]))].sort((a,b)=>layerOrder(a)-layerOrder(b));
   if(!valid(ls))return;
   const id=ruleId+':'+ls.join('+');
   const existing=candidates.find(c=>c.id===id);
   const pointers=[...new Set(refs.map(r=>r.pointer))];
   if(existing){existing.evidencePointers=[...new Set([...existing.evidencePointers,...pointers])];if(!existing.witnesses.some(w=>JSON.stringify(w)===JSON.stringify(pointers)))existing.witnesses.push(pointers);return;}
   candidates.push({id,ruleId,domain,label,examples:[...examples,'실제 변화 없음'],requiredTransitLayers:ls,scope:ls.at(-1),evidencePointers:pointers,witnesses:[pointers],conditions,sourceReview:sourceReview(ruleId),independentEvidence:false,actualOutcome:null,direction:null});
  };
  for(const c of contacts){
   const r=palaceRules[c.palace];
   add('palace-'+c.palace+'-'+c.kind,r.domain,r.label,r.examples,[c],['해당 궁위의 현대적 생활 영역 대응은 편집 규칙','합·충의 실제 효력과 현재 생활 상황 미확정']);
   if(!c.major)continue;
   for(const s of stars){
    if(c.palace==='month'&&s.group==='officer')add('career-role-contact','career','직업적 역할·책임의 조정',['업무 재배정','이직·직책 변경 논의','기존 역할 유지와 조건 조정'],[c,s],['실제 고용 상태와 관성의 성패구응 확인 필요']);
    if(c.palace==='day')for(const sp of spouseRefs)if(s.stem===sp.stem&&s.tenGod===sp.tenGod)add('relationship-role-contact','relationships','관계와 공동생활의 변화',['인연 형성','결혼·동거 논의','기존 관계 조율 또는 종료'],[c,s,sp],['육친 관례에 따른 배우자 상징','실제 관계 상태와 결합·극제 효력 미확정']);
    if(['day','year'].includes(c.palace)&&s.group==='resource')add('residence-resource-contact','residence','생활 기반과 주거 조건 조정',['이사 검토','임대차 갱신·주거 비용 검토','기존 주거 유지'],[c,s],['인성의 문서·기반 연상은 편집적 연결','실제 주거·계약 상태 확인 필요']);
   }
  }
  for(const r of routes){
   const mapping={
    '재생살':['career','경제적 기회와 책임의 동시 변화',['업무·매출 목표 증가','기회에 수반되는 책임 검토']],
    '식신제살':['career','성과를 통한 외부 요구 대응',['기술 성과 제출','업무 방식 개선']],
    '상관패인':['learning','전문성과 표현의 조정',['교육·자격 준비','결과물 검증']],
    '식신생재':['wealth','성과의 경제적 활용',['수입원 검토','성과 보상 논의']],
    '식상통관':['wealth','경쟁과 생산 활동의 조정',['협업 방식 조정','성과 배분 협의']],
    '재극인':['contracts','경제활동과 지원 기반의 조정',['계약·비용 조건 검토','교육·지원 자원 조정']],
    '관제비겁호재':['wealth','경쟁과 자원 관리',['성과 배분 규칙 검토','경제활동 역할 분담']]
   }[r.label];
   add('native-route-'+r.label,mapping[0],mapping[1],mapping[2],[r],['원래 성패구응 경로의 조건 및 상대 작용력 미확정','반대·구응 경로는 원본 근거에서 함께 확인']);
  }
  // Exact native identity join; neither shared element nor shared label is a rescue link.
  const natalRows=array(result.modules?.unified?.natal?.packet?.routes).flatMap((r,j)=>identity(r)?[{identity:identity(r),pointer:ptr(['modules','unified','natal','packet','routes',j]),kind:r.kind,state:r.state}]:[]);
  for(const row of mechanismRows){
   row.natalRoutePointers=natalRows.filter(n=>n.identity===row.identity).map(n=>n.pointer);
   if(row.threatIdentity)row.threatPointers=[...new Set([...natalRows,...mechanismRows].filter(n=>n.identity===row.threatIdentity&&n.kind==='damage').map(n=>n.pointer))];
   // Only recognized exact rule IDs get a modern life-domain association.
   if(!row.domain)continue;
   // Preserve V1 candidate IDs; do not generate a second event for an already mapped witness.
   if(row.origin==='new-witness'&&routes.some(r=>r.pointer===row.pointer))continue;
   const exampleMap={career:['업무 책임·역할 및 평가 조건 검토','조직 내 문제 대응'],wealth:['성과·수입 및 자원 배분 검토','경제활동 조건 조정'],learning:['교육·전문성 활용 조건 검토','결과물 검증'],contracts:['지원 자원·계약 조건 검토','비용과 자원 배분 조정']};
   add((row.origin==='existing-change'?'existing-route-':'native-route-')+row.ruleId,row.domain,row.label+' 관련 생활 조건 검토',exampleMap[row.domain],[{pointer:row.pointer,layers:row.requiredTransitLayers}],['원본 성패구응의 참여자와 조건을 확인한다.','실제 효과와 생활 사건의 방향은 미확정']);
  }
  // Same candidate and exact witness only: preserve alternatives, never rank or vote.
  const mechanismReview={status:knowledge?.scope==='conditional-temporal-knowledge'||mechanismRows.length?'evidence-returned':'unavailable',rows:mechanismRows,actualSelection:null,actualEffect:null,policy:'exact-native-identity-no-role-equivalence'};
  // Reuse native year/day horse assignments, not a new calendar or star rule.
  // Match the actual sampled branch. A natal horse contact is a different witness.
  const starRoot=['modules','cycles','modules','shinsal'];
  const shinsal=result.modules?.cycles?.modules?.shinsal;
  const branches=new Set([...'자축인묘진사오미신유술해']);
  const stems=new Set([...'갑을병정무기경신임계']);
  const branchOf=p=>typeof p==='string'&&p.length===2&&stems.has(p[0])&&branches.has(p[1])?p[1]:null;
  const horseRules=array(shinsal?.rules).flatMap((r,k)=>r.id==='yeokma'&&['year','day'].includes(r.basisPosition)&&r.basisField==='branch'&&r.matchField==='branch'&&branches.has(r.basisValue)&&array(r.targets).length===1&&branches.has(r.targets[0])?
   [{basis:r.basisPosition,branch:r.targets[0],pointer:ptr([...starRoot,'rules',k]),ruleKey:r.key??null}]:[]);
  const horseHits=[];
  const groups=new Map();
  const addHorse=(mode,layer,branch,palace,refs,basis)=>{
   if(!valid([layer]))return;
   const id=JSON.stringify([mode,layer,branch,palace??null]);
   let hit=groups.get(id);
   if(!hit){hit={id,mode,layer,branch,palace:palace??null,bases:[],evidencePointers:[],witnesses:[],purposeCandidates:[],actualMovement:null};groups.set(id,hit);horseHits.push(hit);}
   const ps=[...new Set(refs.map(r=>r.pointer))];
   if(!hit.bases.includes(basis))hit.bases.push(basis);
   hit.evidencePointers=[...new Set([...hit.evidencePointers,...ps])];
   if(!hit.witnesses.some(w=>JSON.stringify(w)===JSON.stringify(ps)))hit.witnesses.push(ps);
  };
  const observedLayers=new Set();
  for(const [j,l] of array(knowledge?.layers).entries()){
   if(!valid([l.layer]))continue;
   const branch=branchOf(l.pillar);if(!branch)continue;
   observedLayers.add(l.layer);
   for(const h of horseRules)if(h.branch===branch)addHorse('arrival',l.layer,branch,null,[h,{pointer:ptr([...knowledgePath,'layers',j,'pillar'])}],h.basis);
  }
  // Only exact observed horse palace contacts, not any same-element branch.
  for(const [j,o] of array(shinsal?.observations).entries()){
   if(o.id!=='yeokma'||o.target?.field!=='branch'||!Object.hasOwn(palaceRules,o.target.position)||!branches.has(o.target.value))continue;
   if(o.target.position==='hour'&&!result.completeHour)continue;
   const h=horseRules.find(h=>h.ruleKey===o.ruleKey&&h.basis===o.basis?.position&&h.branch===o.target.value);
   if(!h)continue;
   for(const c of contacts)if(c.major&&c.palace===o.target.position&&c.layers.length===1){
    addHorse(c.kind==='branch.clash'?'natal-horse-clash':'natal-horse-harmony',c.layers[0],h.branch,c.palace,[h,{pointer:ptr([...starRoot,'observations',j])},c],h.basis);
   }
  }
  const purposeDefs=[
   {id:'career',palaces:['month'],role:'officer',domain:'career',label:'직업 관련 이동 검토',examples:['근무지 변경','직무 관련 출장','직업 환경 이동']},
   {id:'economic',palaces:['month','hour'],role:'wealth',domain:'wealth',label:'경제활동 관련 이동 검토',examples:['거래·업무 장소 변경','경제활동을 위한 이동']},
   {id:'learning',palaces:['month','hour'],role:'resource',domain:'learning',label:'학습·전문성 관련 이동 검토',examples:['교육·연수 장소 변경','학업 관련 이동']},
   {id:'residence',palaces:['year','day'],role:'resource',domain:'residence',label:'생활 기반 관련 이동 검토',examples:['이사 검토','생활권 또는 주거 조건 조정']}
  ];
  for(const h of horseHits){
   const baseRefs=h.evidencePointers.map(pointer=>({pointer,layers:[h.layer]}));
   add('movement-'+h.mode,'movement','역마 관련 이동·변동 검토',['이동 일정 검토','활동 장소 변경'],baseRefs,['역마는 보조 상징이며 이동 발생과 길흉은 미확정','국내외·이동 거리·이동 수단 구분 불가']);
   // Same transit layer and palace/role co-occurrence is only a contextual
   // purpose screen; the contacts need not constitute one effective action.
   const localContacts=contacts.filter(c=>c.major&&c.layers.length===1&&c.layers[0]===h.layer&&(h.palace===null||h.palace===c.palace));
   const localStars=stars.filter(s=>s.layers.length===1&&s.layers[0]===h.layer);
   for(const p of purposeDefs)for(const c of localContacts.filter(c=>p.palaces.includes(c.palace)))for(const s of localStars.filter(s=>s.group===p.role)){
    const pointers=[...new Set([...h.evidencePointers,c.pointer,s.pointer])];
    // Native mechanisms are context only; never elevate a joint or finer layer.
    const mechanismPointers=mechanismRows.filter(r=>r.domain===p.domain&&r.requiredTransitLayers.every(l=>l===h.layer)).map(r=>r.pointer);
    h.purposeCandidates.push({purpose:p.id,palace:c.palace,tenGod:s.tenGod,location:s.location,evidencePointers:pointers,mechanismPointers,scope:'same-layer-context-not-causal-binding',actualPurpose:null});
    add('movement-purpose-'+p.id,p.domain,p.label,p.examples,pointers.map(pointer=>({pointer,layers:[h.layer]})),['같은 행운의 역마·궁위·십성 동시 관측에 의한 현대적 목적 후보','원본 성패구응은 별도 확인하며 실제 이동 목적 및 성패 미확정']);
   }
  }
  const movementReview={status:!horseRules.length?'unavailable':observedLayers.size===available.size?'diagnostic':'partial',observedLayers:[...observedLayers],hits:horseHits,actualMovement:null,actualDestination:null,policy:'native-horse-assignment-same-layer-editorial-purpose'};
  // Do not infer joint causality from co-occurring palace signals.
  const cooccurrence=layers.flatMap(l=>{
   const cs=contacts.filter(c=>c.major&&c.layers.length===1&&c.layers[0]===l);
   const palaces=[...new Set(cs.map(c=>c.palace))];
   return palaces.length>=2?[{layer:l,palaces,evidencePointers:[...new Set(cs.map(c=>c.pointer))],actualLink:null}]:[];
  });
  return {index:i,target:f.target,status:f.status==='partial'||result.status==='partial'?'partial':'diagnostic',availableLayers:[...available],candidates,cooccurrence,mechanismReview,movementReview,actualOutcome:null};
 });
 return {...envelope,status:result.status==='partial'?'partial':'diagnostic',frames:output,reason:null};
}
