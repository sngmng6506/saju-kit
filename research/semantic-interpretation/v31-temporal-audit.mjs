// V31 research: audit existing temporal evidence without modifying judgment.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {analyzeDomainExplanation,DOMAIN_EXPLANATION_VERSION} from 'saju-kit/service';
import {domainMechanismForRule} from '../../src/features/interpretation/domain-mechanisms-v1.js';
import {editorialDomainLink} from '../../src/features/interpretation/domain-editorial-links-v1.js';
const counts={cases:0,ordinary:0,diagnostic:0,existing:0,created:0,joint:0,legacyUnmapped:0,expandedUnmapped:0,exactNatalMatches:0,unmatchedNatal:0};
const rules={},rows=[];
const key=r=>JSON.stringify([r.candidateId,r.ruleId,r.witnessId]);
for(const y of [1980,1990,2000,2010,2020])for(const m of [1,4,7,10])for(const hh of [0,6,12,18])for(const targetYear of [2026,2036]){
 const birth={y,m,d:15,hh,mm:0},target={y:targetYear,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
 const {packet,domainContext}=analyzeDomainExplanation({birth,target,gender:'남',birthBasis:'verified-chart',policy:DOMAIN_EXPLANATION_VERSION});
 counts.cases++;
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
 rows.push(row);
}
assert.equal(counts.cases,160);assert.ok(counts.diagnostic>0&&counts.existing+counts.created+counts.joint>0);
const summary={counts,rules,limitations:['development-panel-male-convention-only','two-sampled-targets-not-transition-tracking','native-candidates-not-effective-change','no-new-judgment','unmatched-references-reported-not-inferred']};
console.log('V31_TEMPORAL '+JSON.stringify(summary));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'});
