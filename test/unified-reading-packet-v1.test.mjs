import test from 'node:test';
import assert from 'node:assert/strict';
import {buildUnifiedReadingPacket,validateUnifiedReadingResponse} from '../src/features/service/unified-reading-packet-v1.js';
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const p=(stem,branch)=>({stem,branch,text:stem+branch});
const day='visible:day',month='visible:month';
function fixture(){
 const summary={candidateId:'c',target,activeLayers:['seun'],missingLayers:['daeun'],completeHour:true,state:'modeled-conditions-unresolved'};
 const formation={status:'diagnostic',primaryEvidence:{summary},structuralEvidence:{actors:{visible:[{id:day,stem:'신'}]}},statementContract:{facts:[{id:'native',required:true}]}};
 const index={target,activeLayers:['seun'],missingLayers:['daeun'],completeHour:true,candidates:[{candidateId:'c'},{candidateId:'other'}]};
 const pair={left:'day',right:'month',stemRelation:{type:'generate',direction:'left-to-right'},branchRelation:{type:'same',direction:'none'},branchSignals:[]};
 const transitPair={left:'seun',right:'day',stemRelation:{type:'control',direction:'left-to-right'},branchSignals:[{type:'branch.clash'}]};
 const stem={status:'diagnostic',completeHour:true,primaryEvidence:{pillars:{day:p('신','축'),month:p('임','진')},pairs:[pair],views:[],palacePositions:[]},structuralEvidence:{roots:[]},conditionalEvidence:null,latentEvidence:null,
 frames:[{target,availableLayers:['seun'],primaryEvidence:{pillars:[{id:'seun',pillar:p('정','미')}],pairs:[transitPair],views:[]},structuralEvidence:{arrivalRootContext:[]},conditionalEvidence:null,latentEvidence:null}]};
 const cross={status:'diagnostic',completeHour:true,natal:{primaryEvidence:{actors:[{id:day,stem:'신'},{id:month,stem:'임'}],branches:[{id:'branch:day',branch:'축'},{id:'branch:month',branch:'진'}],relations:[{id:'n',kind:'generate',participantIds:[day,month],sourceRefs:[{module:'bodyUse'},{module:'imagery'}]}]},structuralEvidence:{symbolic:[{relationId:'n'}],imageryVocabulary:[]},conditionalEvidence:{records:[{relationIds:['n']}],bodyUseScenarios:[]},latentEvidence:null,coverage:{}},
 frames:[{target,layers:[{id:'seun',pillar:p('정','미')}],primaryEvidence:{edges:[{id:'e',from:'transit:seun:stem',to:'day:stem',kind:'control',refs:[]}],contacts:[{id:'c',kind:'branch.clash',slots:['day','seun'],refs:[]}]},structuralEvidence:{branchGroups:[]},conditionalEvidence:{records:[{edgeRefs:[{scope:'natal',id:'n'},{scope:'temporal',id:'e'}]},{contactId:'c'}]},latentEvidence:null,coverage:{}}]};
 return {formation,index,stem,cross};
}
const build=x=>buildUnifiedReadingPacket(x.formation,x.index,x.stem,x.cross,x.transition??null);
test('same occurrence and direction deduplicate across projections; native contract preserved',()=>{
 const x=fixture(),r=build(x);
 assert.equal(r.observations.length,4);
 assert.equal(r.observations.filter(o=>o.kind==='generate').length,1);
 assert.equal(r.observations.find(o=>o.kind==='generate').sourceRefs.length,2);
 assert.equal(r.observations.find(o=>o.kind==='branch.clash').sourceRefs.length,2);
 assert.deepEqual(r.formation,x.formation);assert.deepEqual(r.candidateInventory,x.index.candidates);
 assert.equal(r.supplement.conditional.records[0].observationIds[0],r.supplement.symbolic[0].observationId);
 assert.equal(r.supplement.conditional.temporalRecords[0].observationIds.length,2);
 assert.ok(r.references.every(x=>x.path.reduce((v,k)=>v[k],r)!=null));
 assert.equal(r.actualOutcome,null);assert.equal(r.latentEvidence,null);
});
test('mismatched time, scope, chart and unresolved relations fail closed',()=>{
 for(const modify of [x=>x.cross.frames[0].target={...target,d:16},x=>x.stem.frames[0].availableLayers=['daeun'],x=>x.cross.natal.primaryEvidence.actors[0].stem='갑',x=>x.cross.natal.conditionalEvidence.records[0].relationIds=['missing']]){
  const x=fixture();modify(x);assert.throws(()=>build(x));
 }
});
test('typed formation validation required and supplemental categories cannot cross-promote',()=>{
 const r=build(fixture()),native=x=>({valid:x==='correct'}),s=r.references.find(x=>x.kind==='structural'),c=r.references.find(x=>x.kind==='conditional');
 const good={formation:'correct',supplementalClaims:[{kind:'structural',text:'observation',evidenceIds:[s.id]}],limitationsAcknowledged:true};
 assert.equal(validateUnifiedReadingResponse(r,good,native).valid,true);
 assert.equal(validateUnifiedReadingResponse(r,{...good,formation:'wrong'},native).valid,false);
 assert.equal(validateUnifiedReadingResponse(r,{...good,supplementalClaims:[{...good.supplementalClaims[0],evidenceIds:[s.id,c.id]}]},native).valid,false);
 assert.equal(validateUnifiedReadingResponse(r,{...good,supplementalClaims:[{...good.supplementalClaims[0],evidenceIds:['R1']}]},native).valid,false);
});
test('restricted and natal-only scope do not emit unselected time layers',()=>{
 const x=fixture();x.formation.status='restricted';x.formation.primaryEvidence.summary.state='restricted';x.stem=null;x.cross=null;
 const r=build(x);assert.equal(r.supplement,null);assert.deepEqual(r.references,[]);
 const y=fixture();y.index.activeLayers=[];y.formation.primaryEvidence.summary.activeLayers=[];y.stem.frames=[];y.cross.frames=[];
 const n=build(y);assert.ok(n.observations.every(o=>o.scope==='natal'));
});

test('native engine session: selected candidate, fixed target, reference closure and validation',async()=>{
 const {createUnifiedReadingSession,UNIFIED_READING_SESSION_VERSION}=await import('../src/entrypoints/service.js');
 const session=createUnifiedReadingSession({policy:UNIFIED_READING_SESSION_VERSION,analysis:{birth:{y:1986,m:5,d:24,hh:11,mm:20},birthBasis:'verified-chart',gender:'남',targets:[target],transitLayers:['seun']}});
 const scope={frameIndex:0,activeLayers:['seun']},index=session.listCandidates(scope);
 const c=index.candidates.find(x=>x.graphCovered)??index.candidates[0];assert.ok(c);
 const r=session.prepare({...scope,candidateId:c.candidateId}),packet=r.packet;
 assert.equal(packet.scope.candidateId,c.candidateId);assert.deepEqual(packet.scope.activeLayers,['seun']);
 assert.deepEqual(packet.candidateInventory,index.candidates);
 assert.equal(packet.latentEvidence,null);assert.equal(packet.actualFormation,null);
 const obs=new Set(packet.observations.map(o=>o.id));
 assert.equal(obs.size,packet.observations.length);
 assert.ok(packet.observations.every(o=>o.id.startsWith('OBS')&&o.actualEffect===null));
 for(const x of packet.supplement.conditional.records)assert.ok(x.observationIds.every(id=>obs.has(id)));
 for(const x of packet.supplement.conditional.temporalRecords)assert.ok((x.observationIds??[]).every(id=>obs.has(id)));
 const contract=packet.formation.statementContract;
 const answer={formation:{summary:contract.summary,limitationsAcknowledged:true,statements:contract.facts.filter(f=>f.required).map(f=>({id:f.id,assertion:f.assertion}))},supplementalClaims:[],limitationsAcknowledged:true};
 assert.equal(r.validate(answer).valid,true);
 const opt=session.prepare({...scope,candidateId:c.candidateId,includeBodyUseTransition:true});
 assert.deepEqual(opt.packet.formation,packet.formation);assert.deepEqual(opt.packet.observations,packet.observations);
 assert.ok(opt.packet.supplement.conditional.bodyUseTransition.frame.review.views.length===4);
 assert.equal(opt.validate(answer).valid,true);
 assert.equal(r.validate({...answer,formation:{...answer.formation,statements:[]}}).valid,false);
 packet.references.length=0;
 assert.equal(r.validate(answer).valid,true);
 assert.throws(()=>session.prepare({...scope,candidateId:c.candidateId,selection:{mangpai:{workIds:['x']}}}));
});

test('opt-in body-use projection uses common observation and conditional reference without altering formation',()=>{
 const x=fixture(),a={id:day,stem:'신',element:'metal'},b={id:month,stem:'임',element:'water'};
 x.formation.primaryEvidence.summary.activeLayers=[];x.index.activeLayers=[];x.stem.frames=[];x.cross.frames=[];
 x.stem.referencePositions=['day'];x.stem.primaryEvidence.actors=[a,b];
 const rid=JSON.stringify([day,month].sort()),role={actorId:month,relationId:rid,role:'output',relativeTenGod:'상관'};
 const raw={position:'day',available:true,body:{actorId:day},lifeStages:{basis:'life-stage-yang-forward-yin-reverse-earth-fire-v1',rows:[{slotId:'day',scope:'natal',branch:'축',stage:'양',actualEffect:null}],actualStrength:null},roles:[role],arrivalRoles:[],useScenarios:[{id:'capacity',assumption:'capacity',candidates:[role]}]};
 const cmp={relation:'mixed-evidence',leftOnly:[],rightOnly:[],unknown:[],sharedRootPositions:[],forceComparison:null};
 const c={id:'c',scenarioId:'capacity',useActorId:month,role:'output',relationId:rid,clues:[{id:'test',state:'supported',predicates:[{id:'pair',value:true,refs:[{owner:'physical-relation',id:rid,field:'relation'}]}],actualState:null}],pressureIds:[],recoveryCandidates:[],conditionalOutcome:{actualState:null}};
 x.transition={version:'body-use-transition-v1-preview',completeHour:true,referencePositions:['day'],natal:{actors:[a,b],relations:[{id:rid,participantIds:[day,month],relation:{kind:'generate',from:day,to:month}}],views:[raw]},frames:[],limitations:[],
 forceReview:{limitations:[],natal:{evidence:{completeScope:true,profilePolicy:'test',profiles:Object.fromEntries([a,b].map(v=>[v.id,{occurrenceId:v.id,axes:{},rootPositions:[],rootClashExposed:[]}])) ,relations:[{relationId:rid,screen:'requires-review',blockers:[],relative:cmp}]}},frames:[]},
 outcomeReview:{limitations:[],sourcePolicy:{},natal:{pressures:[],metalEarthActorIds:[day],visibleMetalEarthAbsence:false,views:[{position:'day',available:true,bodyActorId:day,candidates:[c]}]},frames:[]}};
 const original=buildUnifiedReadingPacket(x.formation,x.index,x.stem,x.cross),r=build(x),v=r.supplement.conditional.bodyUseTransition.natal.views[0].candidates[0];
 assert.deepEqual(r.formation,original.formation);assert.deepEqual(r.observations,original.observations);
 assert.equal(v.observationId,r.observations.find(o=>o.kind==='generate').id);
 assert.equal(v.clues[0].predicates[0].refs[0].id,v.observationId);
 assert.deepEqual(r.supplement.conditional.bodyUseTransition.natal.views[0].lifeStages,raw.lifeStages);
 assert.equal(v.relativeTenGod,'상관');assert.equal(r.supplement.conditional.relativeStemViews,undefined);
 const ref=r.references.find(q=>q.path.at(-1)==='bodyUseTransition');assert.equal(ref.kind,'conditional');
 const response={formation:'correct',supplementalClaims:[{kind:'structural',text:'test',evidenceIds:[ref.id]}],limitationsAcknowledged:true};
 assert.equal(validateUnifiedReadingResponse(r,response,()=>({valid:true})).valid,false);
 response.supplementalClaims[0].kind='conditional';assert.equal(validateUnifiedReadingResponse(r,response,()=>({valid:true})).valid,true);
 x.transition.natal.relations[0].relation.from=month;x.transition.natal.relations[0].relation.to=day;assert.throws(()=>build(x));
});
