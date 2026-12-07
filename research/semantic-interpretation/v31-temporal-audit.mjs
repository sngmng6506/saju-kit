// V31 research: audit existing temporal evidence without modifying judgment.
import assert from 'node:assert/strict';
import {linkTemporalAlternatives} from './v31-temporal-alternatives.mjs';
import {linkTemporalDependencies} from './v31-temporal-dependencies.mjs';
import {projectTemporalDomainContext} from './v31-temporal-domain-context.mjs';
import {writeFileSync} from 'node:fs';
import {analyzeTemporalExplanation,TEMPORAL_EXPLANATION_VERSION,analyzeDomainExplanation,DOMAIN_EXPLANATION_VERSION} from 'saju-kit/service';
import {domainMechanismForRule} from '../../src/features/interpretation/domain-mechanisms-v1.js';
import {editorialDomainLink} from '../../src/features/interpretation/domain-editorial-links-v1.js';
const counts={cases:0,ordinary:0,diagnostic:0,existing:0,created:0,joint:0,legacyUnmapped:0,expandedUnmapped:0,exactNatalMatches:0,unmatchedNatal:0};
const rules={},rows=[];
const alternatives={support:0,supportWithNatal:0,rescue:0,natalThreat:0,temporalThreat:0,unmatchedThreat:0,dependencyLinks:0};
const dependency={single:0,pair:0,contacts:0,signals:0};
const projection={rows:0,domainLinks:0,existing:0,single:0,joint:0,restricted:0};
const key=r=>JSON.stringify([r.candidateId,r.ruleId,r.witnessId]);
for(const y of [1980,1990,2000,2010,2020])for(const m of [1,4,7,10])for(const hh of [0,6,12,18])for(const targetYear of [2026,2036]){
 const birth={y,m,d:15,hh,mm:0},target={y:targetYear,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
 const {packet,domainContext,compound}=analyzeDomainExplanation({birth,target,gender:'남',birthBasis:'verified-chart',policy:DOMAIN_EXPLANATION_VERSION});
 counts.cases++;
 const view=projectTemporalDomainContext(packet);
 const links=linkTemporalDependencies(compound,view);
 const alt=linkTemporalAlternatives(packet,compound,view);
 const publicResult=analyzeTemporalExplanation({birth,target,gender:'남',birthBasis:'verified-chart',policy:TEMPORAL_EXPLANATION_VERSION});
 assert.deepEqual(publicResult,{version:TEMPORAL_EXPLANATION_VERSION,packet,compound,domainContext,temporalContext:{...view,dependencies:links,alternatives:alt}});

 if(view.status!=='diagnostic')assert.deepEqual(alt,[]);
 for(const x of alt){const r=view.rows[x.rowIndex],e=r.evidence;assert.notEqual(r.kind,'existing');assert.deepEqual(x.requiredTransitLayers,r.layers);assert.equal(x.actualImpact,null);assert.equal(x.replacementConfirmed,null);alternatives.dependencyLinks+=x.dependencies.length;if(x.kind==='rescue-threat'){alternatives.rescue++;if(!x.threat){alternatives.unmatchedThreat++;continue;}const t=x.threat.kind==='natal'?packet.routes.find(n=>n.id===x.threat.routeId):view.rows[x.threat.rowIndex].evidence;assert.equal(t.candidateId,e.candidateId);assert.equal(t.ruleId,e.threat.ruleId);assert.equal(t.witnessId,e.threat.witnessId);alternatives[x.threat.kind==='natal'?'natalThreat':'temporalThreat']++;}else{alternatives.support++;if(x.natalRouteIds.length)alternatives.supportWithNatal++;for(const id of x.natalRouteIds){const n=packet.routes.find(r=>r.id===id);assert.equal(n.candidateId,e.candidateId);assert.equal(n.ruleId,e.ruleId);assert.equal(n.participants.target.id,e.participants.find(p=>p.role==='target').actorId);}}}
 // Independently enumerate every expected alternative and its dependency references.
 const expectedAlternatives=[];
 if(view.status==='diagnostic')for(const [i,row] of view.rows.entries()){
  const e=row.evidence;if(row.kind==='existing')continue;
  const c=compound.candidates.find(x=>x.candidateId===e.candidateId);
  const same=(n,t)=>n.candidateId===e.candidateId&&n.ruleId===t.ruleId&&n.witnessId===t.witnessId;
  const base={rowIndex:i,candidateId:e.candidateId,requiredTransitLayers:row.layers,actualImpact:null,replacementConfirmed:null};
  let match,kind,extra;
  if(e.kind==='rescue'&&e.threat){
   const n=packet.routes.find(n=>same(n,e.threat));
   const j=view.rows.findIndex(t=>t.kind!=='existing'&&same(t.evidence,e.threat));
   const threat=n?{kind:'natal',routeId:n.id}:j>=0?{kind:'temporal',rowIndex:j}:null;
   kind='rescue-threat';extra={threat};
   match=(g)=>!!n&&g.threat?.routeId===n.id;
  }else if(e.kind==='support'){
   const target=e.participants.find(p=>p.role==='target')?.actorId;
   const ids=packet.routes.filter(n=>target&&n.candidateId===e.candidateId&&n.kind==='support'&&n.ruleId===e.ruleId&&n.participants?.target?.id===target).map(n=>n.id);
   kind='same-rule-target-support';extra={natalRouteIds:ids};
   match=(g)=> (g.lost??g.routes??[]).some(x=>ids.includes(x.routeId));
  }else continue;
  const dependencies=[];
  for(const [j,d] of c.dependencies.entries())if((kind==='rescue-threat'?d.recoveryLosses:d.supportLosses).some(match))dependencies.push({kind:'single',index:j});
  for(const [j,d] of c.pairDependencies.entries())if(d.groups.filter(g=>g.kind===(kind==='rescue-threat'?'recovery':'support')).some(match))dependencies.push({kind:'pair',index:j});
  expectedAlternatives.push({...base,kind,...extra,dependencies});
 }
 assert.deepEqual(alt,expectedAlternatives);
 if(view.status!=='diagnostic')assert.deepEqual(links,[]);
 for(const l of links){const c=compound.candidates.find(x=>x.candidateId===l.candidateId);const d=(l.kind==='single'?c.dependencies:c.pairDependencies)[l.dependencyIndex];const actors=l.kind==='single'?[d.actorId]:d.actorIds;const refs=l.kind==='single'?[...d.supportLosses.flatMap(g=>g.lost),...d.recoveryLosses.flatMap(g=>g.lost)]:d.groups.flatMap(g=>g.routes);assert.equal(l.actualImpact,null);assert.equal(l.necessityConfirmed,null);dependency[l.kind]++;for(const x of l.contacts){const r=view.rows[x.rowIndex];assert.equal(r.evidence.candidateId,l.candidateId);assert.ok(refs.some(q=>q.routeId===r.natalRouteId));for(const i of x.signalIndices){assert.ok(actors.includes(r.evidence.signals[i].actorId));dependency.signals++;}dependency.contacts++;}}
 if(view.status==='out-of-scope'){assert.deepEqual(view.rows,[]);assert.deepEqual(view.domains,{});projection.restricted++;}
 if(packet.status!=='ordinary')continue;
 counts.ordinary++;
 const t=packet.temporal?.knowledge;
 if(t?.temporalStatus!=='diagnostic'||t.scope!=='conditional-temporal-knowledge')continue;
 counts.diagnostic++;
 const index=new Map(packet.routes.map(r=>[key(r),r]));
 const row={birth,target,existing:0,created:0,joint:0};
 const observe=(r,kind)=>{
  counts[kind]++;row[kind]++;
  const old=domainMechanismForRule(r.ruleId),link=old??editorialDomainLink(r.ruleId);
  if(!old)counts.legacyUnmapped++;
  if(!link)counts.expandedUnmapped++;
  const s=rules[r.ruleId]??={existing:0,created:0,joint:0,legacyMapped:!!old,expandedMapped:!!link};s[kind]++;
  if(kind==='existing'){
   const native=index.get(key(r));
   if(native){counts.exactNatalMatches++;assert.deepEqual(native.threat,r.threat);assert.equal(native.state,r.nativeState);}
   else counts.unmatchedNatal++;
   assert.equal(r.effectiveChange,null);
  }else{assert.equal(r.effective,null);assert.ok(r.requiredTransitLayers.length===(kind==='created'?1:r.requiredTransitLayers.length));if(kind==='joint')assert.ok(r.requiredTransitLayers.length>1);}
 };
 for(const l of t.layers){for(const r of l.existingChanges)observe(r,'existing');for(const r of l.newRoutes){assert.deepEqual(r.requiredTransitLayers,[l.layer]);observe(r,'created');}}
 for(const r of t.jointRoutes)observe(r,'joint');
 assert.equal(view.status,'diagnostic');assert.deepEqual(view.unmapped,[]);
 const expected=[...t.layers.flatMap(l=>[...l.existingChanges.map(r=>({kind:'existing',evidence:r,layers:[l.layer]})),...l.newRoutes.map(r=>({kind:'single',evidence:r,layers:r.requiredTransitLayers}))]),...t.jointRoutes.map(r=>({kind:'joint',evidence:r,layers:r.requiredTransitLayers}))];
 assert.deepEqual(view.rows.map(({kind,evidence,layers})=>({kind,evidence,layers})),expected);
 for(const [d,groups] of Object.entries(view.domains))for(const [kind,indices] of Object.entries(groups))for(const i of indices){assert.equal(view.rows[i].kind,kind);assert.ok(view.rows[i].domains.includes(d));projection.domainLinks++;}
 for(const [i,r] of view.rows.entries()){assert.equal(r.actualImpact,null);for(const d of r.domains)assert.ok(view.domains[d][r.kind].includes(i));projection[r.kind]++;}
 projection.rows+=view.rows.length;
 rows.push(row);
}
assert.throws(()=>analyzeTemporalExplanation({policy:DOMAIN_EXPLANATION_VERSION}));
assert.throws(()=>analyzeTemporalExplanation({policy:TEMPORAL_EXPLANATION_VERSION}));
assert.equal(counts.cases,160);assert.ok(counts.diagnostic>0&&counts.existing+counts.created+counts.joint>0);
assert.equal(projection.rows,counts.existing+counts.created+counts.joint);
const summary={counts,rules,projection,dependency,alternatives,limitations:['development-panel-male-convention-only','two-sampled-targets-not-transition-tracking','native-candidates-not-effective-change','no-new-judgment','unmatched-references-reported-not-inferred']};
console.log('V31_TEMPORAL '+JSON.stringify(summary));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'});
