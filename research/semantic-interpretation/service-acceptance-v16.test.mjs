import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeChartService,CHART_SERVICE_VERSION,analyzeHypotheticalChart,HYPOTHETICAL_CHART_VERSION,listDetailConcepts} from 'saju-kit/service';
import {analyzeHourThemeExploration,HOUR_THEME_EXPLORATION_VERSION} from 'saju-kit/hour-exploration';
const birth={y:2000,m:2,d:9},include=['structure','profile','knowledge','education','detailEducation','explanation','relationship','deepReading'];
test('service acceptance: all projections share one chart and traceable evidence',()=>{
 const r=analyzeChartService({birth:{...birth,hh:12,mm:0},birthBasis:'verified-chart',policy:CHART_SERVICE_VERSION,include,detail:'full',kinshipConvention:'classical-female-chart',relationshipTopic:'marriage',topic:'career'});
 assert.deepEqual(Object.keys(r.modules).sort(),[...include].sort());
 assert.equal(r.modules.detailEducation.concepts.length,listDetailConcepts().length);
 const d=r.modules.deepReading,ids=new Set(d.routes.map(x=>x.id));
 assert.equal(ids.size,d.routes.length);
 for(const link of d.recoveryLinks){assert.ok(ids.has(link.recoveryId));if(link.status==='linked')assert.ok(ids.has(link.threatId));}
 assert.equal(d.routes.length,r.modules.knowledge.result.mechanismKnowledge.witnesses.length);
 assert.equal(r.modules.relationship.actualFamily,null);
 assert.equal(r.modules.explanation.actualOutcome,null);
 console.log('SERVICE_BYTES',Buffer.byteLength(JSON.stringify(r)));
});
test('service acceptance: survey to hypothetical chart with nested kinship provenance',()=>{
 const t=analyzeHourThemeExploration({birth,policy:HOUR_THEME_EXPLORATION_VERSION});
 assert.ok(t.questions.length);
 const c=t.candidates[0];
 const h=analyzeHypotheticalChart({birth,candidateId:c.candidateId,policy:HYPOTHETICAL_CHART_VERSION,include,kinshipConvention:'classical-male-chart'});
 assert.equal(h.birthBasis,'hypothetical-chart');
 for(const v of Object.values(h.modules))assert.equal(v.provenance.birthTimeVerified,false);
 for(const s of h.modules.relationship.sources){assert.equal(s.birthBasis,'hypothetical-chart');assert.equal(s.provenance.birthTimeVerified,false);}
 assert.equal(h.modules.explanation.temporal,null);
 assert.equal(h.modules.deepReading.actualOutcome,null);
});
test('service acceptance: provisional chart does not expose definitive reading',()=>{
 const r=analyzeChartService({birth:{...birth,hh:12,mm:0},birthBasis:'provisional-chart',policy:CHART_SERVICE_VERSION,include,kinshipConvention:'classical-male-chart'});
 assert.equal(r.modules.profile.status,'restricted');assert.equal(r.modules.deepReading.pattern,null);
 assert.deepEqual(r.modules.relationship.sources,[]);assert.equal(r.modules.explanation.common,null);
});
