import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFormationStatementContract,validateFormationStatements,renderFormationStatementsKo} from '../../src/features/pattern/formation-explanation-statements.js';
const ref=(id,kind,required=true)=>({id,kind,required});
const brief={summary:{state:'modeled-conditions-unresolved',modeled:null,completeHour:true,missingLayers:[],selection:{balance:{direction:'strong'}},actualFormation:null},coverage:{totalRoutes:1,omittedDetailRoutes:1,unavailableDetailRoutes:0},references:[ref('scope','limitation'),ref('limits','limitation'),ref('native','judgment'),ref('coverage','limitation'),ref('selected','conditional'),ref('R1','conditional'),ref('O1','structural')],analysis:{selected:{state:'joint-only-obstruction',minimalConflicts:[['balance','climate']],conflictSearchComplete:true,roleConflicts:[]},routes:[{ref:'R1',explicitAssumption:null,nativeRequirement:'required-ineffective',selectedRequirement:'no-modeled-formation',reasons:[],opposedObservations:[{condition:'resource-rooted'}],nativeQuery:{ifEffective:'joint-excluded',ifIneffective:'unresolved'},selectedQuery:null}]}};
test('typed statements preserve polarity, scope, observation and actual-null boundaries',()=>{
 const c=buildFormationStatementContract(brief),r={summary:c.summary,limitationsAcknowledged:true,statements:c.facts.map(f=>({id:f.id,assertion:f.assertion}))};
 assert.equal(validateFormationStatements(c,r).valid,true);assert.equal(renderFormationStatementsKo(c,r).sentences.length,c.facts.length);
 for(const [id,changes] of [['R1-native',{effective:true}],['R1-native',{scope:'selected'}],['R1-native',{actualEffect:false}],['O1-1',{truth:true}],['conflict-1',{objectiveIds:['balance']}],['selected',{state:'jointly-possible'}]]){
 const x={...r,statements:r.statements.map(s=>s.id===id?{...s,assertion:{...s.assertion,...changes}}:s)};
 assert.equal(validateFormationStatements(c,x).valid,false);assert.deepEqual(renderFormationStatementsKo(c,x).sentences,[]);
 }
 assert.ok(validateFormationStatements(c,{...r,statements:r.statements.filter(s=>s.id!=='O1-1')}).missingRequired.includes('O1-1'));
 const s=renderFormationStatementsKo(c,r).sentences.find(x=>x.id==='R1-native');assert.ok(s.text.includes('무효')&&s.text.includes('미확정'));
});
test('restricted result has limitation facts only and rejects fabricated conclusions',()=>{
 const b={...brief,summary:{...brief.summary,state:'restricted'},analysis:null,references:brief.references.slice(0,2)},c=buildFormationStatementContract(b),r={summary:c.summary,limitationsAcknowledged:true,statements:c.facts.map(f=>({id:f.id,assertion:f.assertion}))};
 assert.ok(c.facts.every(f=>f.kind==='limitation'));assert.equal(validateFormationStatements(c,r).valid,true);
 assert.equal(validateFormationStatements(c,{...r,statements:[...r.statements,{id:'native',assertion:{}}]}).valid,false);
 assert.equal(validateFormationStatements(c,{...r,statements:[...r.statements,r.statements[0]]}).valid,false);
});
