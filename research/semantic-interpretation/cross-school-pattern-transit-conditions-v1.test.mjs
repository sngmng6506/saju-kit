import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternTransitConditions,PATTERN_TRANSIT_CONDITIONS_VERSION} from 'saju-kit/service';
const opts={policy:PATTERN_TRANSIT_CONDITIONS_VERSION,birthBasis:'verified-chart',transitLayers:['seun','wolun'],targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('24 charts: exact natal replay, arrival role and rescue closure',()=>{
 let additions=0;
 for(let i=0;i<24;i++){
 const r=analyzePatternTransitConditions({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],ids=new Set([...r.natalActors,...f.arrivals].map(a=>a.id));
 for(const c of f.candidates)for(const q of c.rules){
 const baseline=r.candidates.find(x=>x.candidateId===c.candidateId).rules.find(x=>x.ruleId===q.ruleId);
 assert.deepEqual(q.natalWitnessIds,baseline.witnesses.map(w=>w.id));
 assert.deepEqual(q.newWitnessIds,q.witnesses.filter(w=>w.requiredTransitLayers.length).map(w=>w.id));
 for(const w of q.witnesses){
 assert.ok(Object.values(w.roles).every(id=>ids.has(id)));assert.equal(w.effective,null);
 if(q.kind==='rescue'){const threat=c.rules.find(x=>x.ruleId===q.threatRuleId).witnesses.find(x=>x.id===w.threatWitnessId);assert.ok(threat);for(const [role,id] of Object.entries(threat.roles))assert.equal(w.roles[role],id);}
 }
 additions+=q.newWitnessIds.length;
 }
 }
 assert.ok(additions>0);
});
test('provisional scope does not invent actors',()=>{
 const r=analyzePatternTransitConditions({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.deepEqual(r.candidates,[]);assert.deepEqual(r.frames[0].candidates,[]);assert.deepEqual(r.frames[0].arrivals,[]);
});

test('route exposure retains natal witnesses and exact rescue alternative dependencies',()=>{
 let reviews=0,exposures=0;
 for(let i=0;i<24;i++){
 const r=analyzePatternTransitConditions({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],byActor=new Map(f.exposure.map(x=>[x.actorId,x])),arrivals=new Set(f.arrivals.map(a=>a.id));
 assert.equal(byActor.size,r.natalActors.length);
 for(const x of f.exposure){
 assert.ok([...x.pressureArrivalIds,...x.supportArrivalIds,...x.combinationArrivalIds].every(id=>arrivals.has(id)));
 assert.equal(x.actualRoleLoss,null);
 if(x.reviewState==='exposure-observed')exposures++;
 }
 for(const c of f.candidates)for(const v of c.routeReviews){
 const q=c.rules.find(x=>x.ruleId===v.ruleId),w=q.witnesses.find(x=>x.id===v.witnessId);
 assert.equal(w.scope,'natal');
 assert.deepEqual(v.exposedActorIds,v.actorIds.filter(id=>byActor.get(id).reviewState==='exposure-observed'));
 for(const id of v.sameRuleArrivalAlternativeIds){
 const a=q.witnesses.find(x=>x.id===id);assert.equal(a.scope,'arrival-assisted');
 if(v.kind==='rescue')assert.equal(a.threatWitnessId,w.threatWitnessId);
 }
 assert.equal(v.actualFailure,null);reviews++;
 }
 }
 assert.ok(reviews>0&&exposures>0);
});

test('minimum layer dependencies match independent exhaustive subset oracle per exact threat',()=>{
 let observed=0,rescues=0,unknown=0;
 for(let i=0;i<48;i++){
 const r=analyzePatternTransitConditions({...opts,transitLayers:['daeun','seun','wolun','ilun'],gender:i%3===0?undefined:'남',birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],available=f.layers.filter(l=>l.pillar).map(l=>l.id),complete=r.completeHour&&!f.missingLayers.length;
 const subsets=Array.from({length:2**available.length},(_,m)=>available.filter((_,j)=>m&(1<<j)));
 const subset=(a,b)=>a.every(l=>b.includes(l));
 const check=(d,ws)=>{
 const feasible=subsets.filter(s=>ws.some(w=>subset(w.requiredTransitLayers,s)));
 const minima=feasible.filter(s=>!feasible.some(t=>t.length<s.length&&subset(t,s)));
 const norm=xs=>xs.map(s=>JSON.stringify([...s].sort())).sort();
 assert.deepEqual(norm(d.minimalLayerSets),norm(minima));
 assert.deepEqual(d.witnessIds,ws.map(w=>w.id));
 assert.deepEqual([...d.necessaryLayers].sort(),available.filter(l=>minima.length&&minima.every(s=>s.includes(l))).sort());
 assert.equal(d.natalSufficient,minima.some(s=>!s.length));
 assert.equal(d.jointOnly,minima.length>0&&minima.every(s=>s.length>1));
 assert.equal(d.observed,ws.length?true:complete?false:null);assert.equal(d.actualEffect,null);
 if(ws.length)observed++;if(d.observed===null)unknown++;
 };
 for(const c of f.candidates)for(const q of c.rules){
 check(q.dependencies.all,q.witnesses);check(q.dependencies.arrivals,q.witnesses.filter(w=>w.scope==='arrival-assisted'));
 const threats=q.kind==='rescue'?c.rules.find(t=>t.ruleId===q.threatRuleId).witnesses:[];
 assert.deepEqual(q.dependencies.byThreat.map(x=>x.threatWitnessId),threats.map(x=>x.id));
 for(const t of threats){
 const d=q.dependencies.byThreat.find(x=>x.threatWitnessId===t.id),ws=q.witnesses.filter(w=>w.threatWitnessId===t.id);
 assert.deepEqual(d.threatRequiredLayers,t.requiredTransitLayers);
 check(d.all,ws);check(d.arrivals,ws.filter(w=>w.scope==='arrival-assisted'));
 assert.ok(d.all.minimalLayerSets.every(s=>subset(t.requiredTransitLayers,s)));rescues++;
 }
 }
 }
 assert.ok(observed>0&&rescues>0&&unknown>0);
});

test('conditional formation and rescue coverage: each threat and all available-layer subsets',()=>{
 let reviewed=0,partial=0,threats=0;
 for(let i=0;i<48;i++){
 const r=analyzePatternTransitConditions({...opts,transitLayers:['daeun','seun','wolun','ilun'],gender:i%3===0?undefined:'남',birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const f=r.frames[0],available=f.layers.filter(l=>l.pillar).map(l=>l.id),complete=r.completeHour&&!f.missingLayers.length;
 for(const c of f.candidates){
 const a=c.conditionAssessment;
 assert.equal(a.scenarios.length,2**available.length);
 assert.equal(new Set(a.scenarios.map(s=>JSON.stringify(s.activeLayers))).size,a.scenarios.length);
 const verify=(s,scopeComplete)=>{
 const ws=kind=>c.rules.filter(q=>q.kind===kind).flatMap(q=>q.witnesses.filter(w=>w.requiredTransitLayers.every(l=>s.activeLayers.includes(l))));
 const support=ws('support'),damage=ws('damage'),rescue=ws('rescue');
 assert.equal(s.completeScope,scopeComplete);assert.deepEqual(s.supportWitnessIds,support.map(w=>w.id));
 assert.equal(s.supportObserved,support.length?true:scopeComplete?false:null);
 assert.deepEqual(s.threats,damage.map(w=>({threatWitnessId:w.id,rescueWitnessIds:rescue.filter(q=>q.threatWitnessId===w.id).map(q=>q.id)})));
 const uncovered=damage.filter(w=>!rescue.some(q=>q.threatWitnessId===w.id)).map(w=>w.id);
 assert.deepEqual(s.uncoveredThreatIds,uncovered);
 assert.equal(s.allThreatsCovered,scopeComplete&&damage.length?uncovered.length===0:null);
 assert.equal(s.actualOutcome,null);threats+=damage.length;if(!scopeComplete)partial++;
 };
 verify(a.natal,r.completeHour);verify(a.current,complete);for(const s of a.scenarios)verify(s,complete);
 assert.deepEqual(a.current,a.scenarios.at(-1));
 assert.deepEqual(a.addedSupportWitnessIds,a.current.supportWitnessIds.filter(id=>!a.natal.supportWitnessIds.includes(id)));
 const old=new Map(a.natal.threats.map(t=>[t.threatWitnessId,t]));
 assert.deepEqual(a.addedThreatIds,a.current.threats.filter(t=>!old.has(t.threatWitnessId)).map(t=>t.threatWitnessId));
 assert.deepEqual(a.addedThreatsWithRescueIds,a.current.threats.filter(t=>!old.has(t.threatWitnessId)&&t.rescueWitnessIds.length).map(t=>t.threatWitnessId));
 assert.deepEqual(a.rescuedNatalThreatIds,a.current.threats.filter(t=>old.has(t.threatWitnessId)&&!old.get(t.threatWitnessId).rescueWitnessIds.length&&t.rescueWitnessIds.length).map(t=>t.threatWitnessId));
 assert.deepEqual(a.exposedNatalRouteIds,c.routeReviews.filter(v=>v.reviewState==='exposure-observed').map(v=>v.witnessId));
 assert.equal(a.actualPatternChange,null);reviewed++;
 }
 }
 assert.ok(reviewed>0&&threats>0&&partial>0);
});

test('arrival change hypotheses use actual month projections and complete month groups',async()=>{
 const {getSaju}=await import('../../src/core/calendar.js');
 const {getHiddenStems}=await import('../../src/core/hidden-stems.js');
 const {analyzeBranchGroups}=await import('../../src/core/relations.js');
 let projections=0,groups=0;
 for(let i=0;i<48;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternTransitConditions({...opts,birth,transitLayers:['daeun','seun','wolun','ilun'],gender:'남'});
 const p=getSaju(birth).pillars,f=r.frames[0],v=f.changeReview;
 const layers=f.layers.filter(l=>l.pillar),natal=Object.values(p).filter(Boolean),natalBranches=natal.map(q=>q.branch);
 const available=layers.map(l=>l.id),subsets=Array.from({length:2**available.length},(_,m)=>available.filter((_,j)=>m&(1<<j)));
 const expected=getHiddenStems(p.month.branch).filter(h=>layers.some(l=>l.pillar.stem===h.stem)).map(h=>h.stem).sort();
 assert.deepEqual(v.candidates.filter(c=>c.kind==='month-hidden-arrival').flatMap(c=>c.stems).sort(),expected);
 for(const c of v.candidates){
 assert.equal(c.selected,false);assert.equal(c.actualPatternChange,null);
 assert.ok(c.minimalLayerSets.every(s=>s.length&&s.every(l=>available.includes(l))));
 if(c.kind==='month-hidden-arrival'){projections++;continue;}
 groups++;
 const g=c.group,exists=s=>analyzeBranchGroups([...natalBranches,...layers.filter(l=>s.includes(l.id)).map(l=>l.pillar.branch)]).some(x=>x.type===g.type&&JSON.stringify(x.members)===JSON.stringify(g.members));
 assert.ok(g.members.includes(p.month.branch));assert.equal(g.natalComplete,exists([]));assert.equal(g.transformationConfirmed,null);
 const subset=(a,b)=>a.every(l=>b.includes(l));
 const feasible=subsets.filter(exists),min=feasible.filter(s=>!feasible.some(t=>t.length<s.length&&subset(t,s)));
 const norm=xs=>xs.map(s=>JSON.stringify([...s].sort())).sort();
 assert.deepEqual(norm(g.minimalLayerSets),norm(min));
 if(!g.natalComplete)assert.deepEqual(norm(c.minimalLayerSets),norm(min));
 }
 }
 assert.ok(projections>0&&groups>0);
 const q=analyzePatternTransitConditions({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(q.frames[0].changeReview,null);
});

test('change candidate joins exact arrival roles and exact threat rescue, with joint dependencies',()=>{
 let links=0,threats=0,rescues=0;
 for(let i=0;i<60;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternTransitConditions({...opts,birth,transitLayers:['daeun','seun','wolun','ilun'],gender:'남'});
 const f=r.frames[0],complete=r.completeHour&&!f.missingLayers.length;
 const available=f.layers.filter(l=>l.pillar).map(l=>l.id),subsets=Array.from({length:2**available.length},(_,m)=>available.filter((_,j)=>m&(1<<j)));
 const actors=new Map([...r.natalActors,...f.arrivals].map(a=>[a.id,a]));
 const sub=(a,b)=>a.every(l=>b.includes(l)),norm=xs=>xs.map(s=>JSON.stringify([...s].sort())).sort();
 for(const x of f.changeReview.candidates){
 const incoming=f.arrivals.filter(a=>x.arrivalLayers.includes(a.transitLayer)&&x.stems.includes(a.stem)).map(a=>a.id);
 const positions=['month',...(x.group?.occurrenceSlots??[])];
 assert.deepEqual(x.branchClashes,f.changeReview.branchClashes.filter(c=>c.slots.some(s=>positions.includes(s))));
 assert.deepEqual(x.patternReviews.map(q=>q.candidateId),f.candidates.map(c=>c.candidateId));
 const check=(ref,w)=>{
 const feasible=subsets.filter(s=>sub(w.requiredTransitLayers,s)&&x.minimalLayerSets.some(m=>sub(m,s)));
 assert.deepEqual(norm(ref.minimalLayerSets),norm(feasible.filter(s=>!feasible.some(t=>t.length<s.length&&sub(t,s)))));
 };
 for(const q of x.patternReviews){
 const c=f.candidates.find(c=>c.candidateId===q.candidateId);
 for(const [kind,refs] of [['support',q.supports],['damage',q.threats]]){
 const expected=c.rules.filter(r=>r.kind===kind).flatMap(r=>r.witnesses.filter(w=>Object.values(w.roles).some(id=>incoming.includes(id))));
 assert.deepEqual(refs.map(v=>v.witnessId),expected.map(w=>w.id));
 for(const v of refs){
 const w=expected.find(w=>w.id===v.witnessId);
 assert.deepEqual(v.matchedRoles,Object.entries(w.roles).filter(([,id])=>incoming.includes(id)).map(([role,actorId])=>({role,actorId})));
 check(v,w);links++;
 if(kind==='damage'){
 threats++;
 const rs=c.rules.filter(r=>r.kind==='rescue'&&r.threatRuleId===v.ruleId).flatMap(r=>r.witnesses.filter(z=>z.threatWitnessId===w.id));
 assert.deepEqual(v.rescues.map(z=>z.witnessId),rs.map(z=>z.id));assert.equal(v.rescueObserved,rs.length?true:complete?false:null);
 for(const ref of v.rescues){
 const z=rs.find(z=>z.id===ref.witnessId);check(ref,z);
 assert.deepEqual(ref.addedRoles,Object.entries(z.roles).filter(([role])=>!Object.hasOwn(w.roles,role)).map(([role,actorId])=>({role,actorId,scope:actors.get(actorId).scope})));
 assert.equal(ref.actualPreservation,null);rescues++;
 }
 }
 }
 }
 assert.deepEqual(q.anchorContext,c.anchorIds.flatMap(id=>{const roots=(actors.get(id).rootPositions??[]).filter(p=>positions.includes(p));return roots.length?[{actorId:id,rootPositions:roots,scope:'position-context-only'}]:[];}));
 assert.equal(q.actualPreservation,null);
 }
 }
 }
 assert.ok(links>0&&threats>0&&rescues>0);
});
