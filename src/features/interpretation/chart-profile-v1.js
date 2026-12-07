// Deterministic user-facing structural description. No new judgment or LLM.
export const CHART_PROFILE_VERSION='chart-profile-v1-preview';
const names={wood:'목(木)',fire:'화(火)',earth:'토(土)',metal:'금(金)',water:'수(水)'};
const readings={
 'formation-favored':'성격을 지지하는 구조 후보',
 'rescue-favored':'방해 요소와 구응 경로를 함께 검토하는 구조',
 'damage-concern':'구응이 충분히 관찰되지 않은 방해 구조',
 mixed:'지지와 방해를 함께 검토하는 구조',
 'transition-favored':'기능 전환을 우선 검토하는 구조',
 'regulation-favored':'과중한 기능의 조절을 우선 검토하는 구조',
 'positioned-formation-favored':'배치 조건에 따른 성격 후보',
 'formation-with-pressure-review':'성격 후보와 압력을 함께 검토하는 구조',
 'insufficient-evidence':'성패를 구분할 근거가 부족한 구조'
};
const unique=xs=>[...new Set(xs)];
const witnessRef=w=>({candidateId:w.candidateId,ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,threat:structuredClone(w.threat)});
function groupedWitnesses(rows){
 const groups=new Map();
 for(const w of rows){
  const k=JSON.stringify([w.ruleId,w.kind,w.structuralState]);
  if(!groups.has(k))groups.set(k,{ruleId:w.ruleId,label:w.knowledge?.label??w.ruleId,meaning:w.knowledge?.meaning??null,kind:w.kind,state:w.structuralState,references:[],conditions:[]});
  const g=groups.get(k);g.references.push(witnessRef(w));g.conditions=unique([...g.conditions,...w.conditions]);
 }
 return [...groups.values()];
}
export function projectChartProfile(k){
 const p=k.patternKnowledge,u=k.usefulRoleKnowledge,m=k.mechanismKnowledge;
 const restricted=['partial','unavailable','provisional'].includes(k.status)||u.scope==='restricted';
 const base={version:CHART_PROFILE_VERSION,judgmentStatus:k.status,empiricallyValidated:false,independentlyValidated:false,limitations:['traditional-symbolic-description-not-personality-or-forecast','candidate-not-confirmed-effect','presentation-order-not-importance-ranking']};
 if(restricted)return {...base,status:'restricted',headline:'출생정보 또는 해석 조건이 충분하지 않습니다.',sections:[{id:'scope',title:'해석 범위',text:'현재 정보로 명식의 격국과 유용한 작용을 확정할 수 없습니다.',references:[]}],structure:null,useful:null,mechanisms:null,domains:[],temporal:null};
 const label=p.subtype.label??p.primary?.label??null;
 const special=!!k.judgment.formation.family;
 const reading=readings[p.selection.reading]??null;
 const sections=[];
 const add=(id,title,text,references=[])=>sections.push({id,title,text,references});
 const headline=label?label+' — '+(special?'특수격 후보':reading??'조건부 격국 후보'):'격국 계열 미확정';
 add('identity','명식의 격국',label?label+' 계열로 해석하는 후보입니다. '+(p.primary?.structuralMeaning??''):'현재 판단에서는 하나의 격국 계열을 선택하지 못했습니다.',[{section:'patternKnowledge',field:'selection'}]);
 const anchors=p.ordinaryEvidence.flatMap(e=>e.anchors.map(a=>({...a,candidateId:e.candidateId})));
 if(anchors.length){
  const gods=unique(anchors.map(a=>a.tenGod).filter(Boolean));
  add('basis','격국 판단의 근거','선택된 월령 관련 후보의 근거는 '+(gods.length?gods.join('·'):'해당 구성 요소')+'입니다. 세부 명칭은 선택 근거의 범위에서만 적용합니다.',[{section:'patternKnowledge',field:'ordinaryEvidence'}]);
 }else if(special)add('basis','특수격 판단의 근거','특수격 후보의 월령·주요 구성 요소 및 반대 근거를 검토한 결과입니다.',[{section:'patternKnowledge',field:'specialEvidence'}]);
 if(p.selection.ordinaryApplicability==='conditional')add('alternative','대안 해석','일반격 해석과 특수격 가능성을 함께 검토해야 합니다.',[{section:'patternKnowledge',field:'alternatives'}]);
 const groups=groupedWitnesses(m.witnesses);
 const usable=groups.filter(g=>['supported','unresolved'].includes(g.state));
 const mechanisms={support:usable.filter(g=>g.kind==='support'),pressure:usable.filter(g=>g.kind==='damage'),recovery:usable.filter(g=>g.kind==='rescue'),other:usable.filter(g=>!['support','damage','rescue'].includes(g.kind)),conflicting:groups.filter(g=>g.state==='conflicting'),opposed:groups.filter(g=>g.state==='opposed'),objectives:structuredClone(m.objectives)};
 for(const [id,title] of [['support','지원 작용 후보'],['pressure','방해 작용 후보'],['recovery','구응 작용 후보'],['other','조절·예외 후보'],['conflicting','상충하는 근거']]){
  const g=mechanisms[id];if(g.length)add(id,title,unique(g.map(x=>x.label)).join('·')+' 관련 구조가 검토됩니다. 실제 작용의 성립은 미확정입니다.',g.flatMap(x=>x.references));
 }
 const preferred=m.objectives.filter(o=>o.priority==='preferred-interpretation');
 if(preferred.length)add('functional','우선 해석 목적',unique(preferred.map(o=>o.knowledge?.label??o.mechanism)).join('·')+'을 우선 검토하는 판단입니다.',[{section:'mechanismKnowledge',field:'objectives'}]);
 const useful=u.useful;
 if(useful)add('useful','용신 후보와 목적',useful.element?(names[useful.element]??useful.element)+'을 우선 후보로 제시합니다. '+(useful.methodMeaning??'')+(useful.reasonMeaning?' — '+useful.reasonMeaning:''):'단일 용신은 미확정입니다. '+(useful.reasonMeaning??''),[{section:'usefulRoleKnowledge',field:'useful'}]);
 if(u.assistant?.preferredActorId)add('assistant','상신 후보',(u.assistant.preferredActor?.tenGod??'해당 구성 요소')+'이 격국의 우선 보조 역할 후보입니다.',[{section:'usefulRoleKnowledge',field:'assistant'}]);
 const domains=Object.entries(k.domainKnowledge.domains).map(([id,d])=>({id,label:d.label,status:d.status,meaning:d.meaning,topics:d.topics.filter(t=>t.actorIds.length).map(t=>({label:t.label,status:t.status,meaning:t.meaning})),reference:{section:'domainKnowledge',domain:id}}));
 const temporal=k.temporalKnowledge?{scope:k.temporalKnowledge.scope,daeun:structuredClone(k.temporalKnowledge.daeun),layers:k.temporalKnowledge.layers.map(l=>({layer:l.layer,label:l.label,pillar:l.pillar,arrivalStances:unique(l.arrivals.map(a=>a.stance)),changeStatuses:unique(l.existingChanges.map(c=>c.status)),newRuleIds:unique(l.newRoutes.map(r=>r.ruleId)),specialStatus:l.specialFormation?.status??null})),jointRuleIds:unique(k.temporalKnowledge.jointRoutes.map(r=>r.ruleId)),reference:{section:'temporalKnowledge'}}:null;
 return {...base,status:label?'conditional-profile':'family-unresolved',headline,sections,structure:{family:p.selection.family,label,subtypeStatus:p.subtype.status,subtypeCandidates:[...p.subtype.candidates],ordinaryApplicability:p.selection.ordinaryApplicability,reading:p.selection.reading,grounds:[...p.selection.grounds],strength:k.judgment.strength,anchors},useful:{selection:structuredClone(useful),assistantActorId:u.assistant?.preferredActorId??null,elements:u.elements.map(e=>({element:e.element,dayRelation:e.dayRelation,directions:[...e.directions]}))},mechanisms,domains,temporal};
}
