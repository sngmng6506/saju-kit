import assert from 'node:assert/strict';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';
import {analyzeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';
import {observeGroundedSupply} from '../../src/features/pattern/outcome-grounded-supply.js';
import {observeClashResidualContext} from '../../src/features/pattern/outcome-clash-residual.js';

// Source-shaped structural inputs, not authenticated historical birth charts.
// One-hour variants isolate the competition observation, not actual relief.
const hours=[null,'갑자','을축','병인','정묘','무진','기사','경오','신미','임신','계유','갑술','을해'];
const rows=[];
for(const hour of hours){
 const ps=['갑자','경오','기축',hour];
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))};
 const stemForce=analyzeStemForceEvidence({saju});
 const prior={completeHour:hour!==null,stemForce,relativeForce:observeRelativeForce(stemForce)};
 const f=analyzeFormationEvidence({saju}),r=observeRootContext(prior,f),s=observeGroundedSupply(prior,r),c=observeClashResidualContext(prior,f,r,s);
 assert.equal(c.status,hour?'diagnostic':'partial');
 assert.equal(c.effective,null);assert.equal(c.selectionAuthority,false);
 const clash=c.clashes.find(x=>x.clashId==='branch.clash:year-month');
 const relief=clash.alternatives.find(x=>x.formationId==='branch.sixHarmony:year-day');
 assert.ok(relief);assert.equal(relief.reliefConfirmed,null);
 const pairs=f.formations.filter(x=>x.layer==='branch'&&['cardinal-three-pair','noncardinal-three-pair'].includes(x.classification));
 // Match existing competition topology, with incomplete triples kept
 // in a separate review-only inventory. Same-position overlaps do not count.
 const competitors=pairs.filter(x=>x.positions.some(p=>relief.positions.includes(p))&&x.positions.some(p=>!relief.positions.includes(p)));
 assert.ok(competitors.every(x=>!x.flags.structurallyComplete&&x.transformationConfirmed===null&&!relief.competingFormationIds.includes(x.id)));
 rows.push({hour,original:relief.hypothesis,completeCompetitors:relief.competingFormationIds,partialTripleContacts:competitors.map(x=>({id:x.id,classification:x.classification,target:x.target,sharedPositions:x.positions.filter(p=>relief.positions.includes(p)),transformationConfirmed:null})),reliefConfirmed:null});
}
assert.equal(rows.find(x=>x.hour==='기사').partialTripleContacts[0].classification,'noncardinal-three-pair');
assert.equal(rows.find(x=>x.hour==='계유').partialTripleContacts[0].classification,'cardinal-three-pair');
assert.equal(rows.find(x=>x.hour==='갑술').partialTripleContacts.length,0);
console.log(JSON.stringify(rows,null,2));
