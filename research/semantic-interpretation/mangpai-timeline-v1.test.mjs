import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from 'saju-kit/calendar';
import {analyzeMangpaiTimeline,MANGPAI_TIMELINE_VERSION,MANGPAI_CONVENTION,analyzeMangpaiControl,MANGPAI_CONTROL_VERSION,analyzeReferenceTransitService,REFERENCE_TRANSIT_SERVICE_VERSION} from 'saju-kit/service';
const opts={policy:MANGPAI_TIMELINE_VERSION,convention:MANGPAI_CONVENTION,partition:'day-hour',birthBasis:'verified-chart'};
const t={y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},targets=[t,{...t,m:7},{...t,y:2027}];
const key=JSON.stringify;
test('24 charts: native parity and exact trigger/work witness inventory',()=>{
 const count={charts:0,frames:0,partial:0,edges:0,contacts:0,earth:0,repetitions:0,lu:0,work:0,triggers:0,storage:0,selfGates:0,alignment:0,transitions:0};const times=[],sizes=[];
 for(let i=0;i<24;i++){
  const birth={y:1990+i,m:1+i%12,d:10+i%15,hh:i%8===0?null:(i*5+3)%23,mm:i%8===0?null:0};
  const transitLayers=i%2?['daeun','seun']:['daeun','seun','wolun','ilun'];
  const input={...opts,birth,targets,transitLayers,gender:i%3?'남':undefined};
  const start=performance.now(),r=analyzeMangpaiTimeline(input);times.push(performance.now()-start);sizes.push(Buffer.byteLength(JSON.stringify(r)));
  assert.deepEqual(r.natal,analyzeMangpaiControl({...opts,birth,policy:MANGPAI_CONTROL_VERSION}));
  const natal=r.natal.grounding.work.foundation,p=getSaju(birth).pillars,g=r.natal.grounding.policy,known=Object.keys(p).filter(k=>p[k]);
  for(const f of r.frames){
   const old=analyzeReferenceTransitService({birth,birthBasis:opts.birthBasis,policy:REFERENCE_TRANSIT_SERVICE_VERSION,target:f.target,gender:input.gender,referenceDetail:'full'});
   assert.deepEqual(r.natalGraph,old.full.network.natal);assert.deepEqual(f.arrivals,old.arrivals.filter(a=>transitLayers.includes(a.transitLayer)));
   assert.deepEqual(f.newEdges,old.full.network.newEdges.filter(e=>e.requiredTransitLayers.every(l=>transitLayers.includes(l))));
   assert.deepEqual(f.pairs,old.full.pairs.filter(p=>[p.left,p.right].every(l=>known.includes(l)||f.availableLayers.includes(l))));
   const slots=[...known,...f.availableLayers],pillar=s=>known.includes(s)?p[s]:s==='daeun'?f.daeun.band:f.calendar[s].pillar;
   const expectedRepeat=known.flatMap(n=>f.availableLayers.flatMap(l=>['stem','branch'].filter(k=>pillar(n)[k]===pillar(l)[k]).map(k=>key([n,l,k]))));
   assert.deepEqual(f.repetitions.map(x=>x.id),expectedRepeat);
   const lu=slots.flatMap(s=>slots.flatMap(b=>{if(!f.availableLayers.includes(s)&&!f.availableLayers.includes(b))return [];const stem=pillar(s).stem,branch=pillar(b).branch,kind=g.lu[stem]===branch?'full-lu':g.halfLu[stem]===branch?'half-lu':null;return kind?[key([s,b,kind])]:[];}));
   assert.deepEqual(f.luLinks.map(x=>x.id),lu);
   const nodes=[...r.natalGraph.nodes,...f.transitNodes],am=new Map([...natal.actors.map(a=>[a.id,a.roleOptions]),...f.arrivals.map(a=>[a.id,natal.policy.roleGroups.body.includes(a.canonicalTenGod)?['body']:natal.policy.roleGroups.use.includes(a.canonicalTenGod)?['use']:['body','use']])]);
   const works=[];for(const e of f.newEdges)for(const a of nodes.find(n=>n.id===e.from).actorIds)for(const b of nodes.find(n=>n.id===e.to).actorIds)if(am.get(a).includes('body')&&am.get(b).includes('use'))works.push(key([e.id,a,b]));
   assert.deepEqual(f.workCandidates.map(x=>x.id),works);
   for(const a of f.actorChanges){assert.ok(nodes.find(n=>n.id===a.nodeId).actorIds.includes(a.actorId));for(const [k,kind,d] of [['supportEdgeIds','generate','to'],['pressureEdgeIds','control','to'],['outputEdgeIds','generate','from'],['controlEdgeIds','control','from']])assert.deepEqual(a[k],f.newEdges.filter(e=>e.type===kind&&e[d]===a.nodeId).map(e=>e.id));}
   const expectedTriggers=[];for(const n of natal.contacts)if(['branch.sixHarmony','branch.clash'].includes(n.kind))for(const c of f.contacts)if(c.kind===(n.kind==='branch.sixHarmony'?'branch.clash':'branch.sixHarmony')&&n.participants.some(p=>c.slots.includes(p.position)))expectedTriggers.push(key([n.id,c.id]));
   assert.deepEqual(f.contactTriggers.map(x=>x.id),expectedTriggers);
   const expectedGates=r.natal.selfCombinations.filter(s=>s.requiredBranch).flatMap(s=>f.availableLayers.filter(l=>pillar(l).branch===s.requiredBranch).map(l=>key([s.id,l])));
   assert.deepEqual(f.selfGateClues.map(x=>x.id),expectedGates);
   const expectedContactIds=f.pairs.flatMap(p=>[...(p.stemCombination?['stem.combine']:[]),...p.branchSignals.filter(s=>['branch.sixHarmony','branch.clash','branch.harm','branch.punishmentCandidate','branch.mutualPunishment'].includes(s.type)).map(s=>s.type)].map(k=>key([p.id,k])));
   assert.deepEqual(f.contacts.map(c=>c.id),expectedContactIds);
   const allContacts=new Set([...natal.contacts,...f.contacts].map(c=>c.id)),allLu=new Set([...r.natal.grounding.luLinks,...f.luLinks].map(l=>l.id));
   for(const c of f.alignmentClues){assert.ok(allContacts.has(c.intentContactId)&&allContacts.has(c.opposedContactId)&&allLu.has(c.luLinkId));assert.ok(c.requiredTransitLayers.length);assert.equal(c.actualConflict,null);}
   for(const s of f.storageClues){assert.ok(Object.values(g.tomb).includes(pillar(s.storageSlot).branch));assert.ok(s.openingContactIds.every(id=>f.contacts.some(c=>c.id===id)));assert.equal(s.actualOpening,null);}
   for(const field of ['contacts','earthRelations','luLinks','workCandidates','contactTriggers','storageClues','alignmentClues'])for(const a of f[field])assert.ok(a.requiredTransitLayers.length&&a.requiredTransitLayers.every(l=>f.availableLayers.includes(l)));
   assert.equal(f.actualImpact,null);assert.equal(new Set(f.workCandidates.map(x=>x.id)).size,f.workCandidates.length);
   count.edges+=f.newEdges.length;count.contacts+=f.contacts.length;count.earth+=f.earthRelations.length;count.repetitions+=f.repetitions.length;count.lu+=f.luLinks.length;count.work+=f.workCandidates.length;count.triggers+=f.contactTriggers.length;count.storage+=f.storageClues.length;count.selfGates+=f.selfGateClues.length;count.alignment+=f.alignmentClues.length;count.frames++;
  }
  for(const [i,tr] of r.transitions.entries()){for(const c of tr.changes){assert.ok(c.removedIds.every(id=>r.frames[i][c.field].some(x=>x.id===id)));assert.ok(c.addedIds.every(id=>r.frames[i+1][c.field].some(x=>x.id===id)));}if(i===0&&transitLayers.length===2)assert.deepEqual(tr.changes,[]);count.transitions++;}
  count.charts++;count.partial+=Number(r.status==='partial');
 }
 assert.ok(count.work&&count.triggers&&count.storage&&count.selfGates);
 const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
 console.log('V43_TIMELINE '+JSON.stringify({...count,medianMs:median(times),medianBytes:median(sizes)}));
});
test('explicit selected layers, same pillar, unavailable layer and restricted chart',()=>{
 const birth={y:2020,m:1,d:10,hh:12,mm:30},input={...opts,birth,targets:[t,{...t,hh:13}],transitLayers:['seun']};
 const r=analyzeMangpaiTimeline(input);
 assert.deepEqual(r.frames[0].availableLayers,['seun']);assert.deepEqual(r.transitions[0].changes,[]);assert.deepEqual(r.transitions[0].layerChanges,[]);
 assert.ok(r.natal.alignment.conflicts.length>0);assert.equal(r.natal.alignment.actualConfiguration,null);
 const missing=analyzeMangpaiTimeline({...input,transitLayers:['daeun']});assert.equal(missing.status,'partial');assert.deepEqual(missing.frames[0].missingLayers,['daeun']);assert.deepEqual(missing.frames[0].workCandidates,[]);
 const q=analyzeMangpaiTimeline({...input,birthBasis:'provisional-chart'});assert.equal(q.status,'restricted');assert.equal(q.natalGraph,null);assert.deepEqual(q.natal.grounding.work.candidates,[]);
 for(const f of q.frames)for(const k of ['contacts','workCandidates','contactTriggers','storageClues','alignmentClues','arrivals'])assert.deepEqual(f[k],[]);
 for(const x of [{policy:'bad'},{convention:'bad'},{partition:'bad'},{transitLayers:[]},{transitLayers:['seun','seun']},{transitLayers:['bad']},{targets:[]},{targets:[t,t]},{targets:[{...t,y:2027},t]},{gender:'bad'}])assert.throws(()=>analyzeMangpaiTimeline({...input,...x}));
});
