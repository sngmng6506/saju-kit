import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternBodyUseEvidence,PATTERN_BODY_USE_EVIDENCE_VERSION,BODY_USE_CONVENTION} from 'saju-kit/service';
const opts={policy:PATTERN_BODY_USE_EVIDENCE_VERSION,convention:BODY_USE_CONVENTION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
test('36 charts: exact body-use role membership and pressure-bound paths',()=>{
 let links=0,scenarioRefs=0,arrivalRefs=0,remedyRefs=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternBodyUseEvidence({...opts,birth}),p=r.pattern.frames[0],b=r.bodyUse.frames[0],f=r.frames[0];
 const actors=new Map([...r.pattern.natalActors,...p.arrivals].map(a=>[a.id,a]));
 const node=id=>{const a=actors.get(id);const k=a.scope==='transit'?'transit:'+a.transitLayer:a.position;return a.layer==='visible'?k+':stem':k+':branch:'+a.element;};
 const edges=[...r.bodyUse.natalGraph.edges,...b.newEdges];
 const edge=e=>edges.find(x=>x.from===node(e.from)&&x.to===node(e.to)&&x.type===e.kind)?.id;
 assert.equal(f.links.length,p.candidates.flatMap(c=>c.rules.flatMap(q=>q.witnesses.filter(w=>w.scope==='arrival-assisted'))).length);
 for(const l of f.links){
 const c=p.candidates.find(c=>c.candidateId===l.candidateId),q=c.rules.find(q=>q.ruleId===l.ruleId),w=q.witnesses.find(w=>w.id===l.witnessId);
 assert.deepEqual(l.requiredTransitLayers,w.requiredTransitLayers);assert.equal(l.independentEvidence,false);
 const roles=Object.entries(w.roles).map(([patternRole,actorId])=>({patternRole,actorId}));
 const expected=r.bodyUse.natal.contexts.flatMap(c=>c.scenarios.flatMap(s=>{
 const matchedRoles=roles.flatMap(a=>['body','use'].filter(k=>s[k+'ActorIds'].includes(a.actorId)).map(bodyUseRole=>({...a,bodyUseRole})));
 return matchedRoles.length?[{contextId:c.id,scenarioId:s.id,matchedRoles,scope:'shared-actor-not-role-equivalence',actualApplicability:null}]:[];
 }));
 assert.deepEqual(l.scenarioRefs,expected);
 const arrivals=b.contexts.flatMap(c=>(c.transitUse?.candidates??[]).flatMap(a=>roles.filter(v=>v.actorId===a.arrivalId).map(v=>({...v,contextId:c.contextId,conditionalRole:a.conditionalRole,matchesNativeFavorableHint:a.matchesNativeFavorableHint,actualUse:null}))));
 assert.deepEqual(l.arrivalRefs,arrivals);
 links++;scenarioRefs+=expected.length;arrivalRefs+=arrivals.length;
 if(q.kind!=='rescue'||!w.roles.helper){assert.deepEqual(l.remedyRefs,[]);continue;}
 const t=c.rules.find(x=>x.ruleId===q.threatRuleId).witnesses.find(x=>x.id===w.threatWitnessId);
 const expectedPaths=b.newPaths.filter(a=>a.helper===node(w.roles.helper)&&t.edges.some(e=>e.kind==='control'&&node(e.from)===a.threat&&node(e.to)===a.target&&edge(e)&&a.edgeIds.includes(edge(e))&&a.edgeIds.every(id=>id===edge(e)||w.edges.some(z=>edge(z)===id))));
 assert.deepEqual(l.remedyRefs.map(a=>a.pathId).sort(),expectedPaths.map(a=>a.id).sort());remedyRefs+=expectedPaths.length;
 for(const ref of l.remedyRefs){const a=expectedPaths.find(a=>a.id===ref.pathId);assert.deepEqual(ref.minimalLayerSets.map(s=>[...s].sort()),[[...new Set([...w.requiredTransitLayers,...a.requiredTransitLayers])].sort()]);assert.equal(ref.actualRecovery,null);}
 }
 }
 assert.ok(links>0&&scenarioRefs>0);
 console.log('V50_PATTERN_BODY_USE '+JSON.stringify({links,scenarioRefs,arrivalRefs,remedyRefs}));
});
test('explicit context scope and restricted chart',()=>{
 const birth={y:1990,m:3,d:15,hh:12,mm:0};
 const r=analyzePatternBodyUseEvidence({...opts,birth,contextIds:['day-month']});
 assert.ok(r.frames[0].links.every(l=>l.scenarioRefs.every(s=>s.contextId==='day-month')&&!l.arrivalRefs.length));
 const q=analyzePatternBodyUseEvidence({...opts,birth,birthBasis:'provisional-chart'});
 assert.equal(q.status,'restricted');assert.deepEqual(q.frames[0].links,[]);
});
