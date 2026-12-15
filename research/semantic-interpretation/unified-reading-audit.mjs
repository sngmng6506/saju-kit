// Native engine audit of reading projections. Synthetic calendar inputs,
// not observed life events. Bytes are UTF-8 JSON bytes, not model tokens.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from '../../src/features/reference/reference-matrix-v1.js';
import {projectReferenceTransit} from '../../src/features/reference/reference-transit-v1.js';
import {
 analyzeStemReadingEvidence,STEM_READING_EVIDENCE_VERSION,
 createFormationExplanationSession,FORMATION_EXPLANATION_SESSION_VERSION,
 createUnifiedReadingSession,UNIFIED_READING_SESSION_VERSION,
 analyzeCrossSchoolSynthesis,CROSS_SCHOOL_SYNTHESIS_VERSION,
 MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,
 MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION
} from 'saju-kit/service';
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const layers=['daeun','seun'];
const bytes=x=>Buffer.byteLength(JSON.stringify(x),'utf8');
const key=JSON.stringify;
const sameSet=(a,b)=>assert.deepEqual([...new Set(a)].sort(),[...new Set(b)].sort());
const ids=xs=>xs.map(x=>x.id);
const rows=views=>views.reduce((n,v)=>n+v.relations.length,0);
const reduction=(a,b)=>a?1-b/a:null;
const deepCount=Number(process.argv.find(x=>x.startsWith('--deep='))?.split('=')[1]??12);
if(!Number.isInteger(deepCount)||deepCount<0||deepCount>120)throw Error('--deep must be 0..120');
const sample=i=>({y:1960+i%45,m:i%12+1,d:i%25+1,hh:i%10===0?null:(i*7)%23,mm:i%10===0?null:0});
// Stratify by the *calculated* hour completeness, not supplied clock
// fields. A historical offset may leave an entered hour unresolved.
const samplePools={complete:[],partial:[]};
for(let i=0;i<120;i++)samplePools[getSaju(sample(i)).pillars.hour!==null?'complete':'partial'].push(i);
function selectDeepSamples(count){
 const {complete,partial}=samplePools;
 const low=Math.max(0,count-complete.length),high=Math.min(count,partial.length);
 let partialCount=Math.max(low,Math.min(high,Math.round(count*partial.length/120)));
 if(count>1&&complete.length&&partial.length)partialCount=Math.max(1,Math.min(count-1,partialCount));
 if(count===1&&complete.length)partialCount=0;
 const pick=(pool,n)=>Array.from({length:n},(_,i)=>pool[Math.floor((i+.5)*pool.length/n)]);
 return [...pick(complete,count-partialCount),...pick(partial,partialCount)].sort((a,b)=>a-b);
}
const deepSamples=selectDeepSamples(deepCount);
for(const count of [0,1,2,12,120]){
 const chosen=selectDeepSamples(count);
 assert.equal(chosen.length,count);assert.equal(new Set(chosen).size,count);
 if(count>1&&samplePools.complete.length&&samplePools.partial.length){
  assert.ok(chosen.some(i=>samplePools.complete.includes(i)));
  assert.ok(chosen.some(i=>samplePools.partial.includes(i)));
 }
}
const report={scope:'same-scope direct lists; full legacy research bundle vs reading packet is transport comparison, not equal information or token count',
 stem:{charts:0,completeHour:0,partialHour:0,visible:0,hidden:0,oldActorBytes:0,newActorBytes:0,oldRelativeRows:0,newRelativeRows:0,oldTransitRows:0,newTransitRows:0,oldHiddenArrivals:0,newHiddenArrivals:0,oldScopedBytes:0,newScopedBytes:0,latentParity:0},
 unified:{requested:deepCount,sampleIndices:deepSamples,plannedCompleteHour:deepSamples.filter(i=>samplePools.complete.includes(i)).length,plannedPartialHour:deepSamples.filter(i=>samplePools.partial.includes(i)).length,completed:0,noCandidate:0,limited:0,modeledScope:0,requiredFacts:0,retainedRequiredFacts:0,oldBytes:0,newBytes:0,oldMs:0,newMs:0,observations:0,sourceRows:0,mergedSourceRows:0,validated:0,negativeRejected:0,rows:[]},errors:[]};
const failures=(stage,i,e)=>report.errors.push({stage,index:i,error:String(e),stack:e.stack?.split('\n').slice(0,4).join('\n')});
function scopedOld(chart,input){
 const natal=analyzeReferenceMatrix({saju:chart,policy:REFERENCE_MATRIX_VERSION});
 const raw=projectReferenceTransit(chart,{...input,target});
 const arrivals=raw.arrivals.filter(a=>layers.includes(a.transitLayer)),allowed=new Set(ids(arrivals));
 const views=raw.references.map(v=>({...v,relations:v.relations.filter(r=>allowed.has(r.arrivalId))}));
 return {actors:natal.actors,views:natal.references.map(v=>({...v,relations:v.relations.filter(r=>!r.self)})),arrivals,arrivalViews:views};
}
for(let i=0;i<120;i++)try{
 const birth=sample(i),shared={birth,birthBasis:'verified-chart',gender:'남',targets:[target],transitLayers:layers};
 const old=scopedOld(getSaju(birth),shared);
 const a=analyzeStemReadingEvidence({...shared,policy:STEM_READING_EVIDENCE_VERSION});
 const b=analyzeStemReadingEvidence({...shared,policy:STEM_READING_EVIDENCE_VERSION,includeLatent:true});
 const f=a.frames[0],g=b.frames[0],n=a.primaryEvidence;
 assert.ok(n&&f.primaryEvidence);
 assert.deepEqual(n,b.primaryEvidence);assert.deepEqual(a.structuralEvidence,b.structuralEvidence);
 assert.deepEqual(f.primaryEvidence,g.primaryEvidence);assert.deepEqual(f.structuralEvidence,g.structuralEvidence);
 assert.equal(a.latentEvidence,null);assert.equal(f.latentEvidence,null);
 const visible=old.actors.filter(x=>x.layer==='visible'),hidden=old.actors.filter(x=>x.layer==='hidden');
 assert.deepEqual(n.actors,visible);
 assert.deepEqual(b.latentEvidence.actors,hidden);
 assert.deepEqual(n.views.map(v=>v.relations),old.views.map(v=>v.relations.filter(r=>visible.some(a=>a.id===r.targetId))));
 const va=old.arrivals.filter(x=>x.layer==='visible'),ha=old.arrivals.filter(x=>x.layer==='hidden');
 assert.deepEqual(f.primaryEvidence.arrivals,va);
 assert.deepEqual(g.latentEvidence.arrivals,ha);
 assert.deepEqual(f.primaryEvidence.views.map(v=>v.relations),old.arrivalViews.map(v=>v.relations.filter(r=>va.some(a=>a.id===r.arrivalId))));
 assert.equal(a.structuralEvidence.roots.length,visible.length);
 const s=report.stem;s.charts++;s.completeHour+=Number(a.completeHour);s.partialHour+=Number(!a.completeHour);s.visible+=visible.length;s.hidden+=hidden.length;
 s.oldActorBytes+=bytes(old.actors);s.newActorBytes+=bytes(n.actors);
 s.oldRelativeRows+=rows(old.views);s.newRelativeRows+=rows(n.views);
 s.oldTransitRows+=rows(old.arrivalViews);s.newTransitRows+=rows(f.primaryEvidence.views);
 s.oldHiddenArrivals+=ha.length;s.newHiddenArrivals+=f.primaryEvidence.arrivals.filter(x=>x.layer==='hidden').length;
 // Equal field families: only direct actor/relative relation inventories, not all root/branch or LLM context.
 s.oldScopedBytes+=bytes({actors:old.actors,views:old.views.map(v=>({position:v.position,available:v.available,anchorId:v.anchorId,relations:v.relations})),arrivals:old.arrivals,arrivalViews:old.arrivalViews.map(v=>({position:v.position,available:v.available,anchorId:v.anchorId,relations:v.relations}))});
 s.newScopedBytes+=bytes({actors:n.actors,views:n.views,arrivals:f.primaryEvidence.arrivals,arrivalViews:f.primaryEvidence.views});
 s.latentParity++;
}catch(e){failures('stem',i,e);}
for(const i of deepSamples)try{
 const birth=sample(i),analysis={birth,birthBasis:'verified-chart',gender:'남',targets:[target],transitLayers:layers};
 const start=performance.now(),old=createFormationExplanationSession({policy:FORMATION_EXPLANATION_SESSION_VERSION,analysis});
 const idx=old.listCandidates({frameIndex:0}),candidate=idx.candidates.find(c=>c.graphCovered)??idx.candidates[0];
 if(!candidate){report.unified.noCandidate++;continue;}
 const q={frameIndex:0,candidateId:candidate.candidateId,activeLayers:idx.activeLayers,maxDetailRoutes:0};
 const oldPrepared=old.prepare(q),oldContract=oldPrepared.bundle.statementContract;
 const oldRelations=scopedOld(getSaju(birth),{...analysis,targets:[target]});
 const cross=analyzeCrossSchoolSynthesis({...analysis,policy:CROSS_SCHOOL_SYNTHESIS_VERSION,mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-only',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION});
 const oldBytes=bytes({formation:oldPrepared.bundle.brief,statementContract:oldContract,relativeInventory:oldRelations,crossSchool:cross}),oldMs=performance.now()-start;
 const t=performance.now(),session=createUnifiedReadingSession({policy:UNIFIED_READING_SESSION_VERSION,analysis}),prepared=session.prepare(q),packet=prepared.packet,newMs=performance.now()-t;
 const contract=packet.formation.statementContract;
 assert.deepEqual(contract,oldContract);assert.deepEqual(packet.scope.activeLayers,idx.activeLayers);
 assert.equal(packet.latentEvidence,null);assert.equal(packet.actualOutcome,null);
 sameSet(packet.candidateInventory.map(c=>c.candidateId),idx.candidates.map(c=>c.candidateId));
 const required=contract.facts.filter(x=>x.required);
 const response={formation:{summary:contract.summary,statements:required.map(f=>({id:f.id,assertion:f.assertion})),limitationsAcknowledged:true},supplementalClaims:[],limitationsAcknowledged:true};
 assert.equal(prepared.validate(response).valid,true);
 assert.ok(required.length>0);
 assert.equal(prepared.validate({...response,formation:{...response.formation,statements:response.formation.statements.slice(1)}}).valid,false);
 const unique=new Set(packet.observations.map(x=>key([x.scope,x.kind,x.participantIds])));
 assert.equal(unique.size,packet.observations.length);
 assert.equal(new Set(ids(packet.observations)).size,packet.observations.length);
 assert.ok(packet.observations.every(x=>x.actualEffect===null&&x.independentEvidence===false));
 for(const r of packet.references)assert.ok(r.path.reduce((v,k)=>v[k],packet)!=null);
 const sourceRows=packet.observations.reduce((n,o)=>n+o.sourceRefs.length,0);
 const u=report.unified,newBytes=bytes(packet);
 u.completed++;u.limited+=Number(packet.formation.conditionalEvidence===null);u.modeledScope+=Number(packet.formation.conditionalEvidence!==null);u.requiredFacts+=oldContract.facts.filter(x=>x.required).length;u.retainedRequiredFacts+=required.length;
 u.oldBytes+=oldBytes;u.newBytes+=newBytes;u.oldMs+=oldMs;u.newMs+=newMs;u.observations+=packet.observations.length;u.sourceRows+=sourceRows;u.mergedSourceRows+=sourceRows-packet.observations.length;u.validated++;u.negativeRejected++;
 u.rows.push({sample:i,state:packet.formation.primaryEvidence.summary.state,candidateId:candidate.candidateId,activeLayers:idx.activeLayers,oldBytes,newBytes,requiredFacts:required.length,observations:packet.observations.length,sourceRows});
}catch(e){failures('unified',i,e);}
report.metrics={actorBytesReduction:reduction(report.stem.oldActorBytes,report.stem.newActorBytes),relativeRowsReduction:reduction(report.stem.oldRelativeRows,report.stem.newRelativeRows),transitRowsReduction:reduction(report.stem.oldTransitRows,report.stem.newTransitRows),scopedInventoryBytesReduction:reduction(report.stem.oldScopedBytes,report.stem.newScopedBytes),unifiedTransportBytesReduction:reduction(report.unified.oldBytes,report.unified.newBytes),requiredFactRetention:report.unified.requiredFacts?report.unified.retainedRequiredFacts/report.unified.requiredFacts:null,sharedSourceRowReduction:reduction(report.unified.sourceRows,report.unified.observations)};
console.log(JSON.stringify(report,null,2));
if(report.errors.length||report.stem.charts!==120||report.unified.completed+report.unified.noCandidate!==deepCount||deepCount>0&&!report.unified.completed||report.unified.plannedCompleteHour>0&&!report.unified.modeledScope)process.exitCode=1;
