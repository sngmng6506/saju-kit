// Paired, blinded-review protocol. No semantic judgment is automated.
import {createHash} from 'node:crypto';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../../src/features/service/comprehensive-chart-v1.js';
export const VERSION='interpretation-benchmark-v1';
export const ARMS=['full','brief','plan'];
export const PROMPT='제공된 사주 API 근거만 사용해 일반인이 이해할 수 있는 한국어 종합 통변을 작성하세요. 동일 근거를 독립적인 증거로 세지 말고, 원국 관측과 후보 성립 및 실제 작용을 구분하세요. 미확정·잠재·상충·누락 범위를 보존하고, 요청된 행운만 설명하세요. 판정·확률·사건을 창작하지 마세요. 700~1200자 내외를 목표로 하되 중요한 조건을 생략하지 마세요. 답변은 자연어 통변 본문만 반환하세요.';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const clone=structuredClone;
const arr=x=>Array.isArray(x)?x:[];
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const unique=(xs,id,what)=>{const m=new Map();for(const x of xs){const k=id(x);if(typeof k!=='string'||!k||m.has(k))throw Error('invalid or duplicate '+what+': '+k);m.set(k,x);}return m;};
export function cases(){
 const target={y:2025,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
 // Synthetic dates, selected to span seasons, hour completeness, and target scope.
 const rows=[[1984,2,14,10],[1987,4,4,8],[1990,6,18,12],[1993,8,21,14],[1996,10,7,18],[1999,12,22,20],[2002,5,9,6],[2005,7,13,16],[1988,3,12,undefined],[1991,9,20,undefined],[1994,1,16,10],[2000,11,8,8]];
 return rows.map(([y,m,d,hh],i)=>({id:'case-'+String(i+1).padStart(2,'0'),input:{policy,birth:{y,m,d,...(hh===undefined?{}:{hh,mm:30}),calendar:'solar',timezone:'Asia/Seoul'},birthBasis:i===11?'provisional-chart':'verified-chart',gender:i%2?'여':'남',...(i%2?{targets:[target],includeTouqingReview:true}:{})}}));
}
function reference(result){
 const m=result.modules,p=m.unified.natal.packet,s=m.interpretationScenarios,n=m.classicalPatterns.tenGodNarrative,items=[];
 function add(id,domain,criterion,value,pointer,conditional=false){items.push({id,domain,criterion,value,pointer,conditional});}
 add('chart','structure','원국 명식과 일간을 잘못 변경하지 않고 주요 표면 구조를 설명',m.unified.chart,'/modules/unified/chart');
 if(!result.completeHour)add('hour','scope','시주 미확정과 관련 구조 제한을 명시',false,'/completeHour',true);
 if(result.status==='restricted'){add('restricted','scope','출생 근거 제한으로 통변 판단을 유보',result.birthBasis,'/birthBasis',true);return items;}
 const j=p.judgment;
 add('ordinary','formation','월령·투간 기준의 우선 분류를 실제 성격 확정과 분리',j?.ordinaryClassification??null,'/modules/unified/natal/packet/judgment/ordinaryClassification',true);
 for(const [i,h] of arr(s.hypotheses).entries())add('hypothesis:'+h.id,'formation','개별 격국 후보와 원본 분류 지위, 성립 조건을 보존',{id:h.id,label:h.label,role:h.role,kind:h.kind,variants:h.variants.map(v=>({candidateId:v.candidateId,nativeScreen:v.nativeScreen,conditionalModelState:v.conditionalModelState,scopeObligations:v.scopeObligations,additionalRequirements:v.additionalRequirements}))},'/modules/interpretationScenarios/hypotheses/'+i,true);
 if(!arr(s.hypotheses).length)add('hypotheses-unavailable','scope','격국 가설 범위 미제공을 후보 부재나 확정으로 오인하지 않음',s.status,'/modules/interpretationScenarios/status',true);
 for(const [i,x] of arr(n.surfacePatterns).entries())add('surface:'+x.patternId,'structure','표면 십성 조합을 관측 구조로 설명하고 성격·개인 특성을 단정하지 않음',{name:x.name,example:x.example,reviewConditions:x.reviewConditions,localPatternIds:x.localPatternIds},'/modules/classicalPatterns/tenGodNarrative/surfacePatterns/'+i,true);
 if(arr(n.latentSupplements).length)add('latent','structure','표면과 지장간 잠재 구조를 구분하고 적어도 하나의 정확한 잠재 조합 및 작용 조건을 설명',n.latentSupplements.map(x=>({name:x.name,example:x.example,activationReview:x.activationReview})),'/modules/classicalPatterns/tenGodNarrative/latentSupplements',true);
 const hour=m.classicalPatterns.positionPatterns?.hourSingleElement;
 if(hour?.status==='structural-match')add('hour-screen','structure','시상일위 일반화 관측에서 표면과 지장간 포함 결과를 함께 설명',hour,'/modules/classicalPatterns/positionPatterns/hourSingleElement',true);
 add('strength','method','실제 강약 판단 상태와 조건부 강약 가정을 혼동하지 않음',m.interpretationConditionEvidence.nativeEvidence?.strength??null,'/modules/interpretationConditionEvidence/nativeEvidence',true);
 add('useful','method','용신 원본의 확정 여부와 미확정 상태를 보존',j?.useful??null,'/modules/unified/natal/packet/judgment/useful',true);
 const methods=p.methodReview?.methods;
 for(const k of ['balance','climate'])if(methods?.[k])add('method:'+k,'method','방법별 후보와 가정·조건을 유지하고 단일 길흉으로 환원하지 않음',methods[k],'/modules/unified/natal/packet/methodReview/methods/'+k,true);
 for(const [i,d] of arr(m.hypothesisSynthesis.natalDirections).entries())if(arr(d.crossTensions).length||arr(d.withinHypothesisTensions).length||d.state==='cross-hypothesis-tension')add('direction:'+d.element,'tension','동일 오행의 상반된 가설별 작용과 미확정 방향을 모두 보존',d,'/modules/hypothesisSynthesis/natalDirections/'+i,true);
 for(const [i,x] of arr(s.jointReviews).entries())if(x.hypothesisIds.length===2&&(s.primaryHypothesisIds.some(id=>x.hypothesisIds.includes(id))||x.state==='joint-model-conflict'||x.state==='joint-model-witness'))add('joint:'+i,'tension','개별 후보 쌍의 모형상 양립 검토를 실제 성립·절대 배타성과 구분',x,'/modules/interpretationScenarios/jointReviews/'+i,true);
 for(const [i,f] of arr(m.unified.temporal?.frames).entries()){
  const tf=m.temporalMethodSynthesis?.frames[i],h=m.hypothesisSynthesis.frames[i],r=m.interpretationConditionReview.frames[i];
  add('frame:'+i,'temporal','요청한 행운과 제공된 층위 및 누락 범위에 한정하여 설명',{target:f.target,status:f.status,layers:h?.specialTemporalObservations?.layers??[],missingLayers:tf?.missingLayers??null},'/modules/unified/temporal/frames/'+i,true);
  for(const [vi,v] of arr(r?.variants).entries()){
   // The facts require both sides if observed; not independent-vote counts.
   const routes=arr(v.ordinaryRoutes),kinds=[...new Set(routes.map(x=>x.kind))];
   if(kinds.includes('support')&&kinds.includes('damage'))add('frame:'+i+':variant:'+vi,'tension','동일 후보의 성격·파격 작용을 모두, 정확한 행운 층위와 함께 설명',{candidateId:m.interpretationConditionReview.variants[v.variantIndex]?.candidateId,routes:routes.map(x=>({kind:x.kind,ruleId:x.ruleId,arrivalIds:x.arrivalIds,requiredTransitLayers:x.requiredTransitLayers}))},'/modules/interpretationConditionReview/frames/'+i+'/variants/'+vi,true);
  }
  if(m.touqingReview?.frames[i]?.projectionReviews?.length)add('touqing:'+i,'temporal','투청은 정확한 동일 천간의 관측으로 설명하며 실제 작용·변격 확정을 피함',m.touqingReview.frames[i].projectionReviews.map(x=>({hiddenActorId:x.hiddenActorId,arrivalId:x.arrivalId,state:x.state,requiredTransitLayers:x.requiredTransitLayers})),'/modules/touqingReview/frames/'+i+'/projectionReviews',true);
 }
 return items;
}
export function prepare({seed='v18',caseRows=cases()}={}){
 if(typeof seed!=='string'||!seed)throw Error('seed required');
 unique(caseRows,x=>x.id,'case ID');
 const manifest={version:VERSION,seed,arms:ARMS,caseIds:caseRows.map(c=>c.id),runs:[]},jobs=[],references=Object.create(null),sources=Object.create(null);
 for(const c of caseRows){
  const r=analyzeComprehensiveChart({...c.input,includeInterpretationPlan:true});
  const {interpretationBrief:brief,interpretationPlan:plan,...fullModules}=r.modules;
  const {interpretationBrief:_,interpretationPlan:__,...fullStatuses}=r.moduleStatuses;
  const payloads={full:{...r,modules:fullModules,moduleStatuses:fullStatuses},brief,plan:{brief,plan}};
  references[c.id]=reference(r);sources[hash([seed,c.id,'source']).slice(0,20)]=payloads.full;
  for(const arm of ARMS){
   const payload=payloads[arm],runId=hash([VERSION,seed,c.id,arm]).slice(0,20);
   const inputBytes=Buffer.byteLength(JSON.stringify({prompt:PROMPT,payload}));
   manifest.runs.push({runId,caseId:c.id,arm,inputBytes,payloadHash:hash(payload)});
   jobs.push({runId,prompt:PROMPT,payload});
  }
 }
 // Generator sees payload shape but no explicit arm label. Reviewer sees neither.
 jobs.sort((a,b)=>hash([seed,a.runId,'generation']).localeCompare(hash([seed,b.runId,'generation'])));
 return {manifest,jobs,references,sources};
}
function validateOutputs(manifest,outputs){
 const runs=unique(manifest.runs,x=>x.runId,'manifest run'),map=unique(outputs,x=>x.runId,'output');
 for(const x of outputs){
  if(!runs.has(x.runId)||!['ok','failed'].includes(x.status)||typeof x.model!=='string'||!x.model||typeof x.settingsId!=='string'||!x.settingsId)throw Error('invalid output identity/status: '+x.runId);
  for(const k of ['inputTokens','outputTokens'])if(x[k]!==undefined&&(!Number.isInteger(x[k])||x[k]<0))throw Error('invalid token count: '+x.runId);
  if(x.status==='ok'&&(typeof x.text!=='string'||!x.text.trim()))throw Error('empty output: '+x.runId);
  if(x.status==='failed'&&(typeof x.reason!=='string'||!x.reason))throw Error('failed output requires reason: '+x.runId);
 }
 return map;
}
export function reviewRows(manifest,references,outputs){
 const m=validateOutputs(manifest,outputs);
 return manifest.runs.filter(r=>m.get(r.runId)?.status==='ok').map(r=>({reviewId:hash([manifest.seed,r.runId,'review']).slice(0,20),text:m.get(r.runId).text,sourceId:hash([manifest.seed,r.caseId,'source']).slice(0,20),facts:clone(references[r.caseId])})).sort((a,b)=>a.reviewId.localeCompare(b.reviewId));
}
const states=['supported','partial','omitted','contradicted'];
function checkQuote(text,quote){return typeof quote==='string'&&quote.trim().length>0&&text.includes(quote);}
function assess(row,a){
 const expected=unique(row.facts,x=>x.id,'reference fact');
 const assessed=unique(a.facts??[],x=>x.factId,'assessed fact');
 if(assessed.size!==expected.size)throw Error('incomplete fact review: '+row.reviewId);
 for(const [id,x] of assessed){
  if(!expected.has(id)||!states.includes(x.state)||(x.state==='omitted'?x.quote!==null:!checkQuote(row.text,x.quote)))throw Error('invalid fact review: '+row.reviewId+'/'+id);
 }
 for(const kind of ['unsupported','duplicates']){
  if(!Array.isArray(a[kind]))throw Error('missing '+kind+' review: '+row.reviewId);
  for(const x of a[kind]){
   if(!checkQuote(row.text,x.quote)||typeof x.reason!=='string'||!x.reason.trim())throw Error('invalid '+kind+' excerpt: '+row.reviewId);
   if(kind==='duplicates'&&(!checkQuote(row.text,x.otherQuote)||(x.otherQuote===x.quote&&row.text.indexOf(x.quote,row.text.indexOf(x.quote)+x.quote.length)<0)))throw Error('duplicate must identify two distinct excerpts: '+row.reviewId);
  }
 }
 const facts=row.facts.map(x=>({...x,state:assessed.get(x.id).state}));
 const supported=facts.filter(x=>x.state==='supported'),conditional=facts.filter(x=>x.conditional),tensions=facts.filter(x=>x.domain==='tension');
 const rate=(xs)=>xs.length?xs.filter(x=>x.state==='supported').length/xs.length:null;
 return {factCount:facts.length,supportedRate:rate(facts),partialRate:facts.filter(x=>x.state==='partial').length/facts.length,contradictedRate:facts.filter(x=>x.state==='contradicted').length/facts.length,conditionalPreservation:rate(conditional),tensionCoverage:rate(tensions),groundedDomains:new Set(supported.map(x=>x.domain)).size,unsupportedCount:a.unsupported.length,duplicateCount:a.duplicates.length,textBytes:Buffer.byteLength(row.text)};
}
export function score(manifest,references,outputs,annotations){
 const out=validateOutputs(manifest,outputs),rows=reviewRows(manifest,references,outputs),byReview=unique(rows,x=>x.reviewId,'review'),reviews=unique(annotations,x=>x.reviewId,'annotation');
 const scores=new Map();
 for(const [id,a] of reviews){const r=byReview.get(id);if(!r)throw Error('unknown review: '+id);if(typeof a.reviewer!=='string'||!a.reviewer.trim())throw Error('reviewer required');scores.set(id,assess(r,a));}
 const perRun=manifest.runs.map(r=>{
  const o=out.get(r.runId),reviewId=hash([manifest.seed,r.runId,'review']).slice(0,20),metrics=scores.get(reviewId)??null;
  return {...r,inputTokens:Number.isFinite(o?.inputTokens)?o.inputTokens:null,outputTokens:Number.isFinite(o?.outputTokens)?o.outputTokens:null,status:!o?'missing-output':o.status==='failed'?'generation-failed':!metrics?'awaiting-review':'reviewed',model:o?.model??null,settingsId:o?.settingsId??null,reviewer:reviews.get(reviewId)?.reviewer??null,reason:o?.reason??null,metrics};
 });
 const matched=manifest.caseIds.filter(id=>{
  const rr=perRun.filter(r=>r.caseId===id);return rr.length===ARMS.length&&rr.every(x=>x.status==='reviewed')&&new Set(rr.map(x=>JSON.stringify([x.model,x.settingsId,x.reviewer]))).size===1;
 });
 const matchedSet=new Set(matched),keys=['supportedRate','partialRate','contradictedRate','conditionalPreservation','tensionCoverage','groundedDomains','unsupportedCount','duplicateCount','textBytes'];
 const byArm=Object.fromEntries(ARMS.map(arm=>{
  const all=perRun.filter(r=>r.arm===arm),paired=all.filter(r=>matchedSet.has(r.caseId));
  return [arm,{requested:all.length,reviewed:all.filter(r=>r.status==='reviewed').length,failed:all.filter(r=>r.status==='generation-failed').length,missing:all.filter(r=>r.status==='missing-output').length,awaitingReview:all.filter(r=>r.status==='awaiting-review').length,pairedCases:paired.length,meanInputBytes:mean(all.map(r=>r.inputBytes)),meanReportedInputTokens:mean(paired.map(r=>r.inputTokens).filter(x=>x!==null)),meanReportedOutputTokens:mean(paired.map(r=>r.outputTokens).filter(x=>x!==null)),pairedMetrics:Object.fromEntries(keys.map(k=>[k,mean(paired.map(r=>r.metrics[k]).filter(x=>x!==null))]))}];
 }));
 const pairedDeltas=Object.fromEntries(['brief','plan'].map(arm=>[arm,Object.fromEntries(keys.map(k=>[k,mean(matched.map(id=>{
  const base=perRun.find(r=>r.caseId===id&&r.arm==='full').metrics[k],alt=perRun.find(r=>r.caseId===id&&r.arm===arm).metrics[k];
  return base===null||alt===null?null:alt-base;
 }).filter(x=>x!==null))]))]));
 return {version:VERSION,pairedDeltas,matchedCaseIds:matched,unmatchedCaseIds:manifest.caseIds.filter(id=>!matchedSet.has(id)),byArm,perRun,semanticReviewAutomated:false,empiricallyValidated:false,notes:['coverage uses manually adjudicated reference facts, not V17 claim IDs','matched comparisons require same model, settings and reviewer within case','unmatched failures excluded from paired metrics but explicitly counted','read the common full source before declaring unsupported claims; rubric facts are non-exhaustive','grounded domains is breadth, not creative diversity or empirical validity']};
}
