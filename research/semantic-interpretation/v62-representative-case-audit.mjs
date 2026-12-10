// Research-only diagnostic coverage audit. Not a new judgment policy,
// a ranking of charts, or a labeled outcome/interpretation accuracy test.
import assert from 'node:assert/strict';
const inc=(o,k,n=1)=>{o[k]=(o[k]??0)+n;};
const unique=xs=>[...new Set(xs)];
const types=['support','damage','rescue'];
const required=s=>s==='required-effective'||s==='required-ineffective';
const fresh=()=>({rows:0,complete:0,limited:0,states:{},routes:{support:0,damage:0,rescue:0},grounded:{support:0,damage:0,rescue:0},nativeRequired:0,opposedConditions:0,knownDayAbsent:0,knownMonthActorsOmitted:0,knownNatalActorsOmitted:0,anchorActorsOmitted:0,missingRoleActors:0,unobservedConditionRoutes:0,positiveObservationDetailOmitted:0,ungroundedRequiredEffective:0,noGroundedSupport:0,noModeledFormation:0,withPeerCandidates:0,selectedStates:{},supplyAgreement:{},frontiers:{}});
export function createRepresentativeCaseAudit(){
 const summary=fresh(),byFamily={},examples=new Map(),gaps={},charts=new Set();
 function observe({chartIndex,packet,review,decision,brief=null,priority=null,supply=null,pillars}){
 const family=review.family??'unclassified',f=byFamily[family]??=fresh(),groups=[summary,f];
 const native=packet.legacy?.legacy?.legacy?.evidence?.natalActors??[],all=packet.legacy?.legacy?.legacy?.evidence?.actors??[],nativeIds=new Set(native.map(x=>x.id)),actors=new Map([...native,...all].map(a=>[a.id,a]));
 const complete=Boolean(decision.formula&&decision.certificate.scopeComplete);
 assert.equal(Boolean(brief?.analysis),complete);
 assert.equal(decision.actualFormation,null);charts.add(chartIndex);
 const peerCount=packet.candidateReviews.filter(x=>x.candidateId!==review.candidateId).length;
 for(const s of groups){s.rows++;inc(s.states,decision.state);s.withPeerCandidates+=Number(peerCount>0);s.complete+=Number(complete);s.limited+=Number(!complete);}
 const base={chartIndex,pillars:Object.fromEntries(['year','month','day','hour'].map(k=>[k,pillars[k]?.text??(pillars[k]?pillars[k].stem+pillars[k].branch:null)])),target:packet.target,activeLayers:packet.activeLayers,family,candidateId:review.candidateId,nativePreferred:review.nativePreferred,graphCovered:review.graphCovered,state:decision.state,peerCount,actualFormation:null};
 const remember=(tag,row)=>{const key=family+'|'+tag;if(!examples.has(key))examples.set(key,{tag,...row});};
 if(!complete){remember(decision.state,base);return;}
 const a=brief.analysis,rows=a.routes,shown=new Set(a.actors.map(x=>x.id)),roleIds=unique(rows.flatMap(r=>Object.values(r.roles))),missing=roleIds.filter(id=>!shown.has(id));
 assert.deepEqual(missing.slice().sort(),a.missingActorIds.slice().sort());
 assert.ok([...nativeIds].every(id=>shown.has(id)));assert.ok(roleIds.filter(id=>actors.has(id)).every(id=>shown.has(id)));assert.equal(a.structuralLimits.groundedSupportObserved,rows.some(r=>r.kind==='support'&&r.grounded));
 const omitted=native.filter(x=>!shown.has(x.id)),monthOmitted=omitted.filter(x=>x.position==='month'),anchorOmitted=review.anchorIds.filter(id=>nativeIds.has(id)&&!shown.has(id));
 const positiveMissing=rows.filter(r=>r.detailState==='omitted'&&(decision.routeEvidence.find(e=>e.routeId===r.routeId)?.sources??[]).some(s=>s.conditions.some(c=>c.observation?.truth===true&&!r.positiveObservations?.some(o=>o.condition===c.condition))));
 const neededUngrounded=rows.filter(r=>r.nativeRequirement==='required-effective'&&!r.grounded);
 const unknownRoutes=rows.filter(r=>r.literals.some(l=>l.unobservedConditionIds.length));
 const noGroundedSupport=!rows.some(r=>r.kind==='support'&&r.grounded),noFormation=priority.nativeFrontier.root?.counts.jointSatisfied==='0';
 for(const s of groups){
 for(const r of rows){assert.ok(types.includes(r.kind));s.routes[r.kind]++;s.grounded[r.kind]+=Number(r.grounded);s.nativeRequired+=Number(required(r.nativeRequirement));s.opposedConditions+=r.opposedObservations.length;}
 s.knownDayAbsent+=Number(nativeIds.has('visible:day')&&!shown.has('visible:day'));s.knownMonthActorsOmitted+=Number(monthOmitted.length>0);s.knownNatalActorsOmitted+=Number(omitted.length>0);s.anchorActorsOmitted+=Number(anchorOmitted.length>0);s.missingRoleActors+=missing.length;s.unobservedConditionRoutes+=unknownRoutes.length;s.positiveObservationDetailOmitted+=positiveMissing.length;s.ungroundedRequiredEffective+=neededUngrounded.length;s.noGroundedSupport+=Number(noGroundedSupport);s.noModeledFormation+=Number(noFormation);
 inc(s.selectedStates,a.selected?.state??'not-selected');inc(s.supplyAgreement,a.supply?.agreement??'not-available');inc(s.frontiers,priority.nativeFrontier.resolution);
 }
 const describe=r=>({ref:r.ref,kind:r.kind,ruleId:r.ruleId,roles:Object.fromEntries(Object.entries(r.roles).map(([role,id])=>{const x=actors.get(id);return [role,x?{id,stem:x.stem,tenGod:x.tenGod,position:x.position,layer:x.layer,scope:x.scope}:{id,unresolved:true}];})),grounded:r.grounded,nativeRequirement:r.nativeRequirement,selectedRequirement:r.selectedRequirement,opposed:r.opposedObservations.map(o=>o.condition),unobserved:unique(r.literals.flatMap(l=>l.unobservedConditionIds)),actualEffect:null});
 const chosen=unique([...rows.filter(r=>required(r.nativeRequirement)||r.opposedObservations.length),...types.flatMap(k=>rows.filter(r=>r.kind===k&&r.grounded).slice(0,1)),...rows.slice(0,1)]);
 const row={...base,routeCounts:Object.fromEntries(types.map(k=>[k,rows.filter(r=>r.kind===k).length])),groundedCounts:Object.fromEntries(types.map(k=>[k,rows.filter(r=>r.kind===k&&r.grounded).length])),nativeCounts:priority.nativeFrontier.root?.counts??null,frontier:priority.nativeFrontier.resolution,selectedState:a.selected?.state??null,minimalConflicts:a.selected?.minimalConflicts??[],supplyScenarios:(a.supply?.scenarios??[]).map(x=>({id:x.id,state:x.state})),knownNatalActorsOmitted:omitted.map(x=>x.id),omittedAnchorActorIds:anchorOmitted,missingRoleActorIds:missing,positiveObservationDetailOmitted:positiveMissing.map(x=>x.ref),routes:chosen.slice(0,8).map(describe),omittedExampleRoutes:Math.max(0,chosen.length-8)};
 // First occurrence per family and phenomenon, never chosen by favorable
 // outcome. Limit examples to 2 per gap type globally in log output.
 remember('complete',row);
 const flags={dayMissing:nativeIds.has('visible:day')&&!shown.has('visible:day'),anchorMissing:anchorOmitted.length>0,roleMissing:missing.length>0,ungroundedNecessity:neededUngrounded.length>0,positiveObservationOmitted:positiveMissing.length>0,jointOnlyObstruction:a.selected?.state==='joint-only-obstruction',supplySensitive:a.supply?.agreement==='assumption-sensitive',noGroundedSupport};
 for(const [tag,flag] of Object.entries(flags))if(flag){inc(gaps,tag);remember(tag,row);}
 }
 function finish(){
 assert.equal(summary.rows,summary.complete+summary.limited);
 assert.equal(Object.values(byFamily).reduce((n,f)=>n+f.rows,0),summary.rows);
 const selected=[...examples.values()].filter(x=>['complete','restricted','graph-uncovered','scope-incomplete'].includes(x.tag)),other={};
 for(const e of examples.values())if(!selected.includes(e)&&(other[e.tag]??0)<2){selected.push(e);inc(other,e.tag);}
 return {chartsWithCandidates:charts.size,summary,byFamily,gaps,examples:selected,scope:'current-scenario-synthetic-birth-panel-structural-coverage-not-outcome-validation',actualFormation:null};
 }
 return {observe,finish};
}
