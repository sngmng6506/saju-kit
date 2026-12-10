// Engine-owned typed statements, not a semantic classifier of free text.
const required=s=>s==='required-effective'||s==='required-ineffective';
const eq=(a,b)=>{
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>eq(v,b[i]));
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&eq(a[k],b[k]));
};
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function buildFormationStatementContract(brief){
 const refs=new Map(brief.references.map(r=>[r.id,r])),facts=[];
 const add=(id,ref,assertion,required=false)=>{
 if(!refs.has(ref))throw Error('statement evidence missing');
 facts.push({id,evidenceId:ref,kind:refs.get(ref).kind,required,assertion});
 };
 const s=brief.summary,a=brief.analysis;
 add('scope','scope',{type:'scope',state:s.state,completeHour:s.completeHour,missingLayers:s.missingLayers,actualFormation:null},true);
 add('limits','limits',{type:'limitations',actualFormation:null,actualOutcome:null,empiricallyValidated:false},true);
 if(!a)return {summary:s,facts,semanticValidation:false};
 add('native','native',{type:'native-judgment',state:s.state,modeled:s.modeled,actualFormation:null},true);
 add('coverage','coverage',{type:'coverage',totalRoutes:brief.coverage.totalRoutes,omittedDetailRoutes:brief.coverage.omittedDetailRoutes,unavailableDetailRoutes:brief.coverage.unavailableDetailRoutes},true);
 if(refs.has('structural-limits'))add('structural-limits','structural-limits',{type:'structural-limits',...a.structuralLimits},true);
 if(a.selected){
 add('selected','selected',{type:'selected-judgment',state:a.selected.state,selection:s.selection,actualFormation:null},true);
 for(const [i,objectiveIds] of a.selected.minimalConflicts.entries())add('conflict-'+(i+1),'selected',{type:'objective-conflict',objectiveIds,actualConflict:null},true);
 if(a.selected.conflictSearchComplete===false)add('conflict-incomplete','selected',{type:'conflict-search-incomplete'},true);
 for(const [i,x] of a.selected.roleConflicts.entries())add('role-conflict-'+(i+1),'selected',{type:'fixed-role-conflict',actorId:x.actorId,workIds:x.workIds,actualConflict:null},true);
 }
 for(const r of a.routes){
 const f=r.ref;
 if(r.explicitAssumption!==null)add(f+'-assumed',f,{type:'route-assumption',routeRef:f,effective:r.explicitAssumption,actualEffect:null},true);
 if(required(r.nativeRequirement))add(f+'-native',f,{type:'route-necessity',scope:'native',routeRef:f,effective:r.nativeRequirement==='required-effective',actualEffect:null},true);
 if(required(r.selectedRequirement)&&r.reasons.includes('selected-necessity'))add(f+'-selected',f,{type:'route-necessity',scope:'selected',routeRef:f,effective:r.selectedRequirement==='required-effective',actualEffect:null},true);
 if(!facts.some(x=>x.evidenceId===f)&&refs.get(f)?.required)add(f+'-context',f,{type:'route-context',routeRef:f,grounded:r.grounded,actualEffect:null},true);
 for(const [i,o] of r.opposedObservations.entries())add('O'+f.slice(1)+'-'+(i+1),'O'+f.slice(1),{type:'opposing-observation',routeRef:f,condition:o.condition,truth:false,actualCondition:null},true);
 for(const [i,o] of (r.positiveObservations??[]).entries())add('P'+f.slice(1)+'-'+(i+1),'P'+f.slice(1),{type:'positive-observation',routeRef:f,condition:o.condition,truth:true,actualCondition:null});
 // Only proven decisive outcomes; unmodeled and unresolved are never
 // upgraded to exclusion. A second-stage plan is available in the brief.
 for(const [scope,q] of [['native',r.nativeQuery],['selected',r.selectedQuery]])if(q)for(const [effective,state] of [[true,q.ifEffective],[false,q.ifIneffective]])if(['joint-satisfied','joint-excluded'].includes(state))add(f+'-'+scope+'-'+(effective?'true':'false'),f,{type:'conditional-decision',scope,routeRef:f,effective,state,actualFormation:null});
 }
 if(new Set(facts.map(x=>x.id)).size!==facts.length||brief.references.some(r=>r.required&&!facts.some(f=>f.required&&f.evidenceId===r.id)))throw Error('statement mandatory coverage mismatch');
 return {summary:s,facts,semanticValidation:false};
}
export function validateFormationStatements(contract,response){
 const issues=[],fail=(code,id=null)=>issues.push({code,id}),seen=new Set(),facts=new Map(contract.facts.map(f=>[f.id,f]));
 if(!object(response)||Object.keys(response).some(k=>!['summary','statements','limitationsAcknowledged'].includes(k))||!Array.isArray(response.statements)){fail('invalid-response');}
 else{
 if(!eq(response.summary,contract.summary))fail('summary-mismatch');
 if(response.limitationsAcknowledged!==true)fail('limitations-not-acknowledged');
 for(const x of response.statements){
 if(!object(x)||Object.keys(x).some(k=>!['id','assertion'].includes(k))||typeof x.id!=='string'){fail('invalid-statement');continue;}
 if(seen.has(x.id)){fail('duplicate-statement',x.id);continue;}
 const f=facts.get(x.id);
 if(!f){fail('unknown-statement',x.id);continue;}
 if(!eq(x.assertion,f.assertion)){fail('assertion-mismatch',x.id);continue;}
 seen.add(x.id);
 }
 }
 const missingRequired=contract.facts.filter(f=>f.required&&!seen.has(f.id)).map(f=>f.id);
 for(const id of missingRequired)fail('missing-required-statement',id);
 return {valid:!issues.length,issues,missingRequired,structuredValidation:true,semanticValidation:false,requiresSemanticReview:true};
}
const scopeLabel=s=>s==='native'?'기본 격국 모델':'선택된 종합 조건';
const polarity=x=>x?'유효':'무효';
const states={'modeled-conditions-satisfied':'모델 조건 충족','modeled-condition-blocked':'모델 조건 차단','modeled-conditions-unresolved':'모델 조건 미확정','restricted':'분석 제한','graph-uncovered':'규칙 그래프 범위 밖','scope-incomplete':'분석 범위 불완전','jointly-possible':'공동 충족 가능','individual-obstruction':'개별 조건 차단','joint-only-obstruction':'공동 조건에서만 차단','no-modeled-formation':'모델 성립 조합 없음','budget-exceeded':'계산 한도 초과','incomplete-comparison':'비교 미완료','joint-satisfied':'공동 조건 충족','joint-excluded':'공동 조건 배제'};
const label=s=>states[s]??s;
export function renderFormationStatementsKo(contract,response){
 const validation=validateFormationStatements(contract,response);
 if(!validation.valid)return {validation,sentences:[],actualFormation:null};
 const facts=new Map(contract.facts.map(f=>[f.id,f]));
 return {validation,sentences:response.statements.map(({id})=>{
 const f=facts.get(id),a=f.assertion;let text;
 switch(a.type){
 case 'scope':text='분석 범위: '+label(a.state)+(a.completeHour?'':' (시주 정보 불완전)')+(a.missingLayers.length?' / 누락된 운 범위: '+a.missingLayers.join(', '):'')+'.';break;
 case 'limitations':text='이 결과는 전통 명리 규칙의 조건부 모델입니다. 실제 작용력, 격국 성립 및 미래 사건은 확정되지 않았습니다.';break;
 case 'native-judgment':text='기본 격국 모델의 판단은 '+label(a.state)+'입니다.';break;
 case 'coverage':text='전체 작용 경로 '+a.totalRoutes+'개 중 상세 생략 '+a.omittedDetailRoutes+'개, 상세 미제공 '+a.unavailableDetailRoutes+'개입니다. 생략은 부정 근거가 아닙니다.';break;
 case 'selected-judgment':text='명시적으로 선택한 종합 조건의 판단은 '+label(a.state)+'입니다. 기본 격국 자체의 실제 성패와는 구분합니다.';break;
 case 'objective-conflict':text='선택 조건 '+a.objectiveIds.join('·')+'은 해당 성립 모델에서 최소 충돌 집합을 이룹니다. 실제 작용 충돌의 확정은 아닙니다.';break;
 case 'conflict-search-incomplete':text='선택 조건의 충돌 탐색이 완전하지 않아 추가 충돌 가능성을 배제하지 않습니다.';break;
 case 'fixed-role-conflict':text='성분 '+a.actorId+'의 주공 '+a.workIds.join('·')+'은 고정 역할 가설에서 충돌합니다. 실제 충돌은 미확정입니다.';break;
 case 'route-assumption':text=a.routeRef+' 경로의 '+polarity(a.effective)+'는 명시적으로 입력한 가정입니다.';break;
 case 'route-necessity':text=scopeLabel(a.scope)+'의 성립 조합에서는 '+a.routeRef+' 경로가 '+polarity(a.effective)+'해야 합니다. 실제 효력은 미확정입니다.';break;
 case 'route-context':text=a.routeRef+' 경로는 '+(a.grounded?'구조적 근거가 관측된':'구조적 근거가 미확정인')+' 경로이며 실제 효력은 미확정입니다.';break;
 case 'structural-limits':text=(!a.groundedSupportObserved?'모델에서 구조적으로 확인된 지지 경로가 없습니다. ':'')+(a.ungroundedRequiredEffectiveRefs.length?'유효가 요구되나 구조적 근거가 확인되지 않은 경로: '+a.ungroundedRequiredEffectiveRefs.join(', ')+'. ':'')+(a.unresolvedRoleActorIds.length?'미해결 역할 성분: '+a.unresolvedRoleActorIds.join(', ')+'. ':'')+'이는 실제 파격이나 무효의 확정이 아닙니다.';break;
 case 'positive-observation':text=a.routeRef+'의 '+a.condition+' 관측 조건이 충족되었습니다. 실제 작용 효력은 미확정입니다.';break;
 case 'opposing-observation':text=a.routeRef+'의 '+a.condition+' 관측 조건은 충족되지 않았습니다. 이는 관측 술어의 결과이며 실제 문헌 조건이나 작용 무효를 확정하지 않습니다.';break;
 case 'conditional-decision':text=a.routeRef+' 경로를 '+polarity(a.effective)+'하다고 가정하면 '+scopeLabel(a.scope)+'에서 '+label(a.state)+'이 도출됩니다. 실제 성패의 확정은 아닙니다.';break;
 default:throw Error('statement rendering type missing');
 }
 return {id,evidenceId:f.evidenceId,kind:f.kind,text};
 }),actualFormation:null};
}
