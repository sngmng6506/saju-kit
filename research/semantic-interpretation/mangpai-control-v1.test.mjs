import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeMangpaiControl,projectMangpaiControl,getMangpaiControlPolicy,MANGPAI_CONTROL_VERSION,MANGPAI_CONVENTION,analyzeMangpaiGrounding,MANGPAI_GROUNDING_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {inspectMangpaiEarth} from '../../src/features/service/mangpai-control-v1.js';
import {branchElement,elementRelation} from '../../src/core/elements.js';
const opts={policy:MANGPAI_CONTROL_VERSION,convention:MANGPAI_CONVENTION,partition:'day-hour',birthBasis:'verified-chart'};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const key=JSON.stringify;
test('144 directed branch combinations: scoped wet/dry earth rules',()=>{
 const bs=[...'자축인묘진사오미신유술해'];let count=0;
 for(const a of bs)for(const b of bs){
  const e=branchElement(b),w=['진','축'].includes(a),d=['술','미'].includes(a);
  const x=w&&e==='metal'?'wet-earth-generates-metal':d&&e==='metal'?'dry-earth-restrains-metal':w&&e==='water'?'wet-earth-water-control-limited':w&&e==='fire'?'wet-earth-obscures-fire':null;
  assert.equal(inspectMangpaiEarth(a,b),x);count+=Number(x!==null);
 }assert.equal(count,16);
});
test('120 charts: exact directions, source self-combinations, original stem and alignment closure',()=>{
 const count={charts:0,partial:0,earth:0,branchControls:0,directions:0,self:0,gated:0,original:0,absentOriginal:0,camps:0,intentions:0,conflicts:0};const kinds={};
 const policy=getMangpaiControlPolicy();
 for(let i=0;i<120;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const p=getSaju(birth).pillars,r=analyzeMangpaiControl({...opts,birth}),known=['year','month','day','hour'].filter(k=>p[k]),f=r.grounding.work.foundation;
  assert.deepEqual(r.grounding,analyzeMangpaiGrounding({...opts,birth,policy:MANGPAI_GROUNDING_VERSION}));
  const expected=known.flatMap(a=>known.filter(b=>a!==b).flatMap(b=>{const rule=inspectMangpaiEarth(p[a].branch,p[b].branch);return rule?[key([a,b,rule])]:[];}));
  assert.deepEqual(r.earthRelations.map(e=>e.id),expected);
  for(const e of r.earthRelations){assert.deepEqual(e.nativeRelation,elementRelation(branchElement(p[e.fromPosition].branch),branchElement(p[e.toPosition].branch)));assert.equal(e.actualEffect,null);count.earth++;kinds[e.rule]=(kinds[e.rule]??0)+1;}
  const eligible=f.contacts.filter(c=>c.participants[0].layer==='branch'&&['branch.sixHarmony','branch.clash','branch.harm','branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment'].includes(c.kind));
  assert.deepEqual(r.branchControls.map(c=>c.contactId),eligible.map(c=>c.id));
  for(const c of r.branchControls){assert.equal(c.directions.length,c.positions.length*(c.positions.length-1));for(const d of c.directions){
   const rel=elementRelation(branchElement(p[d.fromPosition].branch),branchElement(p[d.toPosition].branch));
   assert.equal(d.canonicalControl,rel.type==='control'&&rel.direction==='left-to-right');assert.deepEqual(d.schoolRelationIds,r.earthRelations.filter(e=>e.fromPosition===d.fromPosition&&e.toPosition===d.toPosition).map(e=>e.id));assert.equal(d.actualDirection,null);count.directions++;
  }count.branchControls++;}
  assert.deepEqual(r.selfCombinations.map(x=>x.position),known.filter(k=>Object.hasOwn(policy.selfCombinationExamples,p[k].stem+p[k].branch)));
  for(const x of r.selfCombinations){assert.ok(f.actors.some(a=>a.id===x.hiddenActorId));assert.equal(x.actualControl,null);assert.deepEqual(x.prerequisitePositions,x.requiredBranch?known.filter(k=>k!==x.position&&p[k].branch===x.requiredBranch):[]);assert.equal(x.prerequisiteState,!x.requiredBranch||x.prerequisitePositions.length?'observed':r.completeHour?'not-observed':'undetermined');count.self++;count.gated+=Number(!!x.requiredBranch);}
  for(const x of r.originalStemInventory){const expected=r.grounding.policy.lu;assert.deepEqual(x.stems,Object.keys(expected).filter(s=>expected[s]===x.branch));assert.deepEqual(x.visibleActorIds,f.actors.filter(a=>a.layer==='visible'&&x.stems.includes(a.stem)).map(a=>a.id));count.original++;count.absentOriginal+=Number(x.stems.length>0&&!x.visibleActorIds.length);}
  for(const c of r.camps){assert.equal(c.actualDominance,null);assert.ok(c.contactIds.every(id=>f.contacts.some(x=>x.id===id)));count.camps++;}
  for(const x of r.alignment.conflicts){assert.ok(r.alignment.intentions.some(a=>a.contactId===x.intentContactId&&a.partnerActorId===x.partnerActorId));const l=r.grounding.luLinks.find(l=>l.id===x.luLinkId),c=r.branchControls.find(c=>c.contactId===x.opposedContactId);assert.ok(c.positions.includes('day')&&c.positions.includes(l.branchPosition));assert.equal(x.actualConflict,null);count.conflicts++;}
  assert.equal(r.alignment.actualConfiguration,null);count.intentions+=r.alignment.intentions.length;count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.earth&&count.branchControls&&count.self&&count.absentOriginal&&count.intentions);
 console.log('V43_CONTROL '+JSON.stringify({...count,kinds}));
});
test('projection parity, explicit convention, restriction',()=>{
 const birth=birthFor(3),c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectMangpaiControl(c,opts),analyzeMangpaiControl({...opts,birth}));
 const r=analyzeMangpaiControl({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.equal(r.alignment,null);for(const k of ['earthRelations','branchControls','selfCombinations','originalStemInventory','camps'])assert.deepEqual(r[k],[]);
 assert.throws(()=>analyzeMangpaiControl({...opts,birth,policy:'bad'}));
});

test('targeted real-calendar positive and missing-hour counterexample for shared-target alignment',()=>{
 const lu={갑:'인',을:'묘',병:'사',정:'오',무:'사',기:'오',경:'신',신:'유',임:'해',계:'자'};
 const combines={갑:'기',기:'갑',을:'경',경:'을',병:'신',신:'병',정:'임',임:'정',무:'계',계:'무'};
 const harms=['자미','축오','인사','묘진','신해','유술'];
 const clashes=['자오','축미','인신','묘유','진술','사해'];
 const contact=(a,b)=>[...harms,...clashes].some(x=>x===a+b||x===b+a);
 let example=null;
 // Find a true calendar case where the *hour* branch alone supplies the
 // combination partner's Lu contact, and partner is in year/month.
 for(let i=0;i<3653&&!example;i++)for(let hh=0;hh<23&&!example;hh+=2){
  const d=new Date(Date.UTC(2020,0,1+i)),birth={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh,mm:30};
  const p=getSaju(birth).pillars,partner=combines[p.day.stem];
  if(!['year','month'].some(k=>p[k].stem===partner))continue;
  if(lu[partner]!==p.hour.branch||!contact(p.day.branch,p.hour.branch))continue;
  if(['year','month','day'].some(k=>p[k].branch===lu[partner]))continue;
  example=birth;
 }
 assert.ok(example,'calendar fixture for an observed shared-target contact');
 const full=analyzeMangpaiControl({...opts,birth:example});
 const matches=full.alignment.conflicts.filter(c=>full.grounding.luLinks.find(l=>l.id===c.luLinkId).branchPosition==='hour');
 assert.ok(matches.length>0);
 for(const c of matches){
  const link=full.grounding.luLinks.find(l=>l.id===c.luLinkId);
  assert.equal(link.kind,'full-lu');assert.equal(link.actorId,c.partnerActorId);
  assert.ok(full.branchControls.some(x=>x.contactId===c.opposedContactId&&x.positions.includes('day')&&x.positions.includes('hour')));
  assert.equal(c.actualConflict,null);
 }
 const partial=analyzeMangpaiControl({...opts,birth:{...example,hh:null,mm:null}});
 assert.equal(partial.status,'partial');assert.ok(!partial.alignment.conflicts.some(c=>partial.grounding.luLinks.find(l=>l.id===c.luLinkId).branchPosition==='hour'));
 assert.equal(partial.alignment.actualConfiguration,null);
 console.log('V43_ALIGNMENT_FIXTURE '+JSON.stringify({birth:example,positiveClues:matches.length,partialClues:partial.alignment.conflicts.length}));
});
