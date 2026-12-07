import test from 'node:test';
import assert from 'node:assert/strict';
import {projectChartProfile} from '../../src/features/interpretation/chart-profile-v1.js';
import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
const w=(kind,state,id)=>({candidateId:'a',ruleId:'food-wealth',witnessId:id,kind,structuralState:state,knowledge:{label:'식신생재',meaning:'생재 경로'},conditions:['effective'],threat:null});
const k={status:'interpreted',judgment:{formation:{family:null},strength:'weak'},patternKnowledge:{primary:{label:'식신격',structuralMeaning:'식신 기능'},subtype:{label:null,status:'not-applicable',candidates:[]},selection:{family:'food',ordinaryApplicability:'assumed',reading:'mixed',grounds:['monthly']},ordinaryEvidence:[{candidateId:'a',anchors:[{id:'x',tenGod:'식신'}]}]},usefulRoleKnowledge:{scope:'ordinary-pattern-hypothesis',useful:null,assistant:null,elements:[]},mechanismKnowledge:{witnesses:[w('support','unresolved','s'),w('damage','opposed','d'),w('support','conflicting','c')],objectives:[]},domainKnowledge:{domains:{}},temporalKnowledge:null};
test('profile preserves uncertainty and separates opposed and conflicting evidence',()=>{
 const p=projectChartProfile(k);
 assert.equal(p.structure.label,'식신격');
 assert.equal(p.mechanisms.support.length,1);
 assert.equal(p.mechanisms.pressure.length,0);
 assert.equal(p.mechanisms.opposed.length,1);
 assert.equal(p.mechanisms.conflicting.length,1);
 assert.equal(p.mechanisms.support[0].references[0].witnessId,'s');
 assert.equal(p.empiricallyValidated,false);
 assert.ok(p.sections.some(s=>s.id==='basis'));
});
test('restricted profile suppresses categorical statements',()=>{
 const p=projectChartProfile({...k,status:'partial'});
 assert.equal(p.status,'restricted');assert.equal(p.structure,null);assert.equal(p.mechanisms,null);
});
test('real chart profile is deterministic and traces selected judgment',()=>{
 const req={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_KNOWLEDGE_VERSION};
 const a=analyzeChartKnowledge(req),b=analyzeChartKnowledge(req);
 assert.deepEqual(a.profile,b.profile);
 assert.equal(a.profile.empiricallyValidated,false);
 if(a.profile.structure)assert.equal(a.profile.structure.family,a.patternKnowledge.selection.family);
 const partial=analyzeChartKnowledge({...req,birth:{y:2000,m:2,d:9}});
 assert.equal(partial.profile.status,'restricted');
});
