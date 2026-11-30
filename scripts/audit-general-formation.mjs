import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewGeneralFormation} from './lib/general-formation-review.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const old=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const challenge=read('transformation-source-challenge-v1.json').cases;
const data=[...old.filter(c=>['day-master','day-master-transformation'].includes(c.scope)&&c.sourceLabels.transformation!==null).map(c=>({id:c.id,pillars:c.pillars,occurrenceIds:['stem.combine:'+c.positions.join('-')],sourceFormation:c.sourceLabels.transformation==='true-transformation'?'formed':c.sourceLabels.transformation==='not-transformed'?'not-formed':null,partition:'earlier-exposed'})),...challenge.map(c=>({...c,partition:'challenge-now-exposed'}))];
const rows=data.map(c=>{
 const r=reviewGeneralFormation(chartFromText(c.pillars)),candidates=c.occurrenceIds.map(id=>{const q=r.candidates.find(x=>x.candidateId===id);if(!q)throw Error('missing '+id);return {id,state:q.formationState,conditional:q.conditionalFormation,caveat:q.completenessCaveatState};});
 const predicted=candidates.some(c=>c.conditional==='formed')?'formed':null;
 return {id:c.id,partition:c.partition,label:c.sourceFormation,predicted,outcome:c.sourceFormation===null?'unlabelled':predicted===null?'abstained':predicted===c.sourceFormation?'agreed':'disagreed',candidates};
});
console.log(JSON.stringify({version:'general-formation-audit-v1',rows,accuracy:null,independentAdjudication:false,selectionAuthority:false},null,2));
