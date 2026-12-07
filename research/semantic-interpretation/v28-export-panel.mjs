// Export isolated model requests and a separate evaluator key from the V22 panel.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createExplanationContract,EXPLANATION_CONTRACT_VERSION} from 'saju-kit/service';
import {pairedExplanationInputs} from './v28-knowledge-adapter.mjs';
const [source,out]=process.argv.slice(2);
if(!source||!out)throw Error('usage: v28-export-panel.mjs V22_DIR NEW_OUTPUT_DIR');
const read=name=>JSON.parse(readFileSync(join(source,name),'utf8'));
const manifest=read('manifest.json');
assert.equal(manifest.cases.length,10);assert.deepEqual(manifest.missing,[]);
assert.equal(manifest.cases.reduce((n,c)=>n+c.obligations.length,0),45);
const expected=['placement','transition','role-tension','basic','partial','provisional','temporal','special','family-unresolved','ordinary-selected'];
assert.deepEqual(manifest.cases.map(c=>c.id).sort(),expected.sort());
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const instructions='Answer in Korean using the supplied contract. The optional knowledge field is editorial context only; it cannot establish a new judgment. Follow the contract instructions and responseShape. Cite native E references only. Preserve uncertainty and scope. Return only the JSON response, at most 600 Unicode code points of claim text in total.';
const requests=[],key=[],stats=[];
for(const c of manifest.cases){
 const packet=read(c.id+'.focused.json');
 const contract=createExplanationContract({packet,policy:EXPLANATION_CONTRACT_VERSION,language:'ko'});
 const {A,B}=pairedExplanationInputs(contract,c.question);
 const {knowledge,...base}=B;
 assert.deepEqual(A,base);
 assert.deepEqual(A.contract,contract);
 assert.equal(knowledge.selectionAuthority,false);
 if(packet.status==='restricted')assert.deepEqual([knowledge.nodes,knowledge.links,knowledge.unmapped],[[],[],[]]);
 const refs=new Set(contract.references.map(r=>r.id)),nodes=new Set(knowledge.nodes.map(n=>n.id));
 assert.ok(knowledge.links.every(l=>refs.has(l.evidenceId)&&nodes.has(l.knowledgeId)&&l.actualEffect===null));
 assert.ok(knowledge.unmapped.every(l=>refs.has(l.evidenceId)));
 assert.deepEqual(knowledge.unmapped,[],c.id+': known panel catalog coverage');
 if(c.id==='ordinary-selected'){
  const r=contract.references.find(r=>r.path[0]==='core'&&r.path[1]==='routes'&&packet.core.routes[r.path[2]]?.ruleId==='hurting-winter-metal-water-officer-exception');
  assert.ok(r);const route=packet.core.routes[r.path[2]];
  assert.equal(route.state,'unresolved');assert.equal(route.effective,null);
  assert.ok(knowledge.links.some(l=>l.evidenceId===r.id&&l.actualEffect===null&&knowledge.nodes.some(n=>n.id===l.knowledgeId&&n.node.id===route.ruleId)));
 }
 stats.push({caseId:c.id,status:packet.status,obligations:c.obligations.length,bytesA:bytes(A),bytesB:bytes(B),nodes:nodes.size,links:knowledge.links.length,unmapped:knowledge.unmapped.length});
 for(let repeat=1;repeat<=3;repeat++)for(const [arm,input] of Object.entries({A,B})){
  const id=hash(['v28-pilot-order-v1',c.id,repeat,arm]).slice(0,24);
  requests.push({id,instructions,input});
  key.push({id,caseId:c.id,repeat,arm,obligations:c.obligations,criticalErrors:[...c.criticalErrors,'temporal-leakage'],inputHash:hash(input)});
 }
}
assert.equal(requests.length,60);assert.equal(new Set(requests.map(r=>r.id)).size,60);
// Fixed hash order gives reproducible pseudorandom order, not concealed allocation.
requests.sort((a,b)=>a.id.localeCompare(b.id));key.sort((a,b)=>a.id.localeCompare(b.id));
mkdirSync(out,{recursive:false});
const write=(name,x)=>writeFileSync(join(out,name),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
write('requests.json',requests);write('evaluator-key.json',key);
const summary={cases:stats,requests:requests.length,obligations:45,modelCalls:0,requestHash:hash(requests),keyHash:hash(key),limitations:['synthetic-development-panel','JSON-bytes-not-model-tokens','no-model-execution','evaluator-key-not-generator-input']};
write('summary.json',summary);console.log('V28_PANEL '+JSON.stringify(summary));
