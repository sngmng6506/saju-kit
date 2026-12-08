import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeMangpaiGrounding,projectMangpaiGrounding,getMangpaiGroundingPolicy,MANGPAI_GROUNDING_VERSION,MANGPAI_CONVENTION,analyzeMangpaiWork,MANGPAI_WORK_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {inspectMangpaiPillar} from '../../src/features/service/mangpai-grounding-v1.js';
const opts={policy:MANGPAI_GROUNDING_VERSION,convention:MANGPAI_CONVENTION,partition:'day-hour',birthBasis:'verified-chart'};
const lu={갑:'인',을:'묘',병:'사',정:'오',무:'사',기:'오',경:'신',신:'유',임:'해',계:'자'};
const t={인:'미',사:'술',신:'축',해:'진',묘:'미',오:'술',유:'축',자:'진'};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
test('source-scoped own-pillar screens: all 60 legal pairs',()=>{
 const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
 for(let i=0;i<60;i++){const stem=stems[i%10],branch=branches[i%12],a=inspectMangpaiPillar({stem,branch});assert.equal(a.luMatch,lu[stem]===branch);assert.equal(a.actualVirtualReal,null);if(a.luMatch)assert.equal(a.screen,'real-clue');}
 for(const [stem,branch,screen] of [['병','진','virtual-clue'],['정','축','virtual-clue'],['병','술','real-clue'],['정','미','real-clue'],['갑','인','real-clue'],['계','축','requires-review']])assert.equal(inspectMangpaiPillar({stem,branch}).screen,screen);
 const p=getMangpaiGroundingPolicy();assert.deepEqual(p.lu,lu);p.lu.갑='bad';assert.equal(getMangpaiGroundingPolicy().lu.갑,'인');
});
test('120 charts: exact Lu links, tomb candidates, exceptions and work reference closure',()=>{
 const count={charts:0,pillars:0,lu:0,half:0,storage:0,entries:0,opening:0,earthExceptions:0,workLinks:0,partial:0};const screen={},kinds={};
 for(let i=0;i<120;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const p=getSaju(birth).pillars,r=analyzeMangpaiGrounding({...opts,birth}),known=Object.keys(p).filter(k=>p[k]);
  assert.deepEqual(r.work,analyzeMangpaiWork({...opts,birth,policy:MANGPAI_WORK_VERSION}));
  assert.equal(r.pillars.length,known.length);
  for(const a of r.pillars){assert.equal(a.actorId,'visible:'+a.position);assert.equal(a.stem,p[a.position].stem);assert.equal(a.actualVirtualReal,null);screen[a.screen]=(screen[a.screen]??0)+1;count.pillars++;}
  const expected=[];for(const a of known)for(const b of known){const s=p[a].stem,q=p[b].branch;const kind=lu[s]===q?'full-lu':s==='정'&&q==='미'||s==='계'&&q==='축'?'half-lu':null;if(kind)expected.push(JSON.stringify(['visible:'+a,b,kind]));}
  assert.deepEqual(r.luLinks.map(x=>x.id).sort(),expected.sort());
  const contacts=r.work.foundation.contacts;
  for(const l of r.luLinks){assert.equal(l.actualEffect,null);assert.deepEqual(l.contactIds,contacts.filter(c=>c.participants.some(a=>a.position===l.branchPosition&&a.layer==='branch')).map(c=>c.id));count[l.kind==='full-lu'?'lu':'half']++;}
  for(const s of r.storage){
   assert.equal(s.actualOpening,null);assert.equal(s.actualStorageWork,null);
   assert.deepEqual(s.candidates.map(c=>c.sourcePosition),known.filter(k=>k!==s.position&&(t[p[k].branch]===s.branch||s.branch==='진'&&['축','미','술'].includes(p[k].branch))));
   for(const c of s.candidates){
    assert.equal(c.actualEntry,null);assert.notEqual(c.sourcePosition,s.position);
    if(s.branch==='진'&&['축','미'].includes(c.sourceBranch)&&known.some(k=>p[k].branch==='축')&&known.some(k=>p[k].branch==='미'))assert.equal(c.kind,'earth-entry-opposition-exception');
    if(s.branch==='진'&&c.sourceBranch==='술')assert.equal(c.kind,'clash-not-earth-entry');
    kinds[c.kind]=(kinds[c.kind]??0)+1;count.entries++;count.earthExceptions+=Number(c.kind==='earth-entry-opposition-exception');
   }
   assert.deepEqual(s.openingContactIds,contacts.filter(c=>c.participants.some(a=>a.position===s.position&&a.layer==='branch')&&['branch.clash','branch.mutualPunishment','branch.punishmentCandidate'].includes(c.kind)).map(c=>c.id));count.opening+=s.openingContactIds.length;count.storage++;
  }
  for(const [j,w] of r.workLinks.entries()){
   const c=r.work.candidates[j];assert.equal(w.candidateId,c.id);assert.deepEqual(w.luLinkIds,r.luLinks.filter(l=>c.participantIds.includes(l.actorId)).map(l=>l.id));assert.ok(w.storageContextIds.every(id=>r.storage.some(s=>s.id===id)));assert.equal(w.independentEvidence,false);count.workLinks++;
  }
  count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.lu>0&&count.half>0&&count.entries>0&&count.opening>0);
 console.log('V43_GROUNDING '+JSON.stringify({...count,screen,kinds}));
});
test('public reuse, restriction and explicit policy',()=>{
 const birth=birthFor(3),c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectMangpaiGrounding(c,opts),analyzeMangpaiGrounding({...opts,birth}));
 const p=analyzeMangpaiGrounding({...opts,birth,birthBasis:'provisional-chart'});assert.equal(p.status,'restricted');for(const k of ['pillars','luLinks','storage','workLinks'])assert.deepEqual(p[k],[]);
 assert.throws(()=>analyzeMangpaiGrounding({...opts,birth,policy:'bad'}));
});
