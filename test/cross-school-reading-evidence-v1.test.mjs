import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCrossSchoolReadingEvidence,CROSS_SCHOOL_READING_EVIDENCE_VERSION,CROSS_SCHOOL_SYNTHESIS_VERSION} from '../src/entrypoints/service.js';
const key=JSON.stringify;
const row=(module,kind,sourceId,actorIds=[],branchIds=[],edgeIds=[],roles=[])=>({id:key([module,kind,sourceId]),module,kind,sourceId,actorIds,branchIds,contextActorIds:[],contextBranchIds:[],virtualTargetIds:[],edgeIds,roles,actualEffect:null});
const v='visible:day',w='visible:month',h='hidden:day:계',b='branch:day',tv='transit:seun:visible';
const eid=key([v,w,'generate']),nid=key(['day:stem','month:stem','generate']),tid=key(['month:stem','transit:seun:stem','control']);
const sId=key(['day-month','s']);
function fixture(){
 const actionRows=[row('bodyUse','pair','p',[v,w],[],[eid],[{actorId:v,role:'body'},{actorId:w,role:'use'}]),row('bodyUse','scenario',sId,[v,h]),row('flow','generation-path','f',[v,w],[],[eid]),row('mangpai','work','m',[v,h])];
 const symbolism=[row('imagery','composition','c',[v,w]),row('imagery','symbol','hidden',[h]),row('imagery','symbol','branch',[],[b]),row('palace','occupant','p',[v])];
 const f={index:0,target:{y:2027},status:'diagnostic',layers:[{id:'seun',pillar:{stem:'정',branch:'미',text:'정미'}}],missingLayers:[],
 nodes:[{id:'day:stem',actorIds:[v]},{id:'month:stem',actorIds:[w]},{id:'day:branch:water',actorIds:[h]},{id:'transit:seun:stem',actorIds:[tv]}],
 edges:[{id:'te',from:'month:stem',to:'transit:seun:stem',kind:'control',required:[],refs:[{module:'bodyUse',sourceId:tid},{module:'flow',sourceId:tid}]},
 {id:'he',from:'day:branch:water',to:'transit:seun:stem',kind:'control',required:[],refs:[{module:'bodyUse',sourceId:'hidden-edge'}]}],
 contacts:[{id:'contact',kind:'branch.clash',slots:['day','seun'],required:[],refs:[{module:'dynamic',sourceId:'dc'},{module:'mangpai',sourceId:'mc'}]}],
 rows:[{...row('bodyUse','remedy','r'),required:[]},{...row('bodyUse','remedy','hidden-r'),required:[]},{...row('dynamic','natal-contact','link'),required:[]}]};
 return {version:CROSS_SCHOOL_SYNTHESIS_VERSION,status:'diagnostic',completeHour:true,natal:{action:{identity:{actors:[{id:v,layer:'visible',stem:'신'},{id:w,layer:'visible',stem:'임'},{id:h,layer:'hidden',stem:'계'}],branches:[{id:b,position:'day',branch:'축',hiddenActorIds:[h]}]},rows:actionRows,
 edges:[{id:eid,from:v,to:w,kind:'generate',refs:[{module:'bodyUse',sourceId:'be'},{module:'flow',sourceId:'fe'}]},{id:'hidden-e',from:h,to:w,kind:'generate',refs:[{module:'bodyUse',sourceId:'he'}]}],
 modules:{bodyUse:{contexts:[{id:'day-month',scenarios:[{id:'s',assumption:'day-weak',bodyActorIds:[v],useActorIds:[h]}]}]}}},
 symbolic:{rows:symbolism,modules:{imagery:{compositions:[{id:'c',kind:'element-generate',occurrenceIds:[v,w]}],occurrences:[{id:v,symbol:'stem:신'},{id:h,symbol:'stem:계'},{id:b,symbol:'branch:축'}],knowledge:[]},palace:{palaces:[{id:'day-stem',position:'day',layer:'stem',available:true,occupants:[{id:v}]},{id:'day-branch',position:'day',layer:'branch',available:true,occupants:[{id:h}]}]}}}},
 timeline:{frames:[f],modules:{bodyUse:{frames:[{newPaths:[{id:'r',kind:'protection',edgeIds:[nid,tid]},{id:'hidden-r',kind:'protection',edgeIds:['hidden-edge']}]}]},dynamic:{frames:[{groups:[],links:[{id:'link',kind:'clash-on-clash',natalContactId:'n',transitContactId:'dc',sharedPositions:['day']}]}]}}}};
}
const opts={policy:CROSS_SCHOOL_READING_EVIDENCE_VERSION};
test('exact relation shared across three theories; hidden inventory and role effects not promoted',()=>{
 const r=projectCrossSchoolReadingEvidence(fixture(),opts),n=r.natal;
 assert.equal(n.primaryEvidence.relations.length,1);
 const e=n.primaryEvidence.relations[0];assert.deepEqual(e.sourceRefs.map(x=>x.module),['bodyUse','flow','imagery']);assert.equal(e.independentEvidence,false);
 assert.equal(n.primaryEvidence.branches[0].hiddenActorIds,undefined);
 assert.equal(n.structuralEvidence.imageryVocabulary.length,2);assert.equal(n.structuralEvidence.palaces[1].visibleOccupants.length,0);
 assert.equal(n.conditionalEvidence.bodyUseScenarios[0].hiddenOrUnresolvedUseCount,1);assert.deepEqual(n.conditionalEvidence.bodyUseScenarios[0].useActorIds,[]);
 assert.ok(n.conditionalEvidence.records.every(x=>x.relationIds.every(id=>id===e.id)));
 assert.equal(n.latentEvidence,null);assert.equal(n.coverage.excludedModuleRows,1);
 assert.equal(r.actualOutcome,null);
});
test('temporal references keep frame-local scope and never promote hidden paths',()=>{
 const r=projectCrossSchoolReadingEvidence(fixture(),opts),f=r.frames[0];
 assert.equal(f.primaryEvidence.edges.length,1);assert.equal(f.primaryEvidence.edges[0].refs.length,2);
 assert.equal(f.primaryEvidence.contacts.length,1);assert.equal(f.primaryEvidence.contacts[0].refs.length,1);
 const path=f.conditionalEvidence.records.find(x=>x.source.sourceId==='r');
 assert.deepEqual(path.edgeRefs,[{scope:'natal',id:r.natal.primaryEvidence.relations[0].id},{scope:'temporal',id:'te'}]);
 assert.equal(f.conditionalEvidence.records.find(x=>x.source.sourceId==='link').contactId,'contact');
 assert.equal(f.coverage.omittedNonSurfaceRows,1);assert.equal(f.latentEvidence,null);
});
test('optional latent context leaves all retained judgments and relations unchanged',()=>{
 const a=projectCrossSchoolReadingEvidence(fixture(),opts),b=projectCrossSchoolReadingEvidence(fixture(),{...opts,includeLatent:true});
 for(const k of ['primaryEvidence','structuralEvidence','conditionalEvidence']){assert.deepEqual(a.natal[k],b.natal[k]);assert.deepEqual(a.frames[0][k],b.frames[0][k]);}
 assert.ok(b.natal.latentEvidence.actors.some(x=>x.id===h));assert.equal(b.frames[0].latentEvidence.records.length,1);
 const only=projectCrossSchoolReadingEvidence(fixture(),{...opts,modules:['imagery']});
 assert.deepEqual(only.natal.primaryEvidence.relations[0].sourceRefs.map(r=>r.module),['imagery']);
 assert.throws(()=>projectCrossSchoolReadingEvidence(fixture(),{...opts,modules:['mangpai']}));
 assert.equal(projectCrossSchoolReadingEvidence({...fixture(),status:'restricted'},opts).natal,null);
});
test('opposite direction and physical branch remain distinct exact observations',()=>{
 const x=fixture();x.natal.symbolic.modules.imagery.compositions.push({id:'reverse',kind:'element-generate',occurrenceIds:[w,v]},{id:'branch',kind:'element-generate',occurrenceIds:[b,w]});
 const r=projectCrossSchoolReadingEvidence(x,opts);assert.equal(r.natal.primaryEvidence.relations.length,3);
 assert.equal(new Set(r.natal.primaryEvidence.relations.map(e=>e.id)).size,3);
});

test('native synthesis integration: scoped references and no hidden promotion',async()=>{
 const {analyzeCrossSchoolSynthesis,selectCrossSchoolEvidence,MANGPAI_CONVENTION,BODY_USE_CONVENTION,FLOW_ORIENTATION_CONVENTION,MANGPAI_IMAGERY_CONVENTION,VIRTUAL_BRANCHES_CONVENTION,PALACE_STARS_CONVENTION}=await import('../src/entrypoints/service.js');
 const native=analyzeCrossSchoolSynthesis({policy:CROSS_SCHOOL_SYNTHESIS_VERSION,birthBasis:'verified-chart',
 birth:{y:1990,m:3,d:10,hh:12,mm:0},mangpaiConvention:MANGPAI_CONVENTION,bodyUseConvention:BODY_USE_CONVENTION,flowConvention:FLOW_ORIENTATION_CONVENTION,partition:'day-hour',imageryConvention:MANGPAI_IMAGERY_CONVENTION,virtualConvention:VIRTUAL_BRANCHES_CONVENTION,palaceConvention:PALACE_STARS_CONVENTION,
 transitLayers:['seun'],targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]});
 const projected=projectCrossSchoolReadingEvidence(native,opts),n=projected.natal;
 const ids=new Set([...n.primaryEvidence.actors,...n.primaryEvidence.branches].map(a=>a.id));
 const relations=new Set(n.primaryEvidence.relations.map(r=>r.id));
 assert.equal(relations.size,n.primaryEvidence.relations.length);
 assert.ok(n.primaryEvidence.relations.every(r=>r.participantIds.every(id=>ids.has(id))&&r.actualEffect===null&&r.independentEvidence===false));
 for(const r of n.conditionalEvidence.records)assert.ok(r.relationIds.every(id=>relations.has(id)));
 for(const r of [...n.conditionalEvidence.records,...n.conditionalEvidence.bodyUseScenarios,...n.structuralEvidence.symbolic]){
  const q=selectCrossSchoolEvidence(native,{recordId:r.source.recordId});assert.equal(q.records.length,1);
 }
 const f=projected.frames[0],edges=new Set(f.primaryEvidence.edges.map(e=>e.id));
 for(const r of f.conditionalEvidence.records){
  const q=selectCrossSchoolEvidence(native,{frameIndex:0,recordId:r.source.recordId});assert.equal(q.records.length,1);
  assert.ok((r.edgeRefs??[]).every(x=>x.scope==='natal'?relations.has(x.id):edges.has(x.id)));
 }
 assert.equal(n.latentEvidence,null);assert.equal(f.latentEvidence,null);
 assert.ok(!JSON.stringify(projected.modules).includes('mangpai'));
});
