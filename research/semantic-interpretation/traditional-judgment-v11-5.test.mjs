import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDomainJudgments,analyzeDomainJudgment,DOMAIN_JUDGMENT_VERSION} from './traditional-judgment-v11-5.mjs';
import {analyzeWholeChartJudgment,WHOLE_CHART_VERSION} from './traditional-judgment-v11-4.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
const actor=(id,tenGod,stance)=>({id,tenGod,element:'wood',stance,evidence:[{candidateId:'p',purpose:'purpose',reference:id,stance},{candidateId:'other',purpose:'alternative',reference:id,stance:'adverse'}]});
const ordinary={status:'interpreted',packet:{formation:{ordinaryApplicability:'assumed'},pattern:{candidateIds:['p']},specialInterpretation:null}};
test('same ten god can contribute different roles; alternatives stay separate',()=>{
 const roles=[actor('a','정재','support'),actor('b','정재','adverse'),actor('c','정인','preferred')];
 const d=projectDomainJudgments(ordinary,roles);
 assert.equal(Object.keys(d).length,6);
 assert.equal(d.wealth.status,'mixed-roles');
 assert.equal(d.wealth.actors.length,2);
 assert.equal(d.learning.status,'support-roles');
 assert.ok(d.wealth.actors.every(a=>a.evidence.length===1&&a.evidence[0].candidateId==='p'));
 assert.ok(Object.values(d).every(a=>a.actualOutcome===null));
});
test('special judgment overrides ordinary actor stance, not actor identity',()=>{
 const result={status:'special-preferred',packet:{formation:{ordinaryApplicability:'alternative-only'},pattern:null,specialInterpretation:{roles:[{role:'wealth',stance:'useful',actorIds:['a']}]}}};
 const d=projectDomainJudgments(result,[actor('a','정재','adverse')]);
 assert.equal(d.wealth.actors[0].stance,'preferred');
 assert.equal(d.wealth.scope,'special-formation-hypothesis');
 assert.equal(d.wealth.actors[0].evidence[0].purpose,'conditional-formation-maintenance');
});
test('unresolved and incomplete inputs do not invent positive domain judgments',()=>{
 const roles=[actor('a','정재','preferred')];
 const d=projectDomainJudgments({...ordinary,packet:{...ordinary.packet,pattern:null}},roles);
 assert.equal(d.wealth.status,'observed-unresolved');
 for(const status of ['partial','unavailable'])assert.deepEqual(projectDomainJudgments({...ordinary,status},roles),{});
});
test('whole-chart output parity, immutability and actual chart scope',()=>{
 const saju=chartFromReference(['庚寅','乙酉','甲子','戊辰']);
 const req={saju,birthBasis:'verified-chart',policy:DOMAIN_JUDGMENT_VERSION},before=JSON.stringify(req);
 const r=analyzeDomainJudgment(req),old=analyzeWholeChartJudgment({...req,policy:WHOLE_CHART_VERSION});
 assert.deepEqual(r.packet,old.packet);
 assert.equal(JSON.stringify(req),before);
 assert.equal(Object.keys(r.domains).length,6);
 assert.deepEqual(analyzeDomainJudgment({...req,saju:{pillars:{...saju.pillars,hour:null}}}).domains,{});
 assert.deepEqual(analyzeDomainJudgment({...req,birthBasis:'provisional-chart'}).domains,{});
 assert.throws(()=>analyzeDomainJudgment({...req,policy:'wrong'}));
});
