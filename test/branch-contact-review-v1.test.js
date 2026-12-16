import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeBranchContactReview} from '../src/features/service/branch-contact-review-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
// 丁丑 丙午 辛丑 壬辰: 丑 twice, so a 未 year clashes year and day storage branches.
const birth={y:1997,m:6,d:28,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const at=(m,d=15)=>({y:2027,m,d,hh:12,mm:0,timeBasis:'UTC+09:00'});
const base={birth,birthBasis:'verified-chart',gender:'남',kinshipConvention:'classical-male-chart'};
const contact=(f,layer,position,type)=>f.contacts.find(c=>c.layer===layer&&c.position===position&&c.type===type);
test('clash opens hidden pairs and storage without selecting an effect',()=>{
 const input={...base,targets:[at(7)]},before=JSON.stringify(input);
 const out=analyzeBranchContactReview(input),f=out.frames[0];
 assert.equal(JSON.stringify(input),before);
 assert.equal(out.selectionAuthority,false);assert.equal(out.empiricallyValidated,false);assert.equal(out.actualOutcome,null);
 assert.equal(f.transitPillars.seun,'정미');
 const c=contact(f,'seun','day','branch.clash');
 assert.deepEqual(c.hiddenPairs.map(p=>[p.role,p.transit.stem,p.natal.stem,p.relation.type,p.relation.from]),
  [['residual','정','계','control','natal'],['middle','을','신','control','natal'],['principal','기','기','same',null]]);
 assert.deepEqual(c.hiddenPairs.map(p=>[p.transit.tenGod,p.natal.tenGod]),[['편관','식신'],['편재','비견'],['편인','편인']]);
 assert.deepEqual(c.storage.branches.map(b=>[b.branch,b.storageElement,b.group]),[['미','wood','wealth'],['축','metal','peer']]);
 assert.equal(c.storage.opened,null);assert.equal(c.storage.released,null);assert.equal(c.storage.damaged,null);
 assert.equal(c.actualEffect,null);
 for(const p of c.hiddenPairs)assert.equal(p.actualEffect,null);
});
test('context links concurrent harmony and counts occurrences only',()=>{
 const f=analyzeBranchContactReview({...base,targets:[at(7)]}).frames[0],c=contact(f,'seun','year','branch.clash');
 assert.equal(c.context.natalOccurrences,2);
 assert.ok(c.context.transitOccurrences>=2);
 assert.ok(c.context.concurrentSixHarmonyIds.includes(JSON.stringify(['seun','month','branch.sixHarmony'])));
 assert.ok(c.context.variantSourceIds.includes('harmony-relieves-clash'));
 assert.ok(c.context.variantSourceIds.includes('multiplicity'));
 assert.equal(c.context.conditionResolved,false);
 const ids=new Set(f.contacts.map(x=>x.id));
 for(const id of c.context.concurrentSixHarmonyIds)assert.ok(ids.has(id));
});
test('spouse star needs an explicit convention and a day contact',()=>{
 const withConv=analyzeBranchContactReview({...base,targets:[at(7)]}).frames[0];
 assert.deepEqual(contact(withConv,'seun','day','branch.clash').spouseStarArrivals.map(s=>[s.stem,s.tenGod]),[['을','편재']]);
 assert.equal(contact(withConv,'seun','year','branch.clash').spouseStarArrivals,null);
 const female=analyzeBranchContactReview({...base,kinshipConvention:'classical-female-chart',targets:[at(7)]}).frames[0];
 assert.deepEqual(contact(female,'seun','day','branch.clash').spouseStarArrivals.map(s=>s.tenGod),['편관']);
 const none=analyzeBranchContactReview({birth,birthBasis:'verified-chart',gender:'남',targets:[at(7)]}).frames[0];
 assert.equal(contact(none,'seun','day','branch.clash').spouseStarArrivals,null);
});
test('missing hidden layer is reported, not filled',()=>{
 // 2027-12: 壬子 month; 子 has no middle stem and clashes month 午.
 const f=analyzeBranchContactReview({...base,targets:[at(12)]}).frames[0],c=contact(f,'wolun','month','branch.clash');
 const middle=c.hiddenPairs.find(p=>p.role==='middle');
 assert.equal(middle.transit,null);assert.equal(middle.relation,null);assert.equal(middle.reason,'role-absent');
 assert.equal(c.storage,null);
});
test('groups completed by transit branches are listed without transformation',()=>{
 const f=analyzeBranchContactReview({...base,targets:[at(10)]}).frames[0];
 const g=f.groups.find(x=>x.type==='branch.threePunishment');
 assert.deepEqual(g.members,['축','술','미']);
 assert.deepEqual(g.natalPositions,['year','day']);
 assert.ok(g.completedBy.includes('술'));
 assert.equal(g.transformationConfirmed,null);assert.equal(g.actualEffect,null);
});
test('missing gender leaves daeun out and frame partial',()=>{
 const out=analyzeBranchContactReview({birth,birthBasis:'verified-chart',targets:[at(7)]});
 assert.equal(out.status,'partial');
 assert.deepEqual(out.frames[0].missingLayers,['daeun']);
 assert.ok(out.frames[0].contacts.every(c=>c.layer!=='daeun'));
});
test('provisional chart is restricted',()=>{
 const out=analyzeBranchContactReview({...base,birthBasis:'provisional-chart',targets:[at(7)]});
 assert.equal(out.status,'restricted');assert.deepEqual(out.frames,[]);
});
test('comprehensive opt-in keeps legacy envelope and validates input',()=>{
 const req={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남',targets:[at(7)]};
 const legacy=analyzeComprehensiveChart(req);
 assert.equal(legacy.modules.branchContactReview,undefined);
 const out=analyzeComprehensiveChart({...req,includeBranchContactReview:true});
 assert.equal(out.moduleStatuses.branchContactReview,out.modules.branchContactReview.status);
 assert.deepEqual(Object.keys(out.modules).filter(k=>k!=='branchContactReview'),Object.keys(legacy.modules));
 assert.throws(()=>analyzeComprehensiveChart({...req,targets:undefined,includeBranchContactReview:true}));
 assert.throws(()=>analyzeComprehensiveChart({...req,includeBranchContactReview:'yes'}));
 assert.throws(()=>analyzeBranchContactReview({...base,targets:[]}));
 assert.throws(()=>analyzeBranchContactReview({...base,kinshipConvention:'other',targets:[at(7)]}));
});
