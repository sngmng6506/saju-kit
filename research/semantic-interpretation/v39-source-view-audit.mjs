import assert from 'node:assert/strict';
import {observeSourceViews} from './source-view-audit-v1.mjs';
const counts={charts:0,restricted:0,views:0,patternReviews:0,witnesses:0,climateRows:0,formationHypotheses:0,clauses:0,comparisons:0,shared:0};
for(let i=0;i<60;i++){
 const birth={y:1963+(i*17)%59,m:1+(i*7)%12,d:2+(i*11)%25,hh:(i*5+3)%23,mm:(i*13+7)%60};
 const r=observeSourceViews({birth,birthBasis:'verified-chart'});
 assert.equal(r.selectionAuthority,false);assert.equal(r.views.length,5);
 assert.ok(r.views.every(v=>v.selectionAuthority===false));
 const [p,c,d,s,m]=r.views;
 assert.equal(m.evidence,null);assert.equal(d.sources.length,0);assert.equal(s.evidence.clauses.length,25);
 assert.equal(new Set(s.evidence.clauses.map(c=>c.id)).size,25);
 assert.ok(s.evidence.clauses.every(c=>c.actualEffectRule===false));
 counts.patternReviews+=p.evidence.reviews.length;counts.witnesses+=p.evidence.reviews.flatMap(q=>q.rules.flatMap(r=>r.witnessIds)).length;
 counts.climateRows+=Number(c.evidence.sourceProfile!==null);counts.formationHypotheses+=d.evidence.hypotheses.length;counts.clauses+=s.evidence.clauses.length;
 for(const q of r.comparisons){assert.deepEqual(q.sharedBalanceClimate,q.balanceCandidates.filter(e=>q.climateBaselineElements.includes(e)));assert.equal(q.selection,null);counts.comparisons++;counts.shared+=Number(q.sharedBalanceClimate.length>0);}
 counts.charts++;counts.views+=r.views.length;
 const x=observeSourceViews({birth,birthBasis:'provisional-chart'});assert.equal(x.scope,'restricted');assert.deepEqual(x.views,[]);counts.restricted++;
}
const partial=observeSourceViews({birth:{y:1991,m:7,d:12},birthBasis:'verified-chart'});assert.equal(partial.scope,'restricted');
console.log('V39_SOURCE_VIEWS '+JSON.stringify(counts));
