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
export function projectLifeEventHypotheses(result){
 const envelope={version:LIFE_EVENT_HYPOTHESES_VERSION,interpretationScope:'editorial-event-alternatives-not-classical-complete-rules',selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['symbolic-association-not-event-evidence','no-event-probability-or-direction-certification','alternatives-nonexclusive-including-no-change','sampled-frames-not-continuous-periods','same-observation-not-independent-confirmation','no-specific-health-death-crime-or-financial-loss-prediction']};
 if(result.status==='restricted')return {...envelope,status:'restricted',frames:[],reason:'provisional-chart'};
 const body=result.modules?.bodyUseTransition, temporal=result.modules?.unified?.temporal;
 const frames=array(body?.frames);
 if(!frames.length)return {...envelope,status:'unavailable',frames:[],reason:'no-body-use-temporal-frames'};
 const spouseRefs=array(result.modules?.familyPerspectives?.rolePalaceReferences).flatMap((r,i)=>r.role==='spouse'&&r.stem&&r.tenGod?[{stem:r.stem,tenGod:r.tenGod,pointer:ptr(['modules','familyPerspectives','rolePalaceReferences',i])}]:[]);
 const output=frames.map((f,i)=>{
  const candidates=[], contacts=[], stars=[], routes=[];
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
  const recordRoute=(r,p)=>{const ls=array(r.requiredTransitLayers),label=r.knowledge?.label;if(valid(ls)&&r.status==='new-structural-witness'&&routeLabels.includes(label))routes.push({label,kind:r.kind,layers:ls,pointer:ptr(p)});};
  for(const [j,l] of array(knowledge?.layers).entries()){
   if(!valid([l.layer]))continue;
   for(const [k,a] of array(l.arrivals).entries()){
    if(a.location!=='hidden-stem'||!group(a.tenGod))continue;
    stars.push({stem:a.stem,tenGod:a.tenGod,group:group(a.tenGod),layers:[l.layer],pointer:ptr([...knowledgePath,'layers',j,'arrivals',k]),location:'hidden'});
   }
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
   candidates.push({id,ruleId,domain,label,examples:[...examples,'실제 변화 없음'],requiredTransitLayers:ls,scope:ls.at(-1),evidencePointers:pointers,witnesses:[pointers],conditions,independentEvidence:false,actualOutcome:null,direction:null});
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
  // Do not infer joint causality from co-occurring palace signals.
  const cooccurrence=layers.flatMap(l=>{
   const cs=contacts.filter(c=>c.major&&c.layers.length===1&&c.layers[0]===l);
   const palaces=[...new Set(cs.map(c=>c.palace))];
   return palaces.length>=2?[{layer:l,palaces,evidencePointers:[...new Set(cs.map(c=>c.pointer))],actualLink:null}]:[];
  });
  return {index:i,target:f.target,status:f.status==='partial'||result.status==='partial'?'partial':'diagnostic',availableLayers:[...available],candidates,cooccurrence,actualOutcome:null};
 });
 return {...envelope,status:result.status==='partial'?'partial':'diagnostic',frames:output,reason:null};
}
