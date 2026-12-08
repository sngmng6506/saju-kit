import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,projectPalaceStars,PALACE_STARS_VERSION,PALACE_STARS_CONVENTION,listPalaceStarDefinitions,listPalaceStarKnowledge,getPalaceStarKnowledge,analyzePalaceStarKnowledge,projectPalaceStarKnowledge,PALACE_STAR_KNOWLEDGE_VERSION,selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION} from 'saju-kit/service';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeInteractionContext} from '../../src/core/interaction-context.js';
const opts={policy:PALACE_STAR_KNOWLEDGE_VERSION,convention:PALACE_STARS_CONVENTION};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const comp=(birth,birthBasis='verified-chart')=>analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
test('complete editorial catalog, provenance and detached retrieval',()=>{
 const rows=listPalaceStarKnowledge();assert.equal(rows.length,80);assert.equal(new Set(rows.map(x=>x.id)).size,80);assert.equal(new Set(rows.map(x=>x.theme)).size,80);
 for(const d of listPalaceStarDefinitions()){
  const cells=rows.filter(x=>x.palaceId===d.id);assert.equal(cells.length,10);assert.equal(new Set(cells.map(x=>x.star)).size,10);
  for(const c of cells){assert.deepEqual(c.palaceSource,d.source);assert.equal(c.mayAttributeCellToAuthor,false);assert.equal(c.sourceCellVerified,false);assert.equal(c.actualTrait,null);assert.deepEqual(getPalaceStarKnowledge(d.id,c.star),c);}
 }
 rows[0].theme='mutated';assert.notEqual(listPalaceStarKnowledge()[0].theme,'mutated');assert.equal(getPalaceStarKnowledge('bad','비견'),null);
});
test('96 charts: exact occupant, force, contact, and native candidate-route closure',()=>{
 const count={charts:0,palaces:0,occupants:0,forceRows:0,edges:0,contacts:0,disruptions:0,nativeBindings:0,routeRows:0,opposedOrUnresolved:0,subjectDifferences:0,partial:0};const cells=new Set();
 for(let i=0;i<96;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const c=comp(birth),u=c.modules.unified,p=u.natal.packet,saju={pillars:u.chart.pillars};
  const raw=projectPalaceStars(c,{policy:PALACE_STARS_VERSION,convention:PALACE_STARS_CONVENTION});
  const r=projectPalaceStarKnowledge(c,opts),f=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(f),interaction=analyzeInteractionContext({saju});
  assert.deepEqual(r.interaction,interaction);assert.equal(r.status,raw.status);
  const refs=new Set(r.edges.map(e=>e.id)),usedRoutes=new Set();
  for(const [j,d] of r.palaces.entries()){
   const original=raw.palaces[j];assert.equal(d.id,original.id);assert.equal(d.available,original.available);
   assert.deepEqual(d.contactIds,d.available?interaction.formations.filter(x=>x.layer===d.layer&&x.positions.includes(d.position)).map(x=>x.id):[]);
   assert.deepEqual(d.disruptionIds,d.available&&d.layer==='branch'?interaction.disruptions.filter(x=>x.positions.includes(d.position)).map(x=>x.id):[]);
   for(const [k,a] of d.occupants.entries()){
    const old=original.occupants[k];for(const [key,value] of Object.entries(old))assert.deepEqual(a[key],value);
    const cell=r.knowledge.find(x=>x.id===a.knowledgeId);assert.deepEqual(cell,getPalaceStarKnowledge(d.id,old.schoolTenGod));cells.add(cell.id);
    const obs=r.forceEvidence.find(x=>x.actorId===a.id);assert.deepEqual(obs.observation,f.occurrences.find(x=>x.id===a.id));assert.deepEqual(obs.profile,relative.profiles[a.id]);
    assert.equal(a.physicalTenGod,old.canonicalTenGod);assert.equal(a.interpretiveTenGod,old.schoolTenGod);
    const expected={support:relative.edges.filter(e=>e.to===a.id&&e.kind==='generate').map(e=>e.id),pressure:relative.edges.filter(e=>e.to===a.id&&e.kind==='control').map(e=>e.id),output:relative.edges.filter(e=>e.from===a.id&&e.kind==='generate').map(e=>e.id),control:relative.edges.filter(e=>e.from===a.id&&e.kind==='control').map(e=>e.id)};
    assert.deepEqual(a.edgeIds,expected);assert.ok(Object.values(a.edgeIds).flat().every(id=>refs.has(id)));
    const native=p.status==='restricted'?[]:p.routes.filter(x=>Object.values(x.participants??{}).some(v=>v?.id===a.id)).map(x=>x.id);
    assert.deepEqual(a.nativeRouteIds,native);native.forEach(id=>usedRoutes.add(id));count.nativeBindings+=native.length;
    assert.equal(a.actualEffect,null);count.occupants++;count.subjectDifferences+=Number(a.physicalTenGod!==a.interpretiveTenGod);
   }
   count.palaces+=Number(d.available);count.contacts+=d.contactIds.length;count.disruptions+=d.disruptionIds.length;
  }
  const candidates=new Set(p.routes.filter(x=>usedRoutes.has(x.id)).map(x=>x.candidateId));
  assert.deepEqual(r.nativeRoutes,p.routes.filter(x=>usedRoutes.has(x.id)||candidates.has(x.candidateId)));
  for(const e of r.edges)assert.deepEqual(e,relative.edges.find(x=>x.id===e.id));
  count.routeRows+=r.nativeRoutes.length;count.opposedOrUnresolved+=r.nativeRoutes.filter(x=>['opposed','unresolved','conflicting'].includes(x.state)).length;
  count.charts++;count.forceRows+=r.forceEvidence.length;count.edges+=r.edges.length;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.nativeBindings>0&&count.disruptions>0&&count.subjectDifferences>0);
 console.log('V42_PALACE_KNOWLEDGE '+JSON.stringify({...count,observedCells:cells.size,catalogCells:80}));
});
test('selected palace, optional canonical context, public parity, missing and restricted',()=>{
 const birth=birthFor(3),c=comp(birth),options={...opts,palaceIds:['month-stem'],includeCanonicalContext:true};
 const r=projectPalaceStarKnowledge(c,options);
 assert.deepEqual(r,analyzePalaceStarKnowledge({...options,birth,birthBasis:'verified-chart'}));
 assert.deepEqual(r.palaces.map(x=>x.id),['month-stem']);assert.equal(r.knowledge.length,1);assert.equal(r.forceEvidence.length,1);
 assert.deepEqual(r.canonicalContext,selectComprehensiveTopicEvidence(c,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'pattern'}));
 const partial=projectPalaceStarKnowledge(comp({...birth,hh:null,mm:null}),{...opts,palaceIds:['hour-stem','hour-branch']});
 assert.ok(partial.palaces.every(x=>!x.available));assert.deepEqual(partial.knowledge,[]);assert.deepEqual(partial.forceEvidence,[]);
 const restricted=projectPalaceStarKnowledge(comp(birth,'provisional-chart'),options);
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.palaces,[]);assert.deepEqual(restricted.actors,[]);assert.equal(restricted.interaction,null);assert.equal(restricted.canonicalContext,null);
 for(const o of [{policy:'bad'},{convention:'bad'},{palaceIds:[]},{palaceIds:['bad']},{palaceIds:['month-stem','month-stem']},{includeCanonicalContext:1},{target:{}}])assert.throws(()=>projectPalaceStarKnowledge(c,{...opts,...o}));
});
