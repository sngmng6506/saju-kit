import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeFormationPrompt,decodeFormationPrompt} from '../../src/features/pattern/formation-explanation-prompt.js';
const q={queried:true,onePolarityDecisive:false,bothPolaritiesDecisive:false,adaptiveFirst:false,adaptiveSecondOf:[],countDifference:null,ifEffective:null,ifIneffective:null};
const r=i=>({ref:'R'+i,routeId:'native-route-'+i,roles:{helper:'a'},explicitAssumption:null,selectedRequirement:null,selectedQuery:null,threatRefs:[],nativeQuery:{...q},oppositeObjectiveLiteralObserved:false,restrictionContacts:[],supply:null,opposedObservations:[],detail:null,actualEffect:null,literals:[{effective:true,mandatoryForSatisfaction:false,decisiveBlock:false,unobservedConditionIds:[],opposedObservationIds:[]}]});
test('sparse prompt preserves explicit polarities, observations, missing keys and reference paths across JSON boundary',()=>{
 const rows=Array.from({length:30},(_,i)=>r(i));rows[0].explicitAssumption=false;rows[0].nativeQuery.ifEffective='joint-satisfied';rows[1].opposedObservations=[{condition:'rooted',observation:{truth:false},actualCondition:null}];delete rows[2].nativeQuery.countDifference;
 const brief={summary:{state:'unresolved',actualFormation:null},analysis:{routes:rows,actors:[]},references:[{id:'O1',kind:'structural',path:['analysis','routes',1,'opposedObservations'],required:true},{id:'R0',required:false},{id:'R2',required:false}]};
 const e=encodeFormationPrompt(brief);assert.equal(e.prompt.format,'sparse-records');assert.ok(e.metrics.promptBytes<e.metrics.originalBytes);
 const d=decodeFormationPrompt(JSON.parse(JSON.stringify(e.prompt)));assert.deepEqual(d,brief);assert.equal(d.analysis.routes[0].explicitAssumption,false);assert.equal(Object.hasOwn(d.analysis.routes[2].nativeQuery,'countDifference'),false);assert.equal(d.references[0].path.reduce((v,k)=>v[k],d)[0].observation.truth,false);
 const wrong=structuredClone(e.prompt);wrong.recordDefaults.route.actualEffect=true;assert.throws(()=>decodeFormationPrompt(wrong));
});
test('plain fallback, null analysis, and JSON normalization',()=>{
 const b={summary:{actualFormation:null},analysis:null,references:[],optional:undefined};const e=encodeFormationPrompt(b);assert.equal(e.prompt.format,'plain');assert.deepEqual(decodeFormationPrompt(e.prompt),JSON.parse(JSON.stringify(b)));assert.ok(e.metrics.promptBytes<=e.metrics.wrapperBaselineBytes);
});
