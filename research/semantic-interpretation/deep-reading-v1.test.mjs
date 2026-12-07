import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDeepReading} from '../../src/features/service/deep-reading-v1.js';
import {analyzeChartService,CHART_SERVICE_VERSION} from 'saju-kit/service';
const w=(candidateId,kind,ruleId,witnessId,structuralState,threat=null)=>({candidateId,kind,ruleId,witnessId,structuralState,threat,participants:{target:{id:'x',tenGod:'식신'}},conditions:['effective'],knowledge:{label:ruleId,meaning:'symbolic'},source:'fixture'});
const k={profile:{status:'conditional-profile',headline:'식신격',structure:{family:'food'},limitations:[]},patternKnowledge:{primary:{label:'식신격'},selection:{family:'food'},ordinaryEvidence:[],specialEvidence:[],subtype:{},alternatives:[]},usefulRoleKnowledge:{},mechanismKnowledge:{objectives:[],witnesses:[w('a','damage','food-owl','d','opposed'),w('b','damage','food-owl','d','supported'),w('a','rescue','food-wealth-rescue','r','unresolved',{ruleId:'food-owl',witnessId:'d'}),w('a','support','food-wealth','s','conflicting')]}};
test('rescue connects exact candidate-local threat without endorsing opposed evidence',()=>{
 const a=projectDeepReading(k);assert.equal(a.recoveryLinks.length,1);
 const link=a.recoveryLinks[0];assert.equal(link.status,'linked');assert.equal(link.threatState,'opposed');
 assert.equal(a.routes.find(r=>r.id===link.threatId).candidateId,'a');
 assert.equal(a.groups.pressure.length,1);assert.equal(a.groups.opposed.length,1);assert.equal(a.groups.conflicting.length,1);
 assert.ok(a.conditions.every(c=>c.satisfied===null));
 assert.ok(a.routes.every(r=>r.effective===null));
});
test('same pattern different routes and missing threat remain distinguishable',()=>{
 const a=projectDeepReading(k),b=projectDeepReading({...k,mechanismKnowledge:{objectives:[],witnesses:[k.mechanismKnowledge.witnesses[2]]}});
 assert.deepEqual(a.pattern,b.pattern);assert.notDeepEqual(a.groups,b.groups);
 assert.equal(b.recoveryLinks[0].status,'unresolved');assert.equal(b.recoveryLinks[0].threatId,null);
});
test('public module matches native witness count and suppresses restricted judgments',()=>{
 const input={birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include:['deepReading','knowledge'],detail:'full'};
 const a=analyzeChartService(input).modules;
 assert.equal(a.deepReading.routes.length,a.knowledge.result.mechanismKnowledge.witnesses.length);
 const b=analyzeChartService({...input,birth:{y:2000,m:2,d:9}}).modules.deepReading;
 assert.equal(b.status,'restricted');assert.equal(b.pattern,null);assert.deepEqual(b.routes,[]);
});
