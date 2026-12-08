import test from 'node:test';
import assert from 'node:assert/strict';
import {listFunctionalPatterns,getFunctionalPattern,analyzeFunctionalPatterns,FUNCTIONAL_PATTERNS_VERSION} from 'saju-kit/service';
import {projectFunctionalPatterns} from '../../src/features/auxiliary/functional-patterns-v1.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
import {tenGodForStem} from '../../src/core/natal.js';
import {elementRelation,stemInfo} from '../../src/core/elements.js';
const birthBasis='verified-chart',policy=FUNCTIONAL_PATTERNS_VERSION;
const chart={pillars:{year:{stem:'병',branch:'인',text:'병인'},month:{stem:'경',branch:'신',text:'경신'},day:{stem:'갑',branch:'자',text:'갑자'},hour:{stem:'무',branch:'진',text:'무진'}}};
const row=(r,id)=>r.patterns.find(x=>x.id===id);
const mk=(witnesses=[],scope='selected-ordinary-hypothesis',compoundReview=[])=>({saju:chart,knowledge:{mechanismKnowledge:{scope,witnesses},judgment:{pattern:{candidateIds:['c']}}},bundle:{compoundEvidence:{compoundReview}}});
const w=(ruleId,participants,state='supported',id='w')=>({candidateId:'c',ruleId,witnessId:id,kind:'support',participants:Object.fromEntries(Object.entries(participants).map(([k,id])=>[k,{id}])),structuralState:state,conditions:['test-condition'],source:'test-source',threat:null});
const project=p=>projectFunctionalPatterns(p,{birthBasis,includeNonMatches:true});
test('catalog, source provenance, all mapped edges agree with ten-god directions',()=>{
 const rows=listFunctionalPatterns();assert.equal(rows.length,14);assert.equal(new Set(rows.map(r=>r.id)).size,14);
 for(const r of rows){assert.deepEqual(getFunctionalPattern(r.id),r);assert.ok(r.source.locator);assert.ok(r.unresolved.length);
 const byGod=new Map([...('갑을병정무기경신임계')].map(s=>[tenGodForStem('갑',s),stemInfo(s).element]));
 for(const [a,b,k] of r.edges)for(const g of r.roles[a])for(const h of r.roles[b])assert.deepEqual(elementRelation(byGod.get(g),byGod.get(h)),{type:k,direction:'left-to-right'});
 }
 rows[0].roles[0].length=0;assert.equal(listFunctionalPatterns()[0].roles[0].length,1);assert.equal(getFunctionalPattern('unknown'),null);
});
test('exact native identities, opposed state, wrong bindings and scope',()=>{
 const food=w('killing-food',{helper:'visible:year',target:'visible:month'});
 const bad=w('killing-food',{helper:'visible:hour',target:'visible:month'},'supported','bad');
 const opposite=w('killing-food',{helper:'visible:year',target:'visible:month'},'opposed','opp');
 const r=project(mk([food,bad,opposite]));
 const x=row(r,'food-controls-killing');assert.equal(x.status,'native-route-linked');
 assert.deepEqual(x.witnesses.map(x=>x.routeRefs[0].state),['supported','opposed']);
 assert.deepEqual(x.witnesses[0].participantIds,['visible:year','visible:month']);assert.equal(x.actualFormation,null);
 assert.equal(row(project(mk([food],'special-formation-excluded')),'food-controls-killing').status,'structural-match');
 const partial=mk();partial.saju={pillars:{...chart.pillars,hour:null}};assert.equal(project(partial).status,'partial');
 assert.equal(projectFunctionalPatterns(mk([food]),{birthBasis:'provisional-chart'}).actors.length,0);
});
test('compound binding must keep exact wealth, resource, output and killing identities',()=>{
 const ids={wealth:'visible:hour',resource:'hidden:day:임',food:'visible:year',killing:'visible:month'};
 const a=w('killing-wealth-removes-resource',{helper:ids.wealth,obstacle:ids.resource,food:ids.food,target:ids.killing},'unresolved','a');
 const b=w('killing-wealth',{obstacle:ids.wealth,target:ids.killing},'supported','b');
 const t=w('killing-resource-blocks-food',{obstacle:ids.resource,food:ids.food,target:ids.killing},'supported','t');
 const paths={wealthControlsResource:{from:ids.wealth,to:ids.resource},resourceObstructsOutput:{from:ids.resource,to:ids.food},outputControlsKilling:{from:ids.food,to:ids.killing},wealthGeneratesKilling:{from:ids.wealth,to:ids.killing}};
 const ref=x=>({ruleId:x.ruleId,witnessId:x.witnessId});
 const c={candidateId:'c',motifs:[{id:'killing-wealth-rescue-with-killing-supply',witnesses:[{left:ref(a),right:ref(b),boundThreat:ref(t),paths}]}]};
 assert.equal(row(project(mk([a,b,t],undefined,[c])),'wealth-supplies-insufficient-killing').witnesses.length,1);
 assert.equal(row(project(mk([a,b],undefined,[c])),'wealth-supplies-insufficient-killing').witnesses.length,0);
 assert.equal(row(project(mk([b])),'wealth-supplies-insufficient-killing').status,'structural-match');
});
test('actual natal charts preserve native selected route states and occurrence bindings',()=>{
 let charts=0,reviews=0,linked=0,refs=0,coexistence=0;
 for(let i=0;i<48;i++){
 const birth={y:1965+(i*17)%59,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0};
 const input={birth,birthBasis,policy,includeNonMatches:true};
 const prepared=prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true});
 const r=projectFunctionalPatterns(prepared,input),native=prepared.knowledge.mechanismKnowledge.witnesses;
 assert.equal(r.patterns.length,14);charts++;
 const actors=new Map(r.actors.map(a=>[a.id,a]));
 for(const x of r.patterns){reviews++;linked+=Number(x.status==='native-route-linked');coexistence+=Number(x.coexistence==='structural-match');assert.equal(x.actualFormation,null);
 for(const w of x.witnesses){assert.equal(w.effective,null);assert.equal(new Set(w.participantIds).size,x.roles.length);
 w.participantIds.forEach((id,i)=>assert.ok(x.roles[i].includes(actors.get(id).tenGod)));
 for(const q of w.routeRefs){const n=native.find(n=>n.candidateId===q.candidateId&&n.ruleId===q.ruleId&&n.witnessId===q.witnessId);assert.ok(n);assert.equal(q.state,n.structuralState);assert.deepEqual(q.conditions,n.conditions);refs++;}
 }
 if(r.nativeScope!=='selected-ordinary-hypothesis')assert.equal(x.witnesses.length,0);
 }
 assert.deepEqual(projectFunctionalPatterns(prepared,{...input,includeNonMatches:false}).patterns,r.patterns.filter(x=>x.status!=='not-matched'));
 if(i===0)assert.deepEqual(analyzeFunctionalPatterns(input),r);
 }
 assert.ok(refs>0);console.log('V40_FUNCTIONAL '+JSON.stringify({charts,reviews,linked,refs,coexistence}));
});
