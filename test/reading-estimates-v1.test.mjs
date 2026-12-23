import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
import {READING_ESTIMATE_SOURCES,estimatePatternUse} from '../src/features/service/reading-estimates-v1.js';
// 丁丑 丙午 辛丑 壬辰: native strength and useful element stay unresolved.
const birth={y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const at=m=>({y:2027,m,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'});
const base={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남'};
const run=(extra={})=>analyzeComprehensiveChart({...base,...extra,includeReadingEstimates:true});
test('without a native decision the support share fills in and is marked as an estimate',()=>{
 const r=run(),e=r.modules.readingEstimates;
 assert.equal(r.modules.unified.natal.packet.judgment.strength,null);
 assert.deepEqual(e.strength.range,{min:39,max:46});
 assert.equal(e.strength.supportShare,42.5);assert.equal(e.strength.score,42.5);assert.equal(e.strength.basis,'support-share-estimate');assert.equal(e.strength.bandKo,'약간 신약(추정)');assert.equal(e.strength.band,'weak-leaning');
 assert.deepEqual(e.strength.rangeBands,['weak-leaning','balanced']);
 assert.equal(e.strength.confirmed,false);assert.equal(e.selectionAuthority,false);
});
// 己卯 甲戌 庚申 with hours 丙子 (resource excess) and 乙酉 (peer excess): both are natively
// strong although the support share reads 약간 신약 and 약간 신강.
test('a native strong decision overrides the share and drives balance, pattern and remedy',()=>{
 const at=(hh,mm)=>analyzeComprehensiveChart({birth:{y:2059,m:10,d:20,hh,mm,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,includeReadingEstimates:true});
 const pick=e=>Object.fromEntries(Object.entries(e.useful.methods).map(([k,v])=>[k,v.group]));
 const zi=at(1,0).modules.readingEstimates,you=at(18,30).modules.readingEstimates;
 for(const e of [zi,you]){assert.equal(e.strength.basis,'native-decision');assert.equal(e.strength.band,'strong');assert.equal(e.strength.bandKo,'신강');assert.deepEqual(e.strength.sourceIds,['native-strength-direction']);assert.equal(e.strength.confirmed,false);}
 assert.equal(zi.strength.shareBand,'weak-leaning');assert.equal(zi.strength.supportShare,44.05);
 assert.equal(pick(zi).balance,'wealth');assert.equal(pick(zi).remedy,'wealth');assert.equal(zi.useful.methods.remedy.disease.group,'resource');
 assert.equal(pick(you).balance,'officer');assert.equal(pick(you).remedy,'officer');assert.equal(you.useful.methods.remedy.disease.group,'peer');
 // Balance and remedy share one rule here, so the tally counts it once.
 for(const e of [zi,you])for(const methods of Object.values(e.useful.tally))assert.ok(!(methods.includes('balance')&&methods.includes('remedy')));
});
test('one pick per method with sources and an editorial tally',()=>{
 const u=run().modules.readingEstimates.useful;
 assert.deepEqual(Object.fromEntries(Object.entries(u.methods).map(([k,v])=>[k,v.element])),{balance:'earth',climate:'water',mediation:'earth',remedy:'earth',pattern:'earth'});
 assert.equal(u.methods.remedy.disease.group,'officer');
 assert.deepEqual(u.methods.pattern.sourceIds,['killing-heavy-body-light-resource']);
 assert.deepEqual(u.leading,{element:'earth',group:'resource',methods:['balance','mediation','remedy','pattern'],of:5});
 assert.equal(u.selection,'editorial-tally-not-a-vote');assert.equal(u.confirmed,false);
 const ids=new Set(READING_ESTIMATE_SOURCES.map(s=>s.id));
 for(const v of Object.values(u.methods))for(const id of v.sourceIds??[])assert.ok(ids.has(id),id);
});
test('formation transitions follow routes, keep day-layer routes apart and flag change reviews',()=>{
 const e=run({targets:[at(3),at(4),at(9),at(12)]}).modules.readingEstimates;
 const killing=f=>f.candidates.find(c=>c.candidateId==='ordinary:principal:정');
 const [mar,apr,sep,dec]=e.frames.map(killing);
 assert.equal(mar.state,'reinforced');assert.ok(mar.support.layered.includes('killing-food@wolun'));
 assert.equal(apr.state,'contested');assert.ok(apr.damage.layered.includes('killing-wealth@wolun'));
 assert.equal(sep.state,'contested');
 assert.deepEqual(sep.changeReview.map(c=>[c.stem,c.family,c.layer]),[['기','resource','wolun']]);
 assert.equal(dec.state,'reinforced');assert.ok(dec.damage.dayOnly.length>0);
 assert.deepEqual(dec.monthCommandClashLayers,['wolun']);
 for(const f of e.frames)for(const c of f.candidates)assert.equal(c.actualTransition,null);
 const huaqi=e.frames[0].candidates.find(c=>c.family==='huaqi');
 assert.equal(huaqi.state,'contested');assert.deepEqual(huaqi.supportLayers,['daeun','wolun']);assert.ok(huaqi.disruptionLayers.includes('seun'));
});
test('opt-in, dependencies and restricted basis',()=>{
 const legacy=analyzeComprehensiveChart({...base,targets:[at(3)]});
 assert.equal(legacy.modules.readingEstimates,undefined);assert.equal(legacy.modules.touqingReview,undefined);
 const r=run({targets:[at(3)]});
 assert.ok(r.modules.interpretationConditionReview&&r.modules.touqingReview);
 assert.equal(r.moduleStatuses.readingEstimates,'estimate');
 assert.equal(run().modules.touqingReview,undefined);
 assert.throws(()=>run({includeInterpretationConditionReview:false}));
 assert.throws(()=>run({targets:[at(3)],includeTouqingReview:false}));
 assert.throws(()=>analyzeComprehensiveChart({...base,includeReadingEstimates:'yes'}));
 const p=run({birthBasis:'provisional-chart',targets:[at(3)]}).modules.readingEstimates;
 assert.equal(p.status,'restricted');assert.equal(p.strength,null);assert.deepEqual(p.frames,[]);
});
test('pattern use rules read transparent stems first, then body strength',()=>{
 const m={peer:10,resource:30,output:10,wealth:10,officer:10};
 const g=(family,band,visible=[],extra={})=>{const p=estimatePatternUse({dayElement:'metal',family,band,masses:m,visible,...extra});return [p.group,p.bodyRule,p.sourceIds?.[0]??null];};
 // 칠살격 (論偏官): wealth without visible killing, heavy-killing light body, food, blade.
 assert.deepEqual(g('killing','weak',['wealth','resource']),['wealth','source','killing-uses-wealth']);
 assert.deepEqual(g('killing','weak',['officer','output']),['resource','source','killing-heavy-body-light-resource']);
 assert.deepEqual(g('killing','balanced',['officer','output']),['output','source','killing-food-first']);
 assert.deepEqual(g('killing','balanced',['officer','peer']),['peer','source','killing-uses-blade']);
 assert.deepEqual(g('killing','strong'),['output','editorial','killing-food-first']);
 // 정관격 (論正官): visible resource unless strong, then visible wealth.
 assert.deepEqual(g('officer','balanced',['resource','wealth']),['resource','source','officer-wealth-or-resource']);
 assert.deepEqual(g('officer','strong',['resource','wealth']),['wealth','source','officer-wealth-or-resource']);
 assert.deepEqual(g('officer','strong',['resource','wealth','output']),['resource','source','officer-wealth-or-resource']);
 assert.deepEqual(g('officer','weak'),['resource','editorial','officer-wealth-or-resource']);
 // 재격 (論財).
 assert.deepEqual(g('wealth','weak',['officer']),['officer','source','wealth-strong-body']);
 assert.deepEqual(g('wealth','weak',['resource','output']),['resource','source','wealth-resource-supports-body']);
 assert.deepEqual(g('wealth','strong',['resource','output']),['output','source','wealth-strong-body']);
 assert.deepEqual(g('wealth','weak'),['resource','editorial','wealth-resource-supports-body']);
 // 인수격 (論印): visible officer, else strength.
 assert.deepEqual(g('resource','strong',['officer']),['officer','source','resource-uses-officer']);
 assert.deepEqual(g('resource','strong'),['wealth','source','resource-strong-body']);
 assert.deepEqual(g('resource','weak'),['officer','editorial','use-by-family']);
 // 상관격 (論傷官).
 assert.deepEqual(g('hurting-officer','weak',['wealth','officer']),['officer','source','hurting-wealth-to-officer']);
 assert.deepEqual(g('hurting-officer','weak',['wealth']),['wealth','source','hurting-wealth-or-resource']);
 assert.deepEqual(g('hurting-officer','weak',['officer'],{monthBranch:'자'}),['officer','source','hurting-metal-water-officer']);
 assert.deepEqual(g('hurting-officer','weak',['officer'],{monthBranch:'오'}),['resource','source','hurting-killing-resource']);
 assert.deepEqual(g('hurting-officer','strong',['resource']),['resource','source','hurting-wealth-or-resource']);
 // 양인격 and 건록·월겁격.
 assert.deepEqual(g('blade','balanced'),['officer','source','blade-officer-killing']);
 assert.deepEqual(g('peer','balanced',['officer','wealth']),['officer','source','peer-officer-wealth-output']);
 assert.deepEqual(g('peer','balanced',['wealth']),['wealth','source','peer-officer-wealth-output']);
 assert.deepEqual(g('peer','balanced'),['output','source','peer-officer-wealth-output']);
 assert.deepEqual(g('food','weak'),['peer','editorial','use-by-family']);
 assert.equal(estimatePatternUse({dayElement:'metal',family:'huaqi',band:'balanced',masses:m}).reason,'family-rule-not-implemented');
 const ids=new Set(READING_ESTIMATE_SOURCES.map(x=>x.id));
 for(const f of ['killing','officer','wealth','resource','hurting-officer','blade','peer','food'])for(const b of ['weak','balanced','strong'])for(const v of [[],['officer'],['wealth'],['resource'],['output'],['peer'],['wealth','officer']])
  for(const id of estimatePatternUse({dayElement:'metal',family:f,band:b,masses:m,visible:v}).sourceIds)assert.ok(ids.has(id),id);
});
test('huaqi maintenance reads every stem combination from the candidate pair',()=>{
 const hq=(y,m,d)=>analyzeComprehensiveChart({birth:{y,m,d,hh:12,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남',targets:[at(6)],includeReadingEstimates:true})
  .modules.readingEstimates.frames[0].candidates.find(c=>c.family==='huaqi');
 const row=h=>[h.pair.join(''),h.transformedElement,h.state,h.supportLayers,h.contestLayers,h.disruptionLayers];
 // 2027-06: daeun varies, seun 丁未, wolun 丙午.
 assert.deepEqual(row(hq(1980,3,12)),['기갑','earth','contested',[],['daeun'],[]]);           // 甲己 earth, 甲 daeun contests
 assert.deepEqual(row(hq(1980,4,12)),['경을','metal','dissolution-review',[],['daeun'],['seun','wolun']]); // 乙庚 metal, fire melts 庚
 assert.deepEqual(row(hq(1980,12,5)),['정임','wood','contested',[],['daeun','seun'],[]]);     // 丁壬 wood
 assert.deepEqual(row(hq(1980,12,26)),['무계','fire','contested',['seun','wolun'],['daeun'],[]]); // 戊癸 fire, fire arrives
});
