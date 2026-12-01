import test from 'node:test';
import assert from 'node:assert/strict';
import {loadClassicalDevelopment} from './classical-development-replay.mjs';
import {observeClassicalStructure,compareClassicalStructures,reviewClassicalContrasts} from './classical-contrasts.mjs';
const data=loadClassicalDevelopment(),entry=id=>data.cases.find(c=>c.id===id);
const report=reviewClassicalContrasts(data),pair=group=>report.pairs.find(p=>p.group===group);
test('all development charts analyzed; only aligned groups compared',()=>{
 assert.equal(report.totalCharts,15);
 assert.deepEqual(report.pairs.map(p=>p.group),['T01-T02','T03-T04','G01-G02']);
 assert.deepEqual(report.excluded,[{group:'F01',caseIds:['F01'],reason:'not-aligned-single-candidate-pair'}]);
 assert.equal(report.accuracy,null);
 for(const p of report.pairs){assert.equal(p.difference.actualTransformation,null);assert.equal(p.difference.causalAttribution,null);}
});
test('opposite Wu-Gui readings differ at one branch, not visible stem relation',()=>{
 const p=pair('G01-G02'),d=p.difference;
 assert.deepEqual(p.changedPillars,[{position:'year',before:'癸丑',after:'癸巳',stemChanged:false,branchChanged:true}]);
 assert.equal(p.candidateId,'year:month');
 assert.deepEqual(p.sourceReadings.map(r=>r.formation),['not-transformed','transformed']);
 assert.equal(d.participants.find(x=>x.occurrenceId==='visible:year').element,'water');
 assert.ok(d.rootDelta.removed.some(r=>r.position==='year'&&r.element==='water'));
 assert.ok(d.rootDelta.added.some(r=>r.position==='year'&&r.element==='fire'));
 assert.equal(d.causalAttribution,null);
});
test('matched genuine readings can differ structurally and in restricted literal predicates',()=>{
 const p=pair('T03-T04');
 assert.deepEqual(p.sourceReadings.map(r=>r.quality),['genuine','genuine']);
 assert.equal(p.changedPillars.length,1);
 assert.equal(p.changedPillars[0].position,'hour');
 assert.notEqual(p.difference.literalReading.before,p.difference.literalReading.after);
});
test('self comparison has no differences',()=>{
 const a=observeClassicalStructure(entry('G01').pillars).find(c=>c.candidateId==='year:month'),d=compareClassicalStructures(a,a);
 assert.deepEqual(d.rootDelta,{removed:[],added:[],changed:[]});
 assert.deepEqual(d.edgeDelta,{removed:[],added:[],changed:[]});
 assert.ok(d.participants.every(p=>p.changedFields.length===0));
});
test('changing the reference label cannot alter structural differences',()=>{
 const f=structuredClone(data);
 f.cases.find(c=>c.id==='G01').sourceReading.formation='transformed';
 f.cases.find(c=>c.id==='G02').annotations=['different annotation'];
 const r=reviewClassicalContrasts(f);
 assert.deepEqual(r.pairs.find(p=>p.group==='G01-G02').difference,pair('G01-G02').difference);
});
test('incompatible candidates and promoted effects are rejected',()=>{
 const a=observeClassicalStructure(entry('G01').pillars).find(c=>c.candidateId==='year:month');
 assert.throws(()=>compareClassicalStructures(a,{...a,target:'wood'}),/incompatible/);
 assert.throws(()=>compareClassicalStructures(a,{...a,actualTransformation:true}),/incompatible/);
});
test('record compact contrast evidence for audit',()=>{
 const result=report.pairs.map(p=>({group:p.group,changedPillars:p.changedPillars,sourceReadings:p.sourceReadings.map(r=>({formation:r.formation,quality:r.quality})),participants:p.difference.participants.map(x=>({id:x.occurrenceId,element:x.element,changedFields:x.changedFields,rootBasis:[x.before.rootBasis,x.after.rootBasis],rootAxes:[x.before.rootAxes,x.after.rootAxes],uncontestedRootIds:[x.before.uncontestedRootIds,x.after.uncontestedRootIds],contestedRootIds:[x.before.contestedRootIds,x.after.contestedRootIds],reachableRootIds:[x.before.reachableRootIds,x.after.reachableRootIds],pathCount:[x.before.pathCount,x.after.pathCount]})),rootDelta:p.difference.rootDelta,targetRoots:p.difference.targetRootIds,literalReading:p.difference.literalReading,edgeDeltaCounts:Object.fromEntries(Object.entries(p.difference.edgeDelta).map(([k,v])=>[k,v.length])),openPremiseCounts:[p.difference.openPremiseIds.before.length,p.difference.openPremiseIds.after.length]}));
 console.log('CLASSICAL_CONTRASTS '+JSON.stringify(result));
 assert.equal(result.length,3);
});
