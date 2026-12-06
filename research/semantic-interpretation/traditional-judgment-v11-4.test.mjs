import test from 'node:test';
import assert from 'node:assert/strict';
import {screenFormation,analyzeWholeChartJudgment,WHOLE_CHART_VERSION} from './traditional-judgment-v11-4.mjs';
import {interpretSpecialUsefulRole} from './special-useful-role-v1.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
const actor=(role,position,layer='hidden',roots=[])=>({id:layer+':'+position+':'+role,role,position,layer,hiddenRole:layer==='hidden'?'principal':null,uncontestedRootIds:roots});
const scope=(roles,visible=[],roots=[],pairs=[])=>({status:'diagnostic',actors:[...roles.map((r,i)=>actor(r,['year','month','day','hour'][i])),...visible.map((r,i)=>actor(r,'v'+i,'visible'))],day:{uncontestedRootIds:roots},h7:{dayPairIds:pairs}});
test('pure wealth screen and root/visible opposition contrasts',()=>{
 const x=scope(['wealth','wealth','output','wealth'],['wealth']);
 assert.equal(screenFormation(x).family,'follow-wealth');
 assert.equal(screenFormation({...x,day:{uncontestedRootIds:['root']}}).family,null);
 assert.equal(screenFormation(scope(['wealth','wealth','output','wealth'],['resource'])).family,null);
 assert.equal(screenFormation({...x,h7:{dayPairIds:['pair']}}).family,null);
});
test('peer-led nested candidate and joint resource context',()=>{
 assert.equal(screenFormation(scope(['peer','peer','peer','resource'],['resource'])).family,'follow-prosperity');
 assert.equal(screenFormation(scope(['resource','resource','peer','resource'],['peer'])).family,'follow-strong');
 assert.equal(screenFormation({status:'partial'}).family,null);
});
test('real chart preview, partial and provisional guards',()=>{
 const saju=chartFromReference(['癸卯','乙卯','甲寅','乙亥']);
 const req={saju,birthBasis:'verified-chart',policy:WHOLE_CHART_VERSION};
 const before=JSON.stringify(req),r=analyzeWholeChartJudgment(req);
 assert.equal(JSON.stringify(req),before);
 assert.equal(r.empiricallyValidated,false);
 assert.equal(r.packet.formation.family,'follow-prosperity');
 assert.equal(r.packet.useful.element,'wood');
 assert.deepEqual(r.packet.favorableElements,['water']);
 assert.deepEqual(r.packet.unfavorableElements,['metal']);
 assert.ok(r.ordinaryAlternative);
 assert.deepEqual(analyzeWholeChartJudgment(req),r);
 const partial=analyzeWholeChartJudgment({...req,saju:{pillars:{...saju.pillars,hour:null}}});
 assert.equal(partial.packet.formation.family,null);
 assert.equal(partial.packet.useful,null);
 const provisional=analyzeWholeChartJudgment({...req,birthBasis:'provisional-chart'});
 assert.equal(provisional.packet.formation.family,null);
 assert.equal(provisional.packet.useful,null);
 assert.throws(()=>analyzeWholeChartJudgment({...req,policy:'wrong'}));
});

test('special role policy covers all five elements and families without overlap',()=>{
 const expected={'follow-wealth':'earth','follow-officer-killing':'metal','follow-output':'fire','follow-prosperity':'wood','follow-strong':null};
 for(const [family,element] of Object.entries(expected)){
  assert.equal(interpretSpecialUsefulRole({family,dayElement:'wood'}).useful.element,element);
  for(const dayElement of ['wood','fire','earth','metal','water']){
   const r=interpretSpecialUsefulRole({family,dayElement});
   assert.equal(r.effectiveConfirmed,false);
   const all=[...r.useful.candidateElements,...r.favorableElements,...r.unfavorableElements,...r.conditionalElements];
   assert.equal(all.length,5);assert.equal(new Set(all).size,5);
  }
 }
 assert.equal(interpretSpecialUsefulRole({family:'huaqi',dayElement:'wood'}),null);
});
