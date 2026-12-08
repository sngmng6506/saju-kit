import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMultiGongmang,lookupXunVoid,MULTI_GONGMANG_VERSION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {analyzeShinsal,SHINSAL_VERSION} from '../../src/features/shinsal/index.js';

const table=['술해','신유','오미','진사','인묘','자축'];
const expected=q=>[...table[Math.floor(Array.from({length:60},(_,i)=>pillarFromIndex(i).text).indexOf(q.text)/10)]];
const input={policy:MULTI_GONGMANG_VERSION,birthBasis:'verified-chart'};
const target={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};

test('all 60 pillars agree with the six independent xun rows',()=>{
 for(let i=0;i<60;i++){
  const q=pillarFromIndex(i),r=lookupXunVoid(q);
  assert.deepEqual(r.voidBranches,[...table[Math.floor(i/10)]]);
  assert.deepEqual(r.xunHead,pillarFromIndex(Math.floor(i/10)*10));
  assert.ok(!r.voidBranches.includes(q.branch));
 }
 for(const p of [null,{}, {stem:'갑',branch:'축',text:'갑축'}, {stem:'갑',branch:'자',text:'갑축'}])assert.throws(()=>lookupXunVoid(p));
});

test('120 real charts preserve day baseline and all directed/mutual observations',()=>{
 let directed=0,mutual=0,contacts=0;
 for(let i=0;i<120;i++){
  const birth={y:1990+(i*17)%35,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0};
  const saju=getSaju(birth),p=saju.pillars,opts={...input,birth,gender:i%2?'남':'여',target};
  const r=analyzeMultiGongmang(opts);
  const old=analyzeShinsal({saju,birthBasis:input.birthBasis,policy:SHINSAL_VERSION});
  const day=r.references.find(q=>q.position==='day');
  assert.deepEqual(day.xun.voidBranches,old.voidBranches);
  assert.deepEqual(day.targets.filter(q=>q.matched).map(q=>q.position),old.rules.find(q=>q.id==='gongmang').matches);
  assert.equal(r.references.length,4);assert.equal(r.pairs.length,6);
  for(const a of r.references)for(const q of a.targets){
   assert.notEqual(a.position,q.position);
   assert.equal(q.matched,expected(p[a.position]).includes(p[q.position].branch));directed++;
  }
  for(const a of r.pairs){
   assert.equal(a.mutual,expected(p[a.left]).includes(p[a.right].branch)&&expected(p[a.right]).includes(p[a.left].branch));mutual++;
  }
  assert.equal(r.temporal.contacts.length,16);
  for(const c of r.temporal.contacts){
   const l=r.temporal.layers.find(x=>x.id===c.layer);
   assert.equal(c.matched,l.pillar?expected(p[c.reference]).includes(l.pillar.branch):null);
   assert.equal(c.cancellationConfirmed,null);assert.equal(c.actualImpact,null);
   for(const q of c.natalVoidContacts)assert.equal(q.sameBranch,l.pillar?l.pillar.branch===p[q.position].branch:null);
   contacts++;
  }
  assert.equal(r.selectionAuthority,false);assert.equal(r.actualImpact,null);
  assert.deepEqual(analyzeMultiGongmang({...opts,birthBasis:'provisional-chart'}).references,[]);
 }
 assert.equal(directed,1440);assert.equal(mutual,720);assert.equal(contacts,1920);
 console.log('V40_GONGMANG '+JSON.stringify({charts:120,directed,mutual,contacts,restricted:120}));
});

test('missing hour is unknown rather than negative and absent daeun is explicit',()=>{
 const birth={y:1991,m:7,d:12},r=analyzeMultiGongmang({...input,birth,target,gender:'남'});
 assert.equal(r.status,'partial');
 const h=r.references.find(x=>x.position==='hour');
 assert.equal(h.available,false);assert.equal(h.xun,null);
 assert.ok(h.targets.every(x=>x.matched===null));
 assert.ok(r.pairs.filter(x=>x.right==='hour').every(x=>x.mutual===null));
 assert.ok(r.temporal.contacts.filter(x=>x.layer==='daeun'||x.reference==='hour').every(x=>x.matched===null));
 assert.equal(analyzeMultiGongmang({...input,birth}).temporal,null);
 const restricted=analyzeMultiGongmang({...input,birth,target,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.pairs,[]);assert.equal(restricted.temporal,null);
 assert.throws(()=>analyzeMultiGongmang({...input,birth,policy:'wrong'}));
 assert.throws(()=>analyzeMultiGongmang({...input,birth,target:null}));
});
