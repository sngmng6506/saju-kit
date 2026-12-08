import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit/calendar';
import {analyzeStemPerspectives,projectStemPerspectives,STEM_PERSPECTIVES_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,listFunctionalPatterns,expandClassicalPatterns} from 'saju-kit/service';
import {tenGodForStem} from '../../src/core/natal.js';
import {elementRelation} from '../../src/core/elements.js';
import {lifeStage} from '../../src/core/root-dynamics.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../../src/features/reference/reference-network-v1.js';
const policy=STEM_PERSPECTIVES_VERSION,birthBasis='verified-chart';
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
test('all four anchors retain exact relative roles, directed motifs, and native blockers',()=>{
 const count={charts:0,views:0,relations:0,reviews:0,witnesses:0,nonDayWitnesses:0,pressure:0,pairs:0,partial:0,changedRole:0};
 for(let i=0;i<96;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const saju=getSaju(birth),n=analyzeReferenceNetwork({saju,policy:REFERENCE_NETWORK_VERSION});
  const r=analyzeStemPerspectives({birth,birthBasis,policy,includeNonMatches:true});
  const actors=new Map(r.actors.map(a=>[a.id,a])),edges=new Map(r.edges.map(e=>[e.id,e])),paths=new Map(r.paths.map(p=>[p.id,p]));
  const native=new Map(n.forceEvidence.edges.map(e=>[e.id,e]));
  assert.equal(r.views.length,4);assert.equal(r.selectionAuthority,false);assert.equal(r.actualOutcome,null);
  for(const e of r.edges)assert.deepEqual(e,native.get(e.id));
  for(const v of r.views){
   if(!v.available){assert.equal(v.anchor,null);assert.equal(v.context,null);assert.equal(v.motifs.length,0);continue;}
   count.views++;const a=actors.get(v.anchorId),ref=n.references.find(x=>x.position===v.position);
   assert.deepEqual(v.context.forceProfile,ref.force.profile);
   assert.equal(v.relations.length,r.actors.length-1);
   for(const rel of v.relations){
    const t=actors.get(rel.targetId);assert.equal(rel.tenGod,tenGodForStem(a.stem,t.stem));assert.deepEqual(rel.elementRelation,elementRelation(a.element,t.element));
    count.relations++;count.changedRole+=Number(v.position!=='day'&&rel.tenGod!==tenGodForStem(saju.pillars.day.stem,t.stem));
   }
   for(const l of v.lifeStages)assert.equal(l.stage,lifeStage(a.stem,saju.pillars[l.position].branch));
   for(const q of v.context.pressureReviews){const e=edges.get(q.pressureEdgeId);assert.equal(e.to,a.id);assert.equal(e.kind,'control');assert.ok(q.pathIds.every(id=>paths.has(id)));assert.equal(q.effectiveRecovery,null);count.pressure++;}
   for(const m of v.motifs){
    const def=listFunctionalPatterns().find(x=>x.id===m.id);
    assert.equal(m.mayAttributeClassicalFormation,false);assert.equal(m.actualFormation,null);
    const roleIds=def.roles.map(g=>r.actors.filter(x=>x.id!==a.id&&g.includes(tenGodForStem(a.stem,x.stem))).map(x=>x.id));
    assert.deepEqual(m.roleInventory.map(x=>x.actorIds),roleIds);
    // Independent brute-force tuple enumeration against native edge set.
    let tuples=[[]];for(const ids of roleIds)tuples=tuples.flatMap(t=>ids.filter(id=>!t.includes(id)).map(id=>[...t,id]));
    const expected=tuples.filter(t=>def.edges.every(([j,k,kind])=>native.get(t[j]+'>'+t[k])?.kind===kind));
    assert.deepEqual(m.witnesses.map(w=>w.participantIds),expected);
    for(const w of m.witnesses){assert.deepEqual(w.edgeIds,def.edges.map(([j,k])=>w.participantIds[j]+'>'+w.participantIds[k]));assert.ok(w.edgeIds.every(id=>edges.has(id)));assert.equal(w.effective,null);count.witnesses++;if(v.position!=='day')count.nonDayWitnesses++;}
    if(!r.completeHour&&!roleIds.every(x=>x.length))assert.equal(m.status,'undetermined');
    count.reviews++;
   }
  }
  assert.equal(r.pairs.length,r.completeHour?6:3);count.pairs+=r.pairs.length;
  count.charts++;count.partial+=Number(!r.completeHour);
 }
 assert.ok(count.nonDayWitnesses>0&&count.changedRole>0);console.log('V41_STEM_PERSPECTIVES '+JSON.stringify(count));
});
test('comprehensive projection parity, day coexistence, selected positions and restricted basis',()=>{
 const birth=birthFor(3),input={birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION,includeNonMatches:true};
 const options={policy,includeNonMatches:true};
 const expected=analyzeStemPerspectives({birth,birthBasis,...options});
 for(const referenceDetail of ['summary','full']){
  const c=analyzeComprehensiveChart({...input,referenceDetail,referencePositions:['month']});
  assert.deepEqual(projectStemPerspectives(c,options),expected);
  const day=expected.views.find(v=>v.position==='day');
  for(const m of expandClassicalPatterns(c.modules.classicalPatterns).patterns.filter(m=>m.family==='functional')){
   const x=day.motifs.find(x=>x.id===m.id);
   assert.equal(x.coexistence==='observed',m.analysis.coexistence==='structural-match');
  }
 }
 const only=analyzeStemPerspectives({birth,birthBasis,policy,referencePositions:['month']});
 assert.deepEqual(only.views.map(v=>v.position),['month']);assert.equal(only.pairs.length,0);
 const restricted=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart'});
 const p=projectStemPerspectives(restricted,options);assert.equal(p.status,'restricted');assert.deepEqual(p.views,[]);assert.deepEqual(p.actors,[]);
 assert.throws(()=>analyzeStemPerspectives({birth,birthBasis,policy,referencePositions:['day','day']}));
 assert.throws(()=>analyzeStemPerspectives({birth,birthBasis,policy,referencePositions:['other']}));
 assert.throws(()=>analyzeStemPerspectives({birth,birthBasis,policy,target:{}}));
});
