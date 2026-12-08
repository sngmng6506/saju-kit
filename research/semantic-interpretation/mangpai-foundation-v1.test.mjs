import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeMangpaiFoundation,projectMangpaiFoundation,getMangpaiFoundationPolicy,MANGPAI_FOUNDATION_VERSION,MANGPAI_CONVENTION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeInteractionContext} from '../../src/core/interaction-context.js';
const opts={policy:MANGPAI_FOUNDATION_VERSION,convention:MANGPAI_CONVENTION,birthBasis:'verified-chart'};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
test('120 charts across both explicit host partitions, exact native observations and role alternatives',()=>{
 const counts={charts:0,partial:0,projections:0,actors:0,edges:0,allocations:0,forward:0,reverse:0,conditional:0,partitionDifferences:0,contacts:0,branchContacts:0};
 const groups={body:['비견','겁재','편인','정인'],use:['편재','정재','편관','정관']};
 for(let i=0;i<120;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const saju=getSaju(birth),f=analyzeStemForceEvidence({saju}),r=observeRelativeForce(f),interaction=analyzeInteractionContext({saju});
  const out=['day-only','day-hour'].map(partition=>analyzeMangpaiFoundation({...opts,birth,partition}));
  for(const p of out){
   assert.equal(p.actualOutcome,null);assert.equal(p.selectionAuthority,false);assert.deepEqual(p.edges,r.edges);
   const actors=new Map(p.actors.map(a=>[a.id,a]));
   for(const a of p.actors){
    const orig=f.occurrences.find(x=>x.id===a.id);assert.equal(a.tenGod,orig.tenGod);assert.equal(a.stem,orig.stem);assert.deepEqual(a.profile,r.profiles[a.id]);
    assert.equal(a.domain,a.position==='day'||(p.partition==='day-hour'&&a.position==='hour')?'host':'guest');
    assert.deepEqual(a.roleOptions,a.id==='visible:day'||groups.body.includes(a.tenGod)?['body']:groups.use.includes(a.tenGod)?['use']:['body','use']);
    assert.equal(a.roleSelected,null);counts.actors++;
   }
   const classify=(a,b,ar,br)=>ar===br?'same-role':a.domain===b.domain?'same-domain':(a.domain==='host'?ar:br)==='body'?'forward':'reverse';
   for(const [j,w] of p.workCandidates.entries()){
    const e=r.edges[j],a=actors.get(e.from),b=actors.get(e.to);assert.equal(w.edgeId,e.id);
    const expected=[];for(const ar of a.roleOptions)for(const br of b.roleOptions)expected.push({fromRole:ar,toRole:br,orientation:classify(a,b,ar,br)});
    assert.deepEqual(w.allocations,expected);assert.equal(w.forwardPossible,expected.some(x=>x.orientation==='forward'));assert.equal(w.reversePossible,expected.some(x=>x.orientation==='reverse'));assert.equal(w.actualWork,null);
    counts.edges++;counts.allocations+=expected.length;counts.forward+=Number(w.forwardPossible);counts.reverse+=Number(w.reversePossible);counts.conditional+=Number(expected.length>1);
   }
   assert.deepEqual(p.contacts.map(c=>c.native),[...interaction.formations,...interaction.disruptions]);
   for(const c of p.contacts){
    assert.equal(c.actualWork,null);assert.equal(c.crossDomain,new Set(c.participants.map(a=>a.domain)).size>1);
    if(c.participants[0].layer==='branch'){assert.ok(c.participants.every(x=>x.actorId===null));assert.deepEqual(c.allocations,[]);counts.branchContacts++;}
    else assert.ok(c.participants.every(x=>actors.has(x.actorId)));
    counts.contacts++;
   }
   counts.projections++;
  }
  for(const [j,w] of out[0].workCandidates.entries())counts.partitionDifferences+=Number(JSON.stringify(w.allocations)!==JSON.stringify(out[1].workCandidates[j].allocations));
  counts.charts++;counts.partial+=Number(birth.hh===null);
 }
 assert.ok(counts.forward>0&&counts.reverse>0&&counts.conditional>0&&counts.partitionDifferences>0&&counts.branchContacts>0);
 console.log('V43_FOUNDATION '+JSON.stringify(counts));
});
test('explicit convention and partition, reusable projection and restricted scope',()=>{
 const birth=birthFor(3),input={...opts,birth,partition:'day-hour'};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 assert.deepEqual(projectMangpaiFoundation(c,input),analyzeMangpaiFoundation(input));
 const restricted=analyzeMangpaiFoundation({...input,birthBasis:'provisional-chart'});
 assert.equal(restricted.status,'restricted');for(const k of ['actors','edges','workCandidates','contacts','domains'])assert.deepEqual(restricted[k],[]);
 const partial=analyzeMangpaiFoundation({...input,birth:{...birth,hh:null,mm:null}});
 assert.equal(partial.status,'partial');assert.equal(partial.domains.find(d=>d.position==='hour').available,false);assert.ok(partial.actors.every(a=>a.position!=='hour'));
 for(const x of [{policy:'bad'},{convention:'bad'},{partition:undefined},{partition:'bad'},{target:{}}])assert.throws(()=>analyzeMangpaiFoundation({...input,...x}));
 const p=getMangpaiFoundationPolicy();p.roleGroups.body.length=0;assert.equal(getMangpaiFoundationPolicy().roleGroups.body.length,4);
});
