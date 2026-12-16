import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyOrdinaryMonth as classify} from '../src/features/pattern/ordinary-classification-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {getSaju} from '../src/core/calendar.js';
import {buildOutcomeV10,analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../src/features/pattern/outcome-review-v10.js';

const variant=(stem,element='fire',atBoundary=false)=>({sourceId:'fixture',mode:'literal-days',status:'conditional',command:{stem,element},atBoundary});
const missing={sourceId:'missing',mode:'normalized-30',status:'source-unresolved',command:null};
function fixture({role='residual',variants=[variant('정'),missing],projected=true,storageMonth=false,peerClass=null,formations=[],completeHour=true}={}){
 const prior={completeHour,selection:{monthHidden:[
  {stem:'정',tenGod:'편관',role:'principal',element:'fire',projected,exactProjection:projected?['year']:[]},
  {stem:'병',tenGod:'정관',role,element:'fire',projected:true,exactProjection:['month']}
 ],candidates:[
  {id:'principal:정',kind:'month-principal',family:'killing',stems:['정']},
  ...(projected?[{id:'projected:정',kind:'month-hidden-projection',family:'killing',stems:['정']}]:[]),
  {id:'projected:병',kind:'month-hidden-projection',family:'officer',stems:['병']}
 ]},preference:{status:'abstained',reason:'competing-projected-families',observations:{storageMonth,peerClass,formations}}};
 const result={integrity:{status:'consistent'},efficacyReview:{status:'diagnostic',mechanismReview:{monthCommandReview:{command:{hypotheses:variants}}}}};
 return [prior,result];
}
test('principal projection and available command agree; residual alternative retained',()=>{
 const r=classify(...fixture());
 assert.equal(r.status,'hypothesis');
 assert.equal(r.hypothesis.family,'killing');
 assert.deepEqual(r.hypothesis.candidateIds,['principal:정','projected:정']);
 assert.deepEqual(r.alternativeCandidateIds,['projected:병']);
 assert.equal(r.command.status,'available-exact-command-agrees');
 assert.equal(r.command.unavailableVariantCount,1);
 assert.equal(r.actualFormation,null);
 assert.equal(r.actualPattern,null);
 assert.equal(r.actualTransformation,null);
 assert.equal(r.selectionAuthority,false);
});
test('residual-only fallback separates missing command evidence from corroboration',()=>{
 const r=classify(...fixture({variants:[missing]}));
 assert.equal(r.hypothesis.family,'killing');
 assert.equal(r.command.status,'unresolved');
 assert.ok(r.hypothesis.grounds.includes('month-command-unresolved'));
 assert.ok(!r.hypothesis.grounds.includes('available-month-command-corroborates-principal'));
});
test('middle competitors require available exact principal command corroboration',()=>{
 assert.equal(classify(...fixture({role:'middle',variants:[missing]})).hypothesis,null);
 assert.equal(classify(...fixture({role:'middle',variants:[variant('정')]})).hypothesis.family,'killing');
 assert.equal(classify(...fixture({role:'middle',variants:[variant(null)]})).hypothesis,null);
});
test('contradictory stem, element or command boundary preserves abstention',()=>{
 for(const variants of [[variant('병')],[variant('정'),variant('병')],[variant(null,'earth')],[variant('정','fire',true)]]){
  const r=classify(...fixture({variants}));
  assert.equal(r.hypothesis,null);
  assert.equal(r.reason,'command-competes-or-boundary-review');
 }
});
test('do not override storage, peer class, month formation or missing principal projection',()=>{
 for(const args of [{storageMonth:true},{peerClass:'yang-blade'},{formations:[{id:'f'}]},{projected:false}]){
  const r=classify(...fixture(args));
  assert.equal(r.hypothesis,null);
 }
});
test('source-specific legacy hypotheses and unresolved source guards are retained',()=>{
 const [p,r]=fixture();
 p.preference={...p.preference,status:'hypothesis',reason:null,hypothesis:{family:'officer',candidateIds:['projected:병'],anchorStems:['병'],grounds:['source-preservation'],confirmed:false}};
 const v=classify(p,r);
 assert.equal(v.origin,'existing-preference');
 assert.deepEqual(v.hypothesis,p.preference.hypothesis);
 const [p2,r2]=fixture();
 p2.composition={reviews:[{matched:true,eligibleForHypothesis:false}]};
 assert.equal(classify(p2,r2).reason,'source-specific-preservation-unresolved');
 p2.preference.reason='officer-killing-preservation-unresolved';
 assert.equal(classify(p2,r2).reason,'officer-killing-preservation-unresolved');
});
test('provisional, missing hour and invalid evidence do not produce a preferred family',()=>{
 const [p,r]=fixture();
 assert.equal(classify({...p,selection:null},r).status,'restricted');
 assert.equal(classify({...p,completeHour:false},r).status,'partial');
 assert.equal(classify(p,{...r,integrity:{status:'invalid-evidence'}}).hypothesis,null);
});
const birth={y:2057,m:6,d:13,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const input={birth,birthBasis:'verified-chart',gender:'남',policy:COMPREHENSIVE_CHART_VERSION};
test('comprehensive default promotes ordinary family classification but not formation or special selection',()=>{
 const r=analyzeComprehensiveChart({...input,includeParallelFormationReview:true});
 const j=r.modules.unified.natal.packet.judgment,c=j.ordinaryClassification;
 assert.equal(j.pattern.family,'killing');
 assert.deepEqual(j.pattern.candidateIds,['principal:정','projected:정']);
 assert.equal(j.pattern.reading,'insufficient-evidence');
 assert.equal(c.command.status,'available-exact-command-agrees');
 assert.equal(c.actualFormation,null);
 assert.equal(c.actualPattern,null);
 assert.equal(c.hypothesis.confirmed,false);
 assert.equal(j.formation.ordinaryApplicability,'conditional');
 assert.ok(j.huaqiAlternatives.some(h=>h.actualTransformation===null));
 assert.equal(j.useful.element,null);
 const p=r.modules.parallelFormationReview;
 assert.equal(p.selectedCandidateId,null);
 assert.deepEqual(p.ordinaryContext.preferredCandidateIds,['ordinary:principal:정','ordinary:projected:정']);
 assert.equal(p.candidates.find(a=>a.id==='ordinary:projected:병').ordinaryPriority,'alternative');
 assert.ok(p.candidates.every(a=>a.actualFormation===null));
 const no=analyzeComprehensiveChart(input);
 assert.deepEqual(no.modules.unified,r.modules.unified);
});
test('legacy direct V10 and all decision-authority gates remain unchanged',()=>{
 const saju=getSaju(birth),args={saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION};
 const legacy=analyzePatternOutcomeV10(args);
 const next=buildOutcomeV10(args,undefined,birth,{ordinaryPriority:true}).result;
 assert.equal(legacy.preference.reason,'competing-projected-families');
 assert.equal(legacy.ordinaryClassification,undefined);
 assert.equal(legacy.decisionReview.pattern.evidence.hypothesis,null);
 assert.deepEqual(next.preference,legacy.preference);
 assert.equal(next.decisionReview.pattern.evidence.hypothesis.family,'killing');
 assert.equal(next.decisionReview.pattern.value,null);
 assert.equal(next.decisionReview.pattern.authorized,false);
 assert.equal(next.decisionReview.conditionalInterpretation.selectedPattern,null);
 for(const k of ['selectedPattern','formed','broken','rescued','assistantGod','usefulElement'])assert.equal(next[k],null);
});
