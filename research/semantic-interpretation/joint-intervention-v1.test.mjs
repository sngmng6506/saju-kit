import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {observeJointOutcome} from '../../src/features/pattern/outcome-joint.js';
import {projectJointInterventions as run} from './joint-intervention-v1.mjs';
const ref=(ruleId,witnessId)=>({ruleId,witnessId});
const edge=(from,to,kind='control')=>({from,to,kind});
function synthetic(second){
 const review={candidateId:'c',status:'diagnostic',rules:[{id:'s',kind:'support',witnesses:[{id:'s',edges:[]}]},{id:'d',kind:'damage',witnesses:[{id:'a',edges:[edge('x','a')]},{id:'b',edges:[edge('x','b')]}]},{id:'r',kind:'rescue',threatRuleId:'d',witnesses:[{id:'a',roles:{helper:'h'},edges:[edge('h','x'),edge('x','a')],threatWitnessId:'a'},{id:'b',roles:{helper:'h'},edges:[...second,edge('x','b')],threatWitnessId:'b'}]}]};
 const mechanism={candidateId:'c',status:'diagnostic',routes:review.rules.flatMap(q=>q.witnesses.map(w=>({...ref(q.id,w.id),kind:q.kind,status:'supported',effective:null})))};
 const compound={candidateId:'c',status:'diagnostic',violations:[],threatCoverage:['a','b'].map(id=>({threat:ref('d',id),alternatives:[ref('r',id)],coverage:'structural-route-observed'})),rescueInteractions:[],rescueCollateral:[],rescueAlternatives:[]};
 const sample=observeJointOutcome(review,mechanism,compound,true).search.observed.allocationReview.samples[0];return {review,sample};
}
test('same, mixed and distinct outgoing actions remain separate from inherited pressure',()=>{
 for(const [edges,label] of [[[edge('h','x')],'same-outgoing-actions'],[[edge('h','x'),edge('h','b','generate')],'mixed-outgoing-actions'],[[edge('h','b')],'no-common-outgoing-action']]){
  const {review,sample}=synthetic(edges),before=JSON.stringify([review,sample]),o=run(review,sample);
  assert.equal(o.groups[0].classification,label);assert.equal(o.competitionConfirmed,null);assert.equal(JSON.stringify([review,sample]),before);
  assert.ok(o.contacts.every(c=>JSON.parse(c.action)[1]!=='x'));
  if(label==='same-outgoing-actions')assert.ok(o.contacts.every(c=>c.classification==='shared-intervention-contact'));
 }
});
for(const birth of [{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}])test('native allocation projection '+JSON.stringify(birth),()=>{
 const totals={samples:0,multi:0,same:0,mixed:0,distinct:0,sharedContacts:0,distinctContacts:0};
 for(const hh of [null,...Array.from({length:12},(_,i)=>i*2)]){
  const saju=getSaju(hh===null?birth:{...birth,hh,mm:0});const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),before=JSON.stringify(r);
  for(const c of r.efficacyReview.mechanismReview.candidates){const j=c.joint,review=r.reviews.find(q=>q.candidateId===c.candidateId);
   for(const mode of ['observed','supportedOnly'])for(const sample of j.search?.[mode]?.allocationReview.samples??[]){
    const o=run(review,sample);assert.equal(o.netEffectConfirmed,null);assert.equal(o.selectionAuthority,false);totals.samples++;
    if(j.threats.length<2)continue;totals.multi++;
    for(const g of o.groups){if(g.classification==='same-outgoing-actions')totals.same++;if(g.classification==='mixed-outgoing-actions')totals.mixed++;if(g.classification==='no-common-outgoing-action')totals.distinct++;}
    for(const x of o.contacts)totals[x.classification==='shared-intervention-contact'?'sharedContacts':'distinctContacts']++;
   }
  }assert.equal(JSON.stringify(r),before);
 }console.log(JSON.stringify(totals));
});
