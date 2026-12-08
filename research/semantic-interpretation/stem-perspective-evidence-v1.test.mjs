import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeStemPerspectives,projectStemPerspectives,STEM_PERSPECTIVES_VERSION,summarizeStemPerspectives,selectStemPerspectiveEvidence,STEM_PERSPECTIVE_EVIDENCE_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION} from 'saju-kit/service';
const policy=STEM_PERSPECTIVE_EVIDENCE_VERSION,base={birthBasis:'verified-chart'};
const uniq=xs=>[...new Set(xs)].sort();
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
test('summaries conserve witness coverage, every blocker, exact edges and reciprocal roles',()=>{
 const counts={charts:0,views:0,motifs:0,witnesses:0,groups:0,blockers:0,sharedRoles:0,sharedMotifEdges:0};
 const savings=[],lat=[],rawBytes=[],summaryBytes=[];
 for(let i=0;i<72;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  const raw=analyzeStemPerspectives({...base,birth,policy:STEM_PERSPECTIVES_VERSION,includeNonMatches:true});
  const before=structuredClone(raw),t=performance.now(),s=summarizeStemPerspectives(raw,{policy});lat.push(performance.now()-t);
  assert.deepEqual(raw,before);assert.deepEqual(s.edges,raw.edges);assert.deepEqual(s.paths,raw.paths);assert.deepEqual(s.actors,raw.actors);assert.deepEqual(s.pairs,raw.pairs);
  const edges=new Map(raw.edges.map(e=>[e.id,e]));
  for(const [j,v] of s.views.entries()){
   const orig=raw.views[j];assert.equal(v.available,orig.available);assert.deepEqual(v.context,orig.context);
   if(!v.available){assert.deepEqual(v.motifs,[]);continue;}
   assert.equal(v.review.effectiveBalance,null);assert.equal(v.reviewGuidance.mayClaimClassicalFormation,false);
   assert.deepEqual(v.review.pressureWithObservedPathIds,orig.context.pressureReviews.filter(r=>r.pathState==='observed').map(r=>r.pressureEdgeId));
   for(const [k,m] of v.motifs.entries()){
    const w=orig.motifs[k].witnesses;assert.equal(m.status,orig.motifs[k].status);assert.equal(m.witnessCount,w.length);
    assert.equal(m.evidenceGroups.reduce((n,g)=>n+g.witnessCount,0),w.length);
    assert.equal(m.independentWitnessCount,null);
    for(const g of m.evidenceGroups){
     const members=w.filter(x=>x.sharedPhysicalSlot===g.sharedPhysicalSlot&&(x.allEdgeScreensMet?'screen-met':x.edgeIds.some(id=>edges.get(id).screen==='unresolved')?'unresolved':'requires-review')===g.screen);
     assert.equal(g.witnessCount,members.length);assert.deepEqual(g.example,members[0]);
     for(const [field,blocker] of [['requiredEdgeIds','requiredBlockers'],['anchorEdgeIds','anchorBlockers']]){
      const ids=uniq(members.flatMap(x=>x[field==='requiredEdgeIds'?'edgeIds':'anchorEdgeIds']));
      assert.deepEqual(g[field],ids);assert.deepEqual(g[blocker],uniq(ids.flatMap(id=>edges.get(id).blockers)));counts.blockers+=g[blocker].length;
     }
     assert.equal(g.effective,null);counts.groups++;
    }
    counts.motifs++;counts.witnesses+=w.length;
   }
   counts.views++;
  }
  for(const link of s.sharedEdgeRoles){
   const e=edges.get(link.edgeId);assert.equal(link.independentEvidence,false);assert.equal(link.judgmentConflict,false);
   assert.deepEqual(link.uses.map(u=>u.role).sort(),e.kind==='generate'?['output','support']:['control','pressure']);
   counts.sharedRoles++;
  }
  const usage=new Map();
  for(const v of raw.views)for(const m of v.motifs)for(const id of uniq(m.witnesses.flatMap(w=>w.edgeIds))){
   if(!usage.has(id))usage.set(id,[]);usage.get(id).push(v.position+':'+m.id);
  }
  assert.deepEqual(s.sharedMotifEdgeIds,uniq([...usage].filter(([,u])=>u.length>1).map(([id])=>id)));
  for(const id of s.sharedMotifEdgeIds){
   const derived=s.views.flatMap(v=>v.motifs.filter(m=>m.evidenceGroups.some(g=>g.requiredEdgeIds.includes(id))).map(m=>v.position+':'+m.id));
   assert.deepEqual(derived,usage.get(id));counts.sharedMotifEdges++;
  }
  counts.charts++;rawBytes.push(bytes(raw));summaryBytes.push(bytes(s));savings.push(1-bytes(s)/bytes(raw));
 }
 assert.ok(counts.witnesses>0&&counts.sharedRoles>0&&counts.blockers>0);
 console.log('V41_STEM_EVIDENCE '+JSON.stringify({...counts,medianRawBytes:median(rawBytes),medianSummaryBytes:median(summaryBytes),medianSaving:median(savings),medianSummaryMs:median(lat)}));
});
test('selected anchor bridge and optional native topic preserve independent scopes',()=>{
 const birth=birthFor(3),r=analyzeComprehensiveChart({...base,birth,policy:COMPREHENSIVE_CHART_VERSION});
 const s=selectStemPerspectiveEvidence(r,{policy,referencePositions:['month'],canonicalTopic:'pattern'});
 const orig=projectStemPerspectives(r,{policy:STEM_PERSPECTIVES_VERSION,referencePositions:['month'],includeNonMatches:true});
 const {canonicalContext,judgmentStatus,...summary}=s;
 assert.deepEqual(summary,summarizeStemPerspectives(orig,{policy}));
 assert.deepEqual(canonicalContext,selectComprehensiveTopicEvidence(r,{policy:COMPREHENSIVE_TOPIC_VERSION,topic:'pattern'}));
 assert.equal(judgmentStatus,r.modules.unified.natal.packet.status);
 assert.deepEqual(s.views.map(v=>v.position),['month']);assert.equal(s.views[0].motifs.length,14);assert.equal(s.pairs.length,0);
 const detached=selectStemPerspectiveEvidence(r,{policy,referencePositions:['month']});assert.equal(detached.canonicalContext,null);
 const partial=analyzeComprehensiveChart({...base,birth:{...birth,hh:null,mm:null},policy:COMPREHENSIVE_CHART_VERSION});
 assert.equal(selectStemPerspectiveEvidence(partial,{policy,referencePositions:['hour']}).views[0].available,false);
 const restricted=analyzeComprehensiveChart({birth,birthBasis:'provisional-chart',policy:COMPREHENSIVE_CHART_VERSION});
 const p=selectStemPerspectiveEvidence(restricted,{policy,canonicalTopic:'pattern'});assert.equal(p.status,'restricted');assert.deepEqual(p.views,[]);assert.deepEqual(p.actors,[]);assert.ok(p.canonicalContext.references.every(q=>['limitation','structural'].includes(q.kind)));
 assert.throws(()=>selectStemPerspectiveEvidence(r,{policy,referencePositions:['month','month']}));assert.throws(()=>selectStemPerspectiveEvidence(r,{policy,canonicalTopic:'bad'}));
 assert.throws(()=>summarizeStemPerspectives(orig,{policy:'bad'}));
});
