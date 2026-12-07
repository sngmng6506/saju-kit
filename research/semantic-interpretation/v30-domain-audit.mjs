// Research-only domain coverage audit; no new judgment or domain assignment.
import assert from 'node:assert/strict';
import {projectDomainCompound} from './v30-domain-compound.mjs';
import {analyzeDomainExplanation,DOMAIN_EXPLANATION_VERSION,analyzeCompoundExplanation,COMPOUND_EXPLANATION_VERSION} from 'saju-kit/service';
import {interpretDomainRoute} from './v30-domain-context.mjs';
import {proposedDomainLink,proposedRuleIds} from './v30-domain-proposals.mjs';
import {writeFileSync} from 'node:fs';
import {getSaju,getDayPillar,hourPillar} from '../../src/core/calendar.js';
import {pillarFromIndex} from '../../src/core/ganji.js';
import {listMechanismRules} from '../../src/features/interpretation/mechanism-knowledge-v1.js';
import {domainMechanismForRule} from '../../src/features/interpretation/domain-mechanisms-v1.js';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION} from 'saju-kit/service';
const positions=['year','month','day','hour'];
function realize(ps){
 for(let y=1900;y<=2100;y++){
  if(![y-1,y].some(z=>pillarFromIndex(z-1984).text===ps[0]))continue;
  for(let m=1;m<=12;m++)for(let d=1;d<=new Date(Date.UTC(y,m,0)).getUTCDate();d++){
   if(getDayPillar({y,m,d}).text!==ps[2])continue;
   for(let hh=0;hh<=22;hh+=2){if(hourPillar(ps[2][0],hh).text!==ps[3])continue;const birth={y,m,d,hh,mm:0};
    let s;try{s=getSaju(birth);}catch(e){if(['clock-policy-open','time-required'].includes(e.code))continue;throw e;}
    if(positions.every((p,i)=>s.pillars[p]?.text===ps[i]))return birth;
   }
  }
 }
 return null;
}
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const cases=[
 {id:'placement',birth:realize(['계유','신유','기묘','을해']),sourceFixture:'zp-3750-10'},
 {id:'transition',birth:realize(['신묘','신묘','계유','기미']),sourceFixture:'zp-3750-06'},
 {id:'role-tension',birth:realize(['기유','병자','갑신','경오'])},
 {id:'basic',birth},
 {id:'partial',birth:{y:2000,m:2,d:9}},
 {id:'provisional',birth,birthBasis:'provisional-chart'},
 {id:'temporal',birth,target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'}
];
function packet(c){const {id,sourceFixture,...input}=c;return analyzeInterpretationSynthesisService({birthBasis:'verified-chart',...input,policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});}
const missing=new Set(['special','family-unresolved','ordinary']);
outer:for(const m of [1,3,5,7,9,11,2,4,6,8,10,12])for(const hh of [2,14,8,20])for(const d of [15,3,24]){
 const c={birth:{y:2000,m,d,hh,mm:0}},p=packet(c);
 if(missing.has(p.status)){cases.push({...c,id:p.status==='ordinary'?'ordinary-selected':p.status});missing.delete(p.status);}
 if(!missing.size)break outer;
}

assert.deepEqual([...missing],[]);
assert.equal(cases.length,10);
const panel=cases.map(c=>({...c,panel:'targeted'}));
for(const y of [1980,1990,2000,2010,2020])for(const m of Array.from({length:12},(_,i)=>i+1))for(const hh of [0,6,12,18])panel.push({id:[y,m,hh].join('-'),panel:'calendar',birth:{y,m,d:15,hh,mm:0}});

const catalog=listMechanismRules().map(x=>x.ruleId);
const mapped=catalog.filter(id=>domainMechanismForRule(id)),unmappedCatalog=catalog.filter(id=>!domainMechanismForRule(id));
assert.equal(new Set(catalog).size,catalog.length);
const stats=new Map(),statuses={},counts={ordinary:0,routes:0,unmappedRoutes:0,chartsWithUnmapped:0,unknownRoutes:0};
assert.throws(()=>analyzeDomainExplanation({birth,birthBasis:'verified-chart',policy:COMPOUND_EXPLANATION_VERSION}),e=>e.code==='domain-explanation-policy');
const rows=[];
const compoundCounts={charts:0,dependencyLinks:0,pairLinks:0,planLinks:0};
const context={rows:0,states:{},kinds:{},conditionsPreserved:0,threatsPreserved:0};
for(const c of panel){
 const {id,sourceFixture,panel:panelName,...input}=c;
 const envelope=analyzeCompoundExplanation({birthBasis:'verified-chart',...input,policy:COMPOUND_EXPLANATION_VERSION});
 const result=analyzeDomainExplanation({birthBasis:'verified-chart',...input,policy:DOMAIN_EXPLANATION_VERSION});
 assert.equal(result.version,DOMAIN_EXPLANATION_VERSION);assert.deepEqual(result.packet,envelope.packet);assert.deepEqual(result.compound,envelope.compound);assert.deepEqual(result.domainContext,projectDomainCompound(envelope));
 const p=result.packet,view=result.domainContext;
 assert.equal(view.status,p.status==='ordinary'?'diagnostic':'out-of-scope');
 assert.equal(view.candidates.length,envelope.compound.candidates.length);
 if(view.candidates.length)compoundCounts.charts++;
 for(const v of view.candidates){const native=envelope.compound.candidates.find(x=>x.candidateId===v.candidateId);for(const d of Object.values(v.domains)){for(const i of d.dependencies)assert.ok(native.dependencies[i]);for(const i of d.pairDependencies)assert.ok(native.pairDependencies[i]);for(const i of d.observedPlans)assert.ok(native.allocation.observed.frontier[i]);for(const i of d.supportedPlans)assert.ok(native.allocation.supportedOnly.frontier[i]);compoundCounts.dependencyLinks+=d.dependencies.length;compoundCounts.pairLinks+=d.pairDependencies.length;compoundCounts.planLinks+=d.observedPlans.length+d.supportedPlans.length;}}
 statuses[p.status]=(statuses[p.status]??0)+1;
 if(p.status!=='ordinary')continue;
 counts.ordinary++;let unmapped=0;const seen=new Set(),selected=new Set(p.units.map(u=>u.candidateId));
 for(const r of p.routes.filter(r=>selected.has(r.candidateId))){
  counts.routes++;
  const view=interpretDomainRoute(r);
  assert.ok(view);assert.equal(view.routeId,r.id);assert.equal(view.candidateId,r.candidateId);assert.equal(view.ruleId,r.ruleId);assert.equal(view.state,r.state);assert.equal(view.kind,r.kind);assert.equal(view.effective,null);assert.equal(view.actualOutcome,null);assert.deepEqual(view.conditions,r.conditions);assert.deepEqual(view.threat,r.threat);assert.deepEqual(view.source,r.source);
  context.rows++;context.conditionsPreserved++;context.threatsPreserved++;context.states[r.state]=(context.states[r.state]??0)+1;context.kinds[r.kind]=(context.kinds[r.kind]??0)+1;
  const id=r.ruleId,known=catalog.includes(id),mapping=domainMechanismForRule(id);
  if(!known)counts.unknownRoutes++;
  if(!mapping){counts.unmappedRoutes++;unmapped++;}
  const s=stats.get(id)??{ruleId:id,known,domains:mapping?.domains??[],rows:0,charts:0,states:{},kinds:{}};
  s.rows++;s.states[r.state]=(s.states[r.state]??0)+1;s.kinds[r.kind]=(s.kinds[r.kind]??0)+1;
  if(!seen.has(id)){s.charts++;seen.add(id);}
  stats.set(id,s);
 }
 if(unmapped)counts.chartsWithUnmapped++;
 rows.push({id:c.id,panel:c.panel,unmapped,observedRules:[...seen].sort()});
}
assert.equal(panel.length,250);assert.ok(counts.routes>0);
const summary={catalog:catalog.length,mapped:mapped.length,unmappedCatalog,statuses,counts,rules:[...stats.values()].sort((a,b)=>b.rows-a.rows||a.ruleId.localeCompare(b.ruleId)),limitations:['editorial-domain-coverage-not-correctness','selected-ordinary-only','development-panel-not-population','unknown-rules-separate','no-new-assignment']};
for(const id of proposedRuleIds){assert.ok(catalog.includes(id));assert.equal(domainMechanismForRule(id),null);const link=proposedDomainLink(id);assert.ok(link.domains.length&&link.domains.every(d=>['wealth','career','social','relationships','disposition','learning'].includes(d)));}
assert.deepEqual([...proposedRuleIds].sort(),[...unmappedCatalog].sort());
const recovered=summary.rules.filter(r=>proposedDomainLink(r.ruleId)).reduce((n,r)=>n+r.rows,0);
assert.equal(recovered,counts.unmappedRoutes-counts.unknownRoutes);
summary.proposal={rules:proposedRuleIds.length,recoveredRows:recovered,remainingUnmapped:counts.unmappedRoutes-recovered,projectedMappedRows:counts.routes-counts.unmappedRoutes+recovered,scope:'research-editorial-proposal-only'};
assert.equal(context.rows,counts.routes);
summary.context=context;
summary.compound=compoundCounts;
assert.ok(compoundCounts.dependencyLinks>0&&compoundCounts.pairLinks>0&&compoundCounts.planLinks>0);
console.log('V30_DOMAIN '+JSON.stringify(summary));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'});
