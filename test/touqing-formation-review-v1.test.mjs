import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {projectTouqingFormationReview as project} from '../src/features/service/touqing-formation-review-v1.js';
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},input={policy:COMPREHENSIVE_CHART_VERSION,birth,birthBasis:'verified-chart',gender:'남',includeInterpretationContext:true};
const targets=[{y:2085,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2087,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
const r=analyzeComprehensiveChart({...input,targets,includeHypothesisSynthesis:true,includeTouqingReview:true}),f=r.modules.touqingFormationReview.frames[0];
const read=(x,p)=>p.split('/').slice(1).reduce((x,k)=>x[k],x);
test('candidate-local support and damage remain mixed; matching three hidden slots never triple counts route',()=>{
 const c=f.candidateReviews.find(c=>c.candidateId==='principal:정');
 assert.equal(c.status,'mixed-conditional-review');assert.ok(c.supportRouteIndices.length);assert.ok(c.damageRouteIndices.length);assert.ok(c.layerSetReviews.some(x=>x.requiredTransitLayers.join()==='daeun'&&x.status==='support-or-rescue-review'));assert.ok(c.layerSetReviews.some(x=>x.requiredTransitLayers.join()==='seun'&&x.status==='damage-review'));
 assert.equal(new Set(f.routeReviews.map(x=>x.rowIndex)).size,f.routeReviews.length);
 assert.ok(f.routeReviews.some(x=>x.links.some(l=>l.projectionIndices.length===3)));
 for(const x of f.routeReviews){
  const row=read(r,x.sourcePointer);assert.equal(row.evidence.candidateId,x.candidateId);assert.deepEqual(row.evidence.requiredTransitLayers,x.requiredTransitLayers);
  for(const l of x.links)for(const i of l.projectionIndices)assert.equal(r.modules.touqingReview.frames[0].projectionReviews[i].arrivalId,l.arrivalId);
 }
 const alt=f.candidateReviews.find(c=>c.candidateId==='projected:병');
 assert.equal(alt.scope,'candidate-native-temporal-coverage-unavailable');assert.equal(alt.status,'unresolved-coverage');assert.equal(alt.actualFormation,null);
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/touqingFormationReview'));
});
const p=(role,actorId,stem='계',tenGod='식신',element='water')=>({role,actorId,stem,tenGod,element});
function fixture(){
 const candidateId='principal:정',base={candidateId,ruleId:'test',kind:'support',conditions:['unresolved'],status:'new-structural-witness',requiredTransitLayers:['daeun','seun']};
 const a=p('helper','transit:daeun:stem'),t=p('target','visible:year','정','편관','fire');
 const n={id:'original',candidateId,ruleId:'test',witnessId:'natal-test',kind:'support',participants:{helper:{id:'hidden:hour:계',tenGod:'식신',element:'water'},target:{id:'visible:year',tenGod:'편관',element:'fire'}},threat:null};
 const damage={...base,kind:'damage',ruleId:'damage-rule',witnessId:'d',participants:[a,t]};
 const rescue={...base,kind:'rescue',ruleId:'rescue-rule',witnessId:'r',threat:{ruleId:'damage-rule',witnessId:'d'},participants:[a,t]};
 const existing={kind:'existing',layers:['daeun'],natalRouteId:'original',evidence:{candidateId,ruleId:'test',witnessId:'natal-test',status:'mixed-review',conditions:[],signals:[
  {actorId:'hidden:hour:계',participantRole:'helper',arrival:{location:'stem',stem:'계',element:'water'},direction:'maintenance-candidate',purpose:'required'},
  {actorId:'visible:year',participantRole:'target',arrival:{location:'hidden-stem',stem:'계',element:'water'},direction:'injury-candidate',purpose:'required'}
 ]}};
 const rows=[{kind:'joint',layers:['daeun','seun'],evidence:{...base,witnessId:'s',participants:[a,t],threat:null}},
 {kind:'joint',layers:['daeun','seun'],evidence:damage},{kind:'joint',layers:['daeun','seun'],evidence:rescue},existing];
 return {modules:{unified:{natal:{packet:{judgment:{pattern:{candidateIds:[candidateId]},ordinaryClassification:{alternativeCandidateIds:['projected:병']}},units:[{candidateId,family:'killing',anchors:[{id:'hidden:hour:계'}]}],routes:[n]}},temporal:{frames:[{temporalContext:{status:'diagnostic',rows,alternatives:[{kind:'rescue-threat',rowIndex:2,candidateId,threat:{kind:'temporal',rowIndex:1}}]}}]}},touqingReview:{status:'diagnostic',frames:[{target:{},status:'diagnostic',projectionReviews:[{arrivalId:'transit:daeun:visible',transitLayer:'daeun',arrivalStem:'계',hiddenActorId:'hidden:hour:계'},{arrivalId:'transit:daeun:visible',transitLayer:'daeun',arrivalStem:'계',hiddenActorId:'hidden:day:계'}],monthReview:{projectionIndices:[],groupIndices:[]},groupReviews:[]}]}}};
}
test('joint layers and exact single-role natal counterpart; rescue bound to same candidate exact threat; hidden arrivals not existing stem signals',()=>{
 const x=project(fixture()).frames[0],s=x.routeReviews[0],res=x.routeReviews[2],e=x.routeReviews[3];
 assert.deepEqual(s.requiredTransitLayers,['daeun','seun']);assert.ok(x.candidateReviews[0].layerSetReviews.some(l=>l.requiredTransitLayers.join()==='daeun,seun'&&l.status==='mixed-conditional-review'));
 assert.deepEqual(s.links[0].projectionIndices,[0,1]);assert.deepEqual(s.links[0].natalCounterparts.map(x=>[x.natalRouteId,x.projectionIndices]),[['original',[0]]]);
 assert.equal(res.rescueReview.state,'exact-threat-bound-review');assert.equal(res.rescueReview.actualRescue,null);assert.equal(res.rescueReview.threatLinkedToProjection,true);
 assert.deepEqual(e.links[0].signalIndices,[0]);assert.equal(e.positiveContact,true);assert.equal(e.adverseContact,false);
 assert.deepEqual(e.links[0].coParticipatingHiddenIds,['hidden:hour:계']);
 const bad=fixture();bad.modules.unified.temporal.frames[0].temporalContext.rows[1].evidence.witnessId='other';
 assert.equal(project(bad).frames[0].routeReviews[2].rescueReview.state,'unbound-threat-review');
});
test('same-element wrong stem, wrong-layer arrival, mismatched counterpart and unmodeled candidate do not link',()=>{
 const bad=fixture(),rows=bad.modules.unified.temporal.frames[0].temporalContext.rows;
 rows[0].evidence.participants[0].stem='임';rows[1].evidence.requiredTransitLayers=['seun'];
 bad.modules.unified.natal.packet.routes[0].participants.target.id='visible:month';
 const x=project(bad).frames[0];
 assert.ok(!x.routeReviews.some(x=>x.rowIndex===0||x.rowIndex===1));
 assert.equal(x.candidateReviews.find(c=>c.candidateId==='projected:병').status,'unresolved-coverage');
 const bad2=fixture();bad2.modules.unified.natal.packet.routes[0].participants.target.id='visible:month';
 assert.deepEqual(project(bad2).frames[0].routeReviews[0].links[0].natalCounterparts,[]);
});
test('no targets and provisional data do not generate route assessments',()=>{
 assert.equal(analyzeComprehensiveChart(input).modules.touqingFormationReview,undefined);
 const x=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',targets,includeTouqingReview:true}).modules.touqingFormationReview;
 assert.equal(x.status,'restricted');assert.deepEqual(x.frames,[]);
});
