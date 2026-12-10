import {observeClassicalCondition} from './v57-classical-condition-observations.mjs';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),unique=xs=>[...new Set(xs)];
const signature=roles=>key(Object.entries(roles).sort(([a],[b])=>a.localeCompare(b)));
const inc=(o,k)=>o[k]=(o[k]??0)+1;
// Build a compact decision frontier. A literal is a requested efficacy
// assumption; observations attached to it are not proof of its truth.
export function collectDecisionLiterals(certificate){
 const rows=new Map();
 const add=(x,kind,clauseId,mandatory)=>{
 const id=key([x.routeId,x.effective]);
 const row=rows.get(id)??{...x,satisfactionClauses:[],blockingClauses:[],mandatoryForSatisfaction:false};
 row[kind].push(clauseId);
 if(mandatory)row.mandatoryForSatisfaction=true;
 rows.set(id,row);
 };
 for(const g of certificate.satisfaction.groups)for(const x of g.choices)add(x,'satisfactionClauses',g.clauseId,g.choices.length===1);
 for(const a of certificate.blocking.alternatives)for(const x of a.assignments)add(x,'blockingClauses',a.clauseId,false);
 return [...rows.values()];
}
export function indexDecisionEvidence(packet,candidateId,hidden){
 const v3=packet.legacy,v2=v3.legacy,ev=v2.legacy.evidence;
 const c=packet.canonicalCandidates.find(x=>x.candidateId===candidateId),original=v2.candidates.find(x=>x.candidateId===candidateId),projected=v3.projectedCandidates.find(x=>x.candidateId===candidateId),raw=ev.patternCandidates.find(x=>x.candidateId===candidateId);
 if(!c||!original||!projected||!raw)throw Error('decision frontier candidate missing');
 const originals=new Map(original.witnesses.map(w=>[wk(w),w])),projections=new Map(projected.witnesses.map(w=>[wk(w),w])),rawIndex=new Map(raw.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),w])));
 const targetIds=new Set((hidden?.contexts??[]).map(x=>x.canonicalRouteId));
 const sourceIds=new Map();
 for(const x of hidden?.sourceCommand?.contexts??[]){const prior=sourceIds.get(x.canonicalRouteId)??[];sourceIds.set(x.canonicalRouteId,unique([...prior,...x.variants.filter(v=>v.exact).map(v=>v.id)]));}
 const scope={complete:packet.completeHour&&!packet.missingLayers.length,profiles:v2.profiles,rootRows:ev.rootReviews.map(x=>x.row),contacts:ev.contacts};
 const routes=new Map(c.routes.map(r=>[r.id,r])),cache=new Map();
 return {review(routeId){
 if(cache.has(routeId))return cache.get(routeId);
 const r=routes.get(routeId);if(!r)throw Error('decision frontier route missing');
 const sources=r.sources.map(s=>{
 const w=originals.get(wk(s)),rw=rawIndex.get(wk(s));if(!w||!rw)throw Error('decision frontier source missing');
 const a=s.type==='projection'?projections.get(wk(s))?.alternatives.find(x=>x.id===s.alternativeId):null;
 if(s.type==='projection'&&!a)throw Error('decision frontier alternative missing');
 if(signature(a?.roles??rw.roles)!==signature(r.roles))throw Error('decision frontier role mismatch');
 const conditions=unique(w.unresolvedClassicalConditions).map(condition=>({condition,observation:observeClassicalCondition(condition,r.ruleId,r.roles,scope),actualCondition:null}));
 const edges=(a?.edges??w.edges).map(e=>({edgeId:e.edgeId,kind:e.kind,fromActorId:e.fromActorId,toActorId:e.toActorId,state:e.state,sourceBasis:e.sourceBasis??null,targetBasis:e.targetBasis??null,actualEffect:null}));
 return {type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId,state:s.state,grounded:s.grounded,conditions,edges,actualEffect:null};
 });
 const row={routeId,kind:r.kind,ruleId:r.ruleId,roles:r.roles,grounded:r.grounded,threatRouteIds:r.threatRouteIds,conditionalTargetObserved:targetIds.has(routeId),conditionalCommandVariantIds:sourceIds.get(routeId)??[],sources,actualEffect:null};
 cache.set(routeId,row);return row;
 }};
}
export function explainDecisionFrontier(certificate,index,variantId=null){
 const literals=collectDecisionLiterals(certificate);
 return literals.map(l=>{
 const route=index.review(l.routeId);
 // Deduplicate observation conditions across original/projected sources
 // of the SAME canonical assignment, never across physical occurrences.
 const conditions=new Map();
 for(const s of route.sources)for(const c of s.conditions){
 const p=conditions.get(c.condition);
 if(p&&key(p.observation)!==key(c.observation))throw Error('decision frontier observation mismatch');
 conditions.set(c.condition,c);
 }
 const observations=[...conditions.values()];
 const evidenceState=route.grounded?'grounded-structural-context':route.conditionalTargetObserved?'conditional-hidden-target-context':variantId!==null&&route.conditionalCommandVariantIds.includes(variantId)?'conditional-command-context':route.conditionalCommandVariantIds.length?'other-command-hypothesis-context':'unresolved-structural-context';
 return {...l,route,evidenceState,observations,unobservedConditionIds:observations.filter(c=>!c.observation||c.observation.truth===null).map(c=>c.condition),opposedObservationIds:observations.filter(c=>c.observation?.truth===false).map(c=>c.condition),actualLiteral:null};
 });
}
function bucket(){return {rows:0,rowsWithLiterals:0,literals:0,mandatoryLiterals:0,positiveLiterals:0,negativeLiterals:0,byEvidence:{},mandatoryByEvidence:{},byCondition:{},literalWithObservation:0,literalWithOpposedObservation:0,mandatoryWithObservation:0,unobservedOnly:0};}
function add(b,rows){
 b.rows++;if(rows.length)b.rowsWithLiterals++;
 for(const x of rows){
 b.literals++;inc(b.byEvidence,x.evidenceState);
 if(x.effective)b.positiveLiterals++;else b.negativeLiterals++;
 if(x.mandatoryForSatisfaction){b.mandatoryLiterals++;inc(b.mandatoryByEvidence,x.evidenceState);}
 const observed=x.observations.filter(c=>c.observation&&c.observation.truth!==null);
 if(observed.length){b.literalWithObservation++;if(x.mandatoryForSatisfaction)b.mandatoryWithObservation++;}
 else b.unobservedOnly++;
 if(x.opposedObservationIds.length)b.literalWithOpposedObservation++;
 for(const c of x.observations){const p=b.byCondition[c.condition]??={rows:0,observedTrue:0,observedFalse:0,unresolved:0};p.rows++;p[c.observation?.truth===true?'observedTrue':c.observation?.truth===false?'observedFalse':'unresolved']++;}
 }
}
export function createDecisionFrontierAudit(){
 const all={baseline:bucket(),target:bucket(),command:bucket()},current={baseline:bucket(),target:bucket(),command:bucket()};let charts=0;
 return {observeCandidate(packet,c,hidden,review,isCurrent){
 const index=indexDecisionEvidence(packet,c.candidateId,hidden);
 const observe=(kind,certificate,variantId)=>{const rows=explainDecisionFrontier(certificate.conditions,index,variantId);add(all[kind],rows);if(isCurrent)add(current[kind],rows);};
 observe('baseline',review.baselineCertificate,null);observe('target',review.targetCertificate,null);
 for(const v of review.commandReviews)observe('command',v.certificate,v.variantId);
 },finishChart(){charts++;},summary(){return {charts,all,current,scope:'minimal-assumption-evidence-frontier-not-effect-resolution',actualSelection:null};}};
}
