// Real calendar calculations from synthetic birth inputs. Not outcome labels.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {appendFileSync,writeFileSync} from 'node:fs';
import {analyzeConditionalJudgmentV4,selectConditionalJudgmentEvidenceV4,CONDITIONAL_JUDGMENT_V4_VERSION,projectFormationDecisionEvidence,projectFormationExplanationBrief,FORMATION_EXPLANATION_BRIEF_VERSION,validateFormationExplanationBriefResponse,projectFormationBalanceReview,FORMATION_BALANCE_REVIEW_VERSION,FORMATION_EXPLANATION_PROMPT_VERSION,prepareFormationExplanationPrompt,restoreFormationExplanationPrompt,FORMATION_STATEMENT_CONTRACT_VERSION,createFormationStatementContract,validateFormationStatementResponse,renderFormationStatementResponseKo,FORMATION_EXPLANATION_BUNDLE_VERSION,projectFormationExplanationBundle,projectFormationPriorityReview,FORMATION_PRIORITY_REVIEW_VERSION,projectFormationSupplyReview,FORMATION_SUPPLY_REVIEW_VERSION,projectFormationJointReview,FORMATION_JOINT_REVIEW_VERSION,FORMATION_EXPLANATION_SESSION_VERSION,createFormationExplanationSession,analyzeBodyUseReview,BODY_USE_REVIEW_VERSION,BODY_USE_CONVENTION,analyzeMangpaiWork,MANGPAI_WORK_VERSION,MANGPAI_CONVENTION} from 'saju-kit/service';
const births=[
 [1964,2,12,8,20],[1971,8,19,15,30],[1980,1,18,4,45],[1986,5,24,11,20],
 [1990,9,20,6,10],[1997,6,28,8,0],[2001,12,11,19,5],[2004,4,21,13,15],
 [1989,10,15,null,null],[1994,3,18,null,null],[1978,7,17,9,0],[2000,11,22,14,0]
];
const targets=[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2027,m:7,d:18,hh:10,mm:0,timeBasis:'UTC+09:00'}];
const stats={charts:0,frames:0,candidates:0,complete:0,limited:0,explicitAssumptionCases:0,selectedCases:0,opposingObservations:0,opposingRoutes:0,requiredReferences:0,routeRows:0,capComparisons:0,scopedParity:0,validatorAccepted:0,validatorRejected:0,bytesByCap:{0:0,2:0,8:0},maxBytesByCap:{0:0,2:0,8:0},ms:[],states:{},samples:[]};
const policy=FORMATION_EXPLANATION_BRIEF_VERSION;
const temporalStats={comparisons:0,exact:0,limited:0,budget:0};
const sessionStats={sessions:0,frames:0,candidates:0,bundleParity:0,limited:0,bodyUseOptions:0,mangpaiOptions:0,climateOptions:0,selectionParity:0,rejected:0,validated:0,mutationIsolation:0};
const bundleStats={cases:0,parity:0,withSelection:0,withAssumptions:0,limited:0,independentMs:[],bundleMs:[]};
const statementStats={cases:0,required:0,optional:0,accepted:0,rejected:0,byMutation:{},rendered:0};
const promptStats={cases:0,roundtrip:0,compressed:0,plain:0,originalBytes:0,wrapperBaselineBytes:0,promptBytes:0,byCap:{0:{cases:0,originalBytes:0,promptBytes:0},2:{cases:0,originalBytes:0,promptBytes:0},8:{cases:0,originalBytes:0,promptBytes:0}}};
const tokenInputPath=process.env.SAJU_PROMPT_TOKEN_INPUT;if(tokenInputPath)writeFileSync(tokenInputPath,'');
const bytes=v=>Buffer.byteLength(JSON.stringify(v));
const detailIndependent=b=>({...b,coverage:{...b.coverage,maxDetailRoutes:0,detailedRoutes:0,omittedDetailRoutes:0},analysis:b.analysis?{...b.analysis,routes:b.analysis.routes.map(({detailState,detail,...x})=>x)}:null});
function responseFor(b){
 const claims=[...new Set(b.references.filter(r=>r.required).map(r=>r.kind))].flatMap(kind=>{
 const ids=b.references.filter(r=>r.required&&r.kind===kind).map(r=>r.id);
 return Array.from({length:Math.ceil(ids.length/100)},(_,i)=>({kind,text:'contract fixture only',evidenceIds:ids.slice(i*100,i*100+100)}));
 });
 return {summary:b.summary,claims,limitationsAcknowledged:true};
}
function verify(packet,id,query,track){
 const d=projectFormationDecisionEvidence(packet,{candidateId:id,assumptions:query.assumptions}),views=[];
 for(const cap of [0,2,8]){
 const start=performance.now(),b=projectFormationExplanationBrief(packet,{}, {policy,candidateId:id,...query,maxDetailRoutes:cap});stats.ms.push(performance.now()-start);
 assert.equal(b.summary.state,d.state);assert.equal(b.summary.modeled,d.evaluation?.modeled??null);assert.deepEqual(b.summary.assumptions,d.assumptions);assert.equal(b.actualFormation,null);
 const q=JSON.parse(JSON.stringify(b)),response=responseFor(q);
 const encoded=prepareFormationExplanationPrompt(q,{policy:FORMATION_EXPLANATION_PROMPT_VERSION}),restored=restoreFormationExplanationPrompt(JSON.parse(JSON.stringify(encoded)));
 assert.deepEqual(restored,q);assert.equal(validateFormationExplanationBriefResponse(restored,response).valid,true);
 const contract=createFormationStatementContract(restored,{policy:FORMATION_STATEMENT_CONTRACT_VERSION}),sr={summary:contract.summary,limitationsAcknowledged:true,statements:contract.facts.map(f=>({id:f.id,assertion:f.assertion}))};
 const sc=statementStats;sc.cases++;sc.required+=contract.facts.filter(f=>f.required).length;sc.optional+=contract.facts.filter(f=>!f.required).length;
 assert.equal(validateFormationStatementResponse(contract,sr).valid,true);sc.accepted++;
 const rendered=renderFormationStatementResponseKo(contract,sr);assert.equal(rendered.sentences.length,sr.statements.length);sc.rendered+=rendered.sentences.length;
 const reject=(kind,bad)=>{assert.equal(validateFormationStatementResponse(contract,bad).valid,false);assert.equal(renderFormationStatementResponseKo(contract,bad).sentences.length,0);sc.rejected++;sc.byMutation[kind]=(sc.byMutation[kind]??0)+1;};
 reject('missing-required',{...sr,statements:sr.statements.filter(x=>x.id!==contract.facts.find(f=>f.required).id)});
 reject('unknown-id',{...sr,statements:[...sr.statements,{id:'unknown-fact',assertion:{}}]});
 reject('summary-promotion',{...sr,summary:{...sr.summary,actualFormation:true}});
 for(const f of contract.facts){
 const a=f.assertion;let mutation=null,kind=null;
 if(typeof a.effective==='boolean'){mutation={...a,effective:!a.effective};kind='polarity';}
 else if(a.type==='opposing-observation'){mutation={...a,truth:true};kind='opposing-observation';}
 else if(a.type==='objective-conflict'){mutation={...a,objectiveIds:[...a.objectiveIds,'invented']};kind='conflict-membership';}
 if(mutation)reject(kind,{...sr,statements:sr.statements.map(x=>x.id===f.id?{...x,assertion:mutation}:x)});
 if(a.type==='route-necessity'||a.type==='conditional-decision')reject('scope',{...sr,statements:sr.statements.map(x=>x.id===f.id?{...x,assertion:{...a,scope:a.scope==='native'?'selected':'native'}}:x)});
 }assert.ok(encoded.metrics.promptBytes<=encoded.metrics.wrapperBaselineBytes);assert.equal(encoded.metrics.originalBytes,bytes(q));assert.equal(encoded.metrics.promptBytes,bytes(encoded.prompt));
 if(track){const s=promptStats,k=s.byCap[cap];s.cases++;s.roundtrip++;s.compressed+=Number(encoded.prompt.format==='sparse-records');s.plain+=Number(encoded.prompt.format==='plain');for(const field of ['originalBytes','wrapperBaselineBytes','promptBytes'])s[field]+=encoded.metrics[field];k.cases++;k.originalBytes+=encoded.metrics.originalBytes;k.promptBytes+=encoded.metrics.promptBytes;if(tokenInputPath)appendFileSync(tokenInputPath,JSON.stringify({cap,original:JSON.stringify(q),prompt:JSON.stringify(encoded.prompt)})+'\n');}assert.equal(validateFormationExplanationBriefResponse(q,response).valid,true);stats.validatorAccepted++;
 const altered={...response,summary:{...response.summary,actualFormation:true}};assert.equal(validateFormationExplanationBriefResponse(q,altered).valid,false);stats.validatorRejected++;
 assert.equal(new Set(q.references.map(x=>x.id)).size,q.references.length);
 for(const x of q.references)assert.notEqual(x.path.reduce((o,k)=>o[k],q),undefined);
 const coverage=q.coverage;assert.equal(coverage.totalRoutes,coverage.detailedRoutes+coverage.omittedDetailRoutes+coverage.unavailableDetailRoutes+coverage.withheldScopeRoutes);assert.ok(coverage.detailedRoutes<=cap);
 if(!d.formula||!d.certificate.scopeComplete){assert.equal(q.analysis,null);assert.ok(q.references.every(r=>r.kind==='limitation'));}
 else{
 const rows=q.analysis.routes,refs=new Map(rows.map(r=>[r.ref,r.routeId]));
 assert.ok(packet.legacy.legacy.legacy.evidence.natalActors.every(a=>q.analysis.actors.some(x=>x.id===a.id&&x.stem===a.stem)));assert.ok(q.analysis.natalContext.natalActorIds.includes('visible:day'));
 assert.deepEqual(rows.map(r=>r.routeId).sort(),d.formula.variables.slice().sort());
 assert.deepEqual(q.analysis.native.supportRefs.map(x=>refs.get(x)),d.formula.supports);
 assert.deepEqual(q.analysis.native.threats.map(t=>({threatId:refs.get(t.threatRef),rescueIds:t.rescueRefs.map(x=>refs.get(x))})),d.formula.threats);
 for(const row of rows){
 const e=d.routeEvidence.find(x=>x.routeId===row.routeId);
 const expected=[...new Set((e?.sources??[]).flatMap(s=>s.conditions.filter(c=>c.observation?.truth===false).map(c=>c.condition)))].sort();
 assert.deepEqual(row.opposedObservations.map(c=>c.condition).sort(),expected);assert.equal(row.actualEffect,null);
 const positive=[...new Set((e?.sources??[]).flatMap(s=>s.conditions.filter(c=>c.observation?.truth===true).map(c=>c.condition)))].sort();assert.deepEqual(row.positiveObservations.map(c=>c.condition).sort(),positive);
 for(const o of row.positiveObservations)assert.equal(o.observation.truth,true);
 for(const o of row.opposedObservations)assert.equal(o.observation.truth,false);
 if(expected.length){const id='O'+row.ref.slice(1);assert.ok(q.references.some(r=>r.id===id&&r.required&&r.kind==='structural'));const missing={...response,claims:response.claims.map(c=>({...c,evidenceIds:c.evidenceIds.filter(x=>x!==id)})).filter(c=>c.evidenceIds.length)};assert.ok(validateFormationExplanationBriefResponse(q,missing).missingRequired.includes(id));stats.validatorRejected++;}
 }
 }
 if(track){stats.bytesByCap[cap]+=bytes(q);stats.maxBytesByCap[cap]=Math.max(stats.maxBytesByCap[cap],bytes(q));}
 if(cap===8){
 // Compare the same outputs, not the bundle against a cheaper single view.
 const common={candidateId:id,...query},start=performance.now(),decision=projectFormationDecisionEvidence(packet,{candidateId:id,assumptions:query.assumptions}),joint=query.selection?projectFormationJointReview(packet,{}, {policy:FORMATION_JOINT_REVIEW_VERSION,...common}):null;
 const supply=projectFormationSupplyReview(packet,{policy:FORMATION_SUPPLY_REVIEW_VERSION,candidateId:id}),priority=projectFormationPriorityReview(packet,{}, {policy:FORMATION_PRIORITY_REVIEW_VERSION,...common}),brief=projectFormationExplanationBrief(packet,{}, {policy,...common,maxDetailRoutes:8}),prompt=prepareFormationExplanationPrompt(brief,{policy:FORMATION_EXPLANATION_PROMPT_VERSION}),statementContract=createFormationStatementContract(brief,{policy:FORMATION_STATEMENT_CONTRACT_VERSION});
 bundleStats.independentMs.push(performance.now()-start);
 const t=performance.now(),bundle=projectFormationExplanationBundle(packet,{}, {policy:FORMATION_EXPLANATION_BUNDLE_VERSION,...common,maxDetailRoutes:8});bundleStats.bundleMs.push(performance.now()-t);
 for(const [k,value] of Object.entries({decision,joint,supply,priority,brief,prompt,statementContract}))assert.deepEqual(bundle[k],value,k);
 assert.equal(bundle.actualFormation,null);assert.equal(bundle.selectionAuthority,false);
 assert.deepEqual(bundle.supply,projectFormationSupplyReview(packet,{policy:FORMATION_SUPPLY_REVIEW_VERSION,candidateId:id}));
 const isolated=structuredClone(bundle.brief);bundle.decision.assumptions.push({routeId:'test-mutation',effective:true});assert.deepEqual(bundle.brief,isolated);
 bundleStats.cases++;bundleStats.parity++;bundleStats.withSelection+=Number(Boolean(query.selection));bundleStats.withAssumptions+=Number(Boolean(query.assumptions?.length));bundleStats.limited+=Number(!bundle.brief.analysis);
 }
 views.push(q);
 }
 assert.deepEqual(detailIndependent(views[0]),detailIndependent(views[1]));assert.deepEqual(detailIndependent(views[0]),detailIndependent(views[2]));stats.capComparisons+=2;
 return views[2];
}
for(let i=0;i<births.length;i++){
 const [y,m,d,hh,mm]=births[i],birth={y,m,d,hh,mm},birthBasis=i===11?'provisional-chart':'verified-chart';
 const r=analyzeConditionalJudgmentV4({birth,birthBasis,gender:i%2?'여':'남',targets,transitLayers:['seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_V4_VERSION});stats.charts++;
 const session=createFormationExplanationSession({policy:FORMATION_EXPLANATION_SESSION_VERSION,analysis:{birth,birthBasis,gender:i%2?'여':'남',targets,transitLayers:['seun','wolun','ilun']},includeBodyUse:true,mangpaiPartition:i%2?'day-hour':'day-only'});sessionStats.sessions++;
 const contexts={bodyReview:analyzeBodyUseReview({birth,birthBasis,policy:BODY_USE_REVIEW_VERSION,convention:BODY_USE_CONVENTION}),work:analyzeMangpaiWork({birth,birthBasis,policy:MANGPAI_WORK_VERSION,convention:MANGPAI_CONVENTION,partition:i%2?'day-hour':'day-only'})};
 assert.equal(session.frameCount,targets.length);assert.equal(session.selectionAuthority,false);assert.equal(session.status,r.status);
 for(let frameIndex=0;frameIndex<targets.length;frameIndex++){
 const p=selectConditionalJudgmentEvidenceV4(r,{frameIndex});stats.frames++;
 const ids=p.candidateReviews.length?p.candidateReviews.map(c=>c.candidateId):['unavailable'];
 const listing=session.listCandidates({frameIndex});sessionStats.frames++;assert.deepEqual(listing.candidates.map(x=>x.candidateId),p.candidateReviews.map(x=>x.candidateId));assert.deepEqual(listing.activeLayers,p.activeLayers);assert.equal(listing.limitationOnlyAvailable,p.status==='restricted'&&!p.candidateReviews.length);
 assert.throws(()=>session.prepare({frameIndex,candidateId:'invalid'}));sessionStats.rejected++;
 for(const id of ids){
 const temporal=session.compareLayers({frameIndex,candidateId:id,fromLayers:[],toLayers:p.activeLayers});temporalStats.comparisons++;assert.equal(temporal.actualFormation,null);if(!temporal.review?.paired)temporalStats.limited++;else if(temporal.review.paired.status==='exact')temporalStats.exact++;else temporalStats.budget++;
 const selectionQuery={frameIndex,candidateId:id},choices=session.listObjectives(selectionQuery),prepared=session.prepare({...selectionQuery,maxDetailRoutes:2}),expected=projectFormationExplanationBundle(p,contexts,{policy:FORMATION_EXPLANATION_BUNDLE_VERSION,candidateId:id,maxDetailRoutes:2});
 assert.deepEqual(prepared.bundle,expected);sessionStats.candidates++;sessionStats.bundleParity++;
 const contract=prepared.bundle.statementContract,response={summary:structuredClone(contract.summary),limitationsAcknowledged:true,statements:contract.facts.filter(f=>f.required).map(f=>({id:f.id,assertion:structuredClone(f.assertion)}))};
 assert.equal(prepared.validateStatements(response).valid,true);assert.ok(prepared.renderKo(response).sentences.length);sessionStats.validated++;
 prepared.bundle.statementContract.summary.state='invented';assert.equal(prepared.validateStatements(response).valid,true);sessionStats.mutationIsolation++;
 if(!choices.options)sessionStats.limited++;else{
 const o=choices.options;sessionStats.bodyUseOptions+=o.bodyUse?.length??0;sessionStats.mangpaiOptions+=o.mangpai?.length??0;sessionStats.climateOptions+=o.climate.length;
 // Exercise each school independently and a four-school selection when available.
 const balance=o.balance[0],climate=o.climate.find(x=>!balance||x.direction===balance.direction),bu=o.bodyUse?.[0],mp=o.mangpai?.[0],s={};
 if(balance)s.balance={direction:balance.direction,avoidDamage:true};
 if(climate)s.climate={direction:climate.direction,sourceId:climate.sourceId,groupIndex:climate.groupIndex,memberIndex:climate.memberIndex};
 if(bu)s.bodyUse={contextId:bu.contextId,scenarioId:bu.scenarioId,avoidBodyDamage:true};
 if(mp)s.mangpai={workIds:[mp.workId]};
 if(frameIndex===0&&Object.keys(s).length){const query={selection:s,maxDetailRoutes:0},actual=session.prepare({...selectionQuery,...query}).bundle,expected=projectFormationExplanationBundle(p,contexts,{policy:FORMATION_EXPLANATION_BUNDLE_VERSION,candidateId:id,...query});assert.deepEqual(actual,expected);sessionStats.selectionParity++;}
 }
 const b=verify(p,id,{},true);stats.candidates++;stats.states[b.summary.state]=(stats.states[b.summary.state]??0)+1;
 if(!b.analysis){stats.limited++;continue;}
 stats.complete++;stats.routeRows+=b.analysis.routes.length;stats.opposingObservations+=b.coverage.opposingObservationCount;stats.opposingRoutes+=b.analysis.routes.filter(x=>x.opposedObservations.length).length;stats.requiredReferences+=b.references.filter(r=>r.required).length;
 const scoped=selectConditionalJudgmentEvidenceV4(r,{frameIndex,candidateId:id});
 const other=projectFormationExplanationBrief(scoped,{}, {policy,candidateId:id,maxDetailRoutes:8});assert.deepEqual(JSON.parse(JSON.stringify(other)),b);stats.scopedParity++;
 const first=b.analysis.routes[0];if(first&&frameIndex===0){verify(p,id,{assumptions:[{routeId:first.routeId,effective:i%2===0}]},false);stats.explicitAssumptionCases++;}
 if(frameIndex===0){const balance=projectFormationBalanceReview(p,{policy:FORMATION_BALANCE_REVIEW_VERSION,candidateId:id});const branch=balance.review?.branches[0];if(branch){verify(p,id,{selection:{balance:{direction:branch.assumedDirection,avoidDamage:true}}},false);stats.selectedCases++;}}
 if(stats.samples.length<6)stats.samples.push({birthIndex:i,frameIndex,candidateId:id,state:b.summary.state,routes:b.coverage.totalRoutes,opposed:b.coverage.opposingObservationCount,requiredRefs:b.references.filter(x=>x.required).length,bytes:bytes(b)});
 }
 }
}
assert.equal(stats.charts,12);assert.equal(stats.frames,24);assert.equal(stats.complete+stats.limited,stats.candidates);assert.equal(stats.scopedParity,stats.complete);assert.ok(stats.complete>0&&stats.limited>0&&stats.explicitAssumptionCases>0&&stats.selectedCases>0);
const sorted=stats.ms.sort((a,b)=>a-b);delete stats.ms;stats.projectorMilliseconds={calls:sorted.length,p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],max:sorted.at(-1)};
console.log('V61_BRIEF_SERVICE_REPLAY '+JSON.stringify(stats));

assert.equal(promptStats.cases,3*stats.candidates);assert.equal(promptStats.cases,promptStats.roundtrip);console.log('V61_PROMPT_COMPACTION '+JSON.stringify(promptStats));

assert.equal(statementStats.cases,stats.validatorAccepted);assert.equal(statementStats.accepted,statementStats.cases);assert.equal(statementStats.rendered,statementStats.required+statementStats.optional);console.log('V61_STATEMENT_CONSISTENCY '+JSON.stringify(statementStats));

assert.equal(bundleStats.cases,bundleStats.parity);assert.equal(bundleStats.cases,stats.capComparisons/2);
const summarize=xs=>{const s=xs.slice().sort((a,b)=>a-b);return {total:s.reduce((n,x)=>n+x,0),p50:s[Math.floor(s.length*.5)],p95:s[Math.floor(s.length*.95)],max:s.at(-1)};};
console.log('V61_SHARED_COMPUTATION '+JSON.stringify({...bundleStats,independentMs:summarize(bundleStats.independentMs),bundleMs:summarize(bundleStats.bundleMs)}));

assert.equal(sessionStats.sessions,stats.charts);assert.equal(sessionStats.frames,stats.frames);assert.equal(sessionStats.bundleParity,stats.candidates);assert.equal(sessionStats.mutationIsolation,stats.candidates);assert.equal(sessionStats.limited,stats.limited);assert.ok(sessionStats.bodyUseOptions>0&&sessionStats.mangpaiOptions>0&&sessionStats.climateOptions>0&&sessionStats.selectionParity>0);console.log('V61_CONSUMER_SESSION '+JSON.stringify(sessionStats));

assert.equal(temporalStats.comparisons,sessionStats.candidates);assert.equal(temporalStats.comparisons,temporalStats.exact+temporalStats.limited+temporalStats.budget);console.log('V62_SESSION_LAYER_COMPARISON '+JSON.stringify(temporalStats));
