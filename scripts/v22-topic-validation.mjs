import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectFocusedExplanation} from '../src/features/service/focused-explanation-v1.js';
const root='out/v22/';
const manifest=JSON.parse(readFileSync(root+'manifest.json'));
const topics=[['overview'],['wealth'],['career'],['relationships'],['shinsal'],['lifeStages'],['kinship'],['methods'],['wealth','career'],['overview','wealth','career','social','relationships','disposition','learning','shinsal','lifeStages','kinship','methods']];
const result={charts:0,projections:0,coreChecks:0,topics:{},overviewBaseline:0,overviewFocused:0,original:0,nonrestricted:{original:0,focused:0,cases:0}};
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
for(const c of manifest.cases){
 const p=JSON.parse(readFileSync(root+c.id+'.v21.json')),f=JSON.parse(readFileSync(root+c.id+'.focused.json')),b=JSON.parse(readFileSync(root+c.id+'.v12.json'));
 result.charts++;result.original+=bytes(p);result.overviewBaseline+=bytes(b);result.overviewFocused+=bytes(f);
 if(p.status!=='restricted'){result.nonrestricted.original+=bytes(p);result.nonrestricted.focused+=bytes(f);result.nonrestricted.cases++;}
 for(const ts of topics){
  const a=projectFocusedExplanation(p,ts,f.pillars);result.projections++;
  for(const [k,v] of Object.entries(a.core)){assert.deepEqual(v,p[k]);result.coreChecks++;}
  assert.equal(a.status,p.status);assert.equal(a.selectionAuthority,false);
  if(p.methodReview){assert.equal(a.methods.scenarios.length,p.methodReview.scenarios.length);assert.deepEqual(a.methods.selectionGate,p.methodReview.selectionGate);
   for(let i=0;i<a.methods.scenarios.length;i++){const x=a.methods.scenarios[i],y=p.methodReview.scenarios[i];assert.deepEqual(x.reviewDependencies,y.reviewDependencies);assert.deepEqual(x.possibleSupplyContacts,y.possibleSupplyContacts);for(const e of x.elements)assert.deepEqual(e,y.elements.find(z=>z.element===e.element));}
  }
  if(p.temporal){assert.deepEqual(a.temporal.knowledge,p.temporal.knowledge);assert.deepEqual(a.temporal.arrivalRoles,p.temporal.arrivalRoles);}
  if(a.auxiliary?.shinsal){const ids=new Set(a.auxiliary.shinsal.rules.map(r=>r.key));for(const o of a.auxiliary.shinsal.observations)assert.ok(ids.has(o.ruleKey));for(const g of a.temporal?.starGroups??[])assert.ok(g.ruleKeys.every(k=>ids.has(k)));}
  const key=ts.join('+'),v=result.topics[key]??{original:0,focused:0,cases:0};v.original+=bytes(p);v.focused+=bytes(a);v.cases++;result.topics[key]=v;
 }
}
console.log('V22_FINAL '+JSON.stringify(result));
