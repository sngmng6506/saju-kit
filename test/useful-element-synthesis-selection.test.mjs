import test from 'node:test';
import assert from 'node:assert/strict';
import {projectSynthesisInterpretation} from '../src/features/useful-element/synthesis-conditional-interpretation.js';
import {observeSynthesisSelection} from '../src/features/useful-element/synthesis-selection.js';
const sample=()=>({status:'diagnostic',completeHour:true,selectionAuthority:false,usefulElement:null,favorableElements:null,unfavorableElements:null,
 balance:{directionComparison:'different-direction-hypotheses',branches:[{assumedDirection:'weak',candidates:[{element:'wood'}]},{assumedDirection:'strong',candidates:[{element:'fire'}]}]},
 climate:{status:'diagnostic',groups:[{id:'baseline:0',elements:['fire']}],alternatives:[{id:'alternative:0',elements:['wood']}]},
 candidates:[{candidateId:'c',family:'resource',status:'diagnostic',anchors:[{id:'visible:year',element:'wood'}],participants:[{occurrenceId:'visible:hour',element:'fire',climate:{exactRequirementStem:'병'},roles:[{kind:'support',ruleId:'s',witnessId:'w',mechanismHypothesis:'supported'}]}],jointPlanStatus:'conditional-plan-found'}],
 priorityReview:{selectionAuthority:false,candidates:[{candidateId:'c',obligations:['reconcile-strength-hypotheses'],contacts:[]}]},
 supplementaryMethods:{selectionAuthority:false,mediation:{pairs:[{from:'water',to:'fire',via:'wood',routeCount:1}]},remedy:{motifs:[{id:'r',remedyElement:'wood'}]}},
 climateTiming:{selectionAuthority:false}});
test('selection keeps directions, method roles and exact climate stem separate',()=>{
 const r=observeSynthesisSelection(sample());assert.equal(r.status,'abstained');assert.equal(r.scenarios.length,2);
 const w=r.scenarios[0].rows.find(x=>x.element==='wood'),f=r.scenarios[0].rows.find(x=>x.element==='fire');
 assert.deepEqual(w.pattern.anchorIds,['visible:year']);assert.deepEqual(w.pattern.participantRoles,[]);
 assert.equal(w.balance.membership,'candidate');assert.equal(w.mediation.pairRefs.length,1);assert.deepEqual(w.remedy.motifIds,['r']);
 assert.deepEqual(f.climate.exactParticipantIds,['visible:hour']);assert.equal(f.balance.membership,'outside-candidates');
 assert.equal(r.selectedElement,null);assert.equal(r.release.authorized,false);assert.equal(r.scenarios[0].methodOrder,null);
});
test('missing direction does not turn all elements into negative evidence',()=>{
 const x=sample();x.balance.branches=[];x.completeHour=false;const r=observeSynthesisSelection(x);
 assert.equal(r.scenarios[0].assumedDirection,null);assert.ok(r.scenarios[0].rows.every(x=>x.balance.membership==='unknown'));
 assert.ok(r.blockers.includes('missing-hour'));
});
test('invalid or duplicate upstream candidate coverage suppresses scenarios',()=>{
 const x=sample();x.priorityReview.candidates.push(x.priorityReview.candidates[0]);assert.equal(observeSynthesisSelection(x).status,'invalid-evidence');
 const y=sample();y.usefulElement='wood';assert.equal(observeSynthesisSelection(y).status,'invalid-evidence');
 const z=sample();z.status='unavailable';assert.deepEqual(observeSynthesisSelection(z).scenarios,[]);
});
test('full method overlap and supported route never unlock release authority',()=>{
 const x=sample();x.release={authorized:true};x.selectedElement='fire';x.authorized=true;
 const r=observeSynthesisSelection(x);assert.equal(r.release.authorized,false);assert.equal(r.selectionAuthority,false);assert.equal(r.selectedElement,null);
});

const finalSample=()=>{
 const s=sample();
 Object.assign(s.balance,{status:'conditional-branches',direction:null,patternDirection:'strong'});
 Object.assign(s.climate.groups[0],{stems:['병','정']});
 Object.assign(s.climate.alternatives[0],{when:'conditional',stems:['갑']});
 Object.assign(s.priorityReview.candidates[0],{clauseIds:['c:clause'],contacts:[{ruleId:'s',witnessId:'w',climateOccurrenceId:'visible:hour',scope:'mandatory',anchorId:null,edgeKind:'control',from:'visible:month',to:'visible:hour',baselineGroupIds:['baseline:0'],conditionalAlternativeIds:[]}]});
 s.priorityReview.reviewDependencies=[{candidateId:'c',clauseId:'clause',before:'climate-supply',after:'accept-source-pattern-interpretation',resolved:null}];
 s.supplementaryMethods.mediation.status='diagnostic';
 s.supplementaryMethods.remedy.status='diagnostic';
 s.supplementaryMethods.remedy.motifs[0].remedies=[];
 const p={status:'conditional',completeHour:true,selectionAuthority:false,selectedPattern:null,familyHypothesis:null,candidates:[{candidateId:'c',family:'resource',status:'conditional'}]};
 return {s,p};
};
const finalRun=({s,p})=>projectSynthesisInterpretation(s,observeSynthesisSelection(s),p);
test('F3 shared element contexts preserve distinct roles, conditional climate and unresolved contacts',()=>{
 const x=finalSample(),before=JSON.stringify(x),r=finalRun(x);
 assert.equal(r.status,'conditional');assert.equal(r.scenarios.length,2);
 const [weak,strong]=r.scenarios,w=weak.elements.find(e=>e.element==='wood'),f=strong.elements.find(e=>e.element==='fire');
 assert.equal(w.crossMethodContext,'shared-element-not-agreement');
 assert.ok(w.contexts.some(c=>c.role==='anchor-not-useful-element'));
 assert.ok(w.contexts.some(c=>c.role==='conditional-alternative-membership'));
 assert.ok(f.contexts.some(c=>c.role==='exact-stem-participant'));
 assert.deepEqual(r.methods.climate.baselineGroups[0].stems,['병','정']);
 assert.equal(r.methods.remedy.motifs[0].observedRemedyCount,0);
 assert.equal(weak.possibleSupplyContacts[0].interferenceConfirmed,null);
 assert.equal(weak.reviewDependencies[0].resolved,null);
 assert.equal(weak.elements.find(e=>e.element==='fire').balanceMembership,'outside-candidates');
 assert.equal(r.strengthComparison.confirmedDirection,null);
 assert.equal(r.usefulElement,null);assert.equal(r.methodOrder,null);
 assert.equal(JSON.stringify(x),before);
});
test('F3 no active pattern does not erase standalone methods or manufacture scenarios',()=>{
 const x=finalSample();x.s.candidates=[];x.s.priorityReview.candidates=[];x.p.candidates=[];
 const r=finalRun(x);assert.equal(r.status,'conditional');assert.deepEqual(r.scenarios,[]);
 assert.equal(r.methods.balance.branches.length,2);assert.equal(r.methods.climate.baselineGroups.length,1);
 assert.equal(r.methods.mediation.pairs.length,1);assert.equal(r.methods.remedy.motifs.length,1);
});
test('F3 partial, unavailable, invalid evidence and duplicate scenario boundaries',()=>{
 const x=finalSample();x.s.status='partial';x.s.completeHour=false;x.p.completeHour=false;x.p.status='partial';x.p.candidates[0].status='partial';x.s.balance.branches=[];
 const r=finalRun(x);assert.equal(r.status,'partial');
 assert.ok(r.scenarios[0].elements.every(e=>e.balanceMembership==='unknown'));
 assert.equal(r.usefulElement,null);
 const y=finalSample();y.p.status='invalid-evidence';assert.equal(finalRun(y).status,'invalid-evidence');
 const z=finalSample();const sel=observeSynthesisSelection(z.s);sel.scenarios.push(sel.scenarios[0]);
 assert.equal(projectSynthesisInterpretation(z.s,sel,z.p).status,'invalid-evidence');
 z.s.status='unavailable';assert.equal(finalRun(z).status,'unavailable');
});
