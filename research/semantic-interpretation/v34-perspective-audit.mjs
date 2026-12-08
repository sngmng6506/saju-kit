import assert from 'node:assert/strict';
import {compactPerspectiveSynthesis,expandPerspectiveSynthesis} from './v34-perspective-compact.mjs';
import {analyzeMultiPerspectiveExplanation,MULTI_PERSPECTIVE_EXPLANATION_VERSION,analyzePerspectiveSynthesisExplanation,PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,expandPerspectiveSynthesis as publicExpand} from 'saju-kit/service';
import {projectPerspectiveSynthesis} from './v34-perspective-synthesis.mjs';
const compression={expandedBytes:0,compactBytes:0,roundTrips:0};
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const counts={charts:0,pairs:0,pairRoutes:0,participantComparisons:0,relationChanges:0,tenGodChanges:0,sharedRootPairs:0,tensions:0,recoveries:0};
for(const y of [1980,1990,2000,2010,2020])for(const m of [1,4,7,10])for(const hh of [0,6,12,18]){
 const result=analyzeMultiPerspectiveExplanation({birth:{y,m,d:15,hh,mm:0},birthBasis:'verified-chart',policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION});
 const {packet,routeContext,functionalContext}=result,p=projectPerspectiveSynthesis(result);
 const compact=compactPerspectiveSynthesis(result,p);
 const publicResult=analyzePerspectiveSynthesisExplanation({birth:{y,m,d:15,hh,mm:0},birthBasis:'verified-chart',policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION});
 assert.deepEqual(publicResult,{...result,version:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,synthesis:compact});
 assert.deepEqual(publicExpand(JSON.parse(JSON.stringify(publicResult.synthesis))),p);
 assert.deepEqual(expandPerspectiveSynthesis(JSON.parse(JSON.stringify(compact))),p);
 compression.expandedBytes+=bytes(p);compression.compactBytes+=bytes(compact);compression.roundTrips++;
 counts.charts++;assert.equal(p.actualImpact,null);
 assert.equal(p.pairs.length,6);
 for(const pair of p.pairs){
  counts.pairs++;
  const a=routeContext.views.find(v=>v.position===pair.left),b=routeContext.views.find(v=>v.position===pair.right);
  assert.deepEqual(pair.routes.map(r=>r.routeId),packet.routes.map(r=>r.id));
  const roots=functionalContext.sharedRoots.filter(r=>r.uses.some(u=>u.anchorId===a.anchorId)&&r.uses.some(u=>u.anchorId===b.anchorId)).map(r=>r.actorId);
  assert.deepEqual(pair.sharedRootIds,roots);counts.sharedRootPairs+=roots.length;
  for(const row of pair.routes){
   counts.pairRoutes++;
   const native=packet.routes.find(r=>r.id===row.routeId),x=a.routes.find(r=>r.routeId===row.routeId),z=b.routes.find(r=>r.routeId===row.routeId);
   assert.equal(row.nativeState,native.state);assert.equal(row.judgmentDisagreement,false);
   assert.deepEqual(row.leftAnchorRoles,x.anchorRoles);assert.deepEqual(row.rightAnchorRoles,z.anchorRoles);
   assert.equal(row.participants.length,x.participants.length);
   for(const q of row.participants){
    const l=x.participants.find(p=>p.role===q.role&&p.actorId===q.actorId),r=z.participants.find(p=>p.role===q.role&&p.actorId===q.actorId);
    const bound=l.status==='bound'&&r.status==='bound';
    assert.equal(q.relationChanged,bound?l.relation!==r.relation:null);assert.equal(q.tenGodChanged,bound?l.relativeTenGod!==r.relativeTenGod:null);
    counts.participantComparisons++;if(q.relationChanged)counts.relationChanges++;if(q.tenGodChanged)counts.tenGodChanges++;
   }
  }
 }
 assert.deepEqual(p.tensions.map(({views,...t})=>t),packet.conflictReview.flatMap(c=>c.roleTensions.map(t=>({...t,candidateId:c.candidateId}))));
 assert.deepEqual(p.recoveries.map(({views,candidateId,...t})=>t),packet.recoveryLinks.filter(l=>l.status==='linked'));
 for(const t of p.tensions){assert.equal(t.effectiveInterference,null);assert.equal(t.views.length,4);}
 for(const t of p.recoveries){assert.equal(t.effective,null);assert.equal(t.views.length,4);}
 counts.tensions+=p.tensions.length;counts.recoveries+=p.recoveries.length;
}
const input={birth:{y:1990,m:5,d:15,hh:12,mm:0},birthBasis:'verified-chart',policy:MULTI_PERSPECTIVE_EXPLANATION_VERSION};
assert.equal(projectPerspectiveSynthesis(analyzeMultiPerspectiveExplanation({...input,referencePositions:['day']})).pairs.length,0);
const restricted=projectPerspectiveSynthesis(analyzeMultiPerspectiveExplanation({...input,birthBasis:'provisional-chart'}));
assert.deepEqual(restricted.pairs,[]);assert.deepEqual(restricted.tensions,[]);assert.deepEqual(restricted.recoveries,[]);
for(const options of [{referencePositions:['day']},{referencePositions:['year','hour']},{birthBasis:'provisional-chart'}]){
 const r=analyzeMultiPerspectiveExplanation({...input,...options}),p=projectPerspectiveSynthesis(r);
 assert.deepEqual(expandPerspectiveSynthesis(compactPerspectiveSynthesis(r,p)),p);
 const publicResult=analyzePerspectiveSynthesisExplanation({...input,...options,policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION});
 assert.deepEqual(publicResult,{...r,version:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,synthesis:compactPerspectiveSynthesis(r,p)});
}
assert.throws(()=>analyzePerspectiveSynthesisExplanation(input));
assert.throws(()=>analyzePerspectiveSynthesisExplanation({...input,policy:PERSPECTIVE_SYNTHESIS_EXPLANATION_VERSION,target:{}}));
assert.ok(counts.participantComparisons>0);
console.log('V34_PERSPECTIVE '+JSON.stringify({counts,compression}));
