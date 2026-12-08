import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeAuxiliaryCycles,AUXILIARY_CYCLES_VERSION,analyzeNayinTaiyuan,NAYIN_TAIYUAN_VERSION,analyzeMinggongShengong,MINGGONG_SHENGONG_VERSION,analyzeMinorLuck,MINOR_LUCK_VERSION,analyzeMultiGongmang,MULTI_GONGMANG_VERSION} from 'saju-kit/service';
import {getSaju} from '../../src/core/calendar.js';
import {lifeStage} from '../../src/core/root-dynamics.js';
import {analyzeShinsalKnowledge,SHINSAL_KNOWLEDGE_VERSION} from '../../src/features/auxiliary/shinsal-knowledge-v1.js';
import {analyzeLifeStageMatrix,LIFE_STAGE_MATRIX_VERSION} from '../../src/features/auxiliary/life-stage-matrix-v1.js';
const options={policy:AUXILIARY_CYCLES_VERSION,birthBasis:'verified-chart',age:37,gender:'남',target:{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}};
const resolve=(root,path)=>path.reduce((a,k)=>a[k],root);
function check(r,input){
 const saju=getSaju(input.birth),p=saju.pillars,m=r.modules;
 for(const [k,fn,policy] of [
 ['nayinTaiyuan',analyzeNayinTaiyuan,NAYIN_TAIYUAN_VERSION],['minggongShengong',analyzeMinggongShengong,MINGGONG_SHENGONG_VERSION],['gongmang',analyzeMultiGongmang,MULTI_GONGMANG_VERSION]
 ])assert.deepEqual(m[k],fn({...input,policy}));
 assert.deepEqual(m.minorLuck,input.age===undefined?null:analyzeMinorLuck({...input,policy:MINOR_LUCK_VERSION}));
 assert.deepEqual(m.shinsal,analyzeShinsalKnowledge({saju,birthBasis:input.birthBasis,policy:SHINSAL_KNOWLEDGE_VERSION}));
 assert.deepEqual(m.lifeStages,analyzeLifeStageMatrix({saju,birthBasis:input.birthBasis,policy:LIFE_STAGE_MATRIX_VERSION}));
 for(const l of r.natalLinks){
  assert.ok(m.nayinTaiyuan.pillars.some(x=>x.position===l.nayinPosition));
  assert.deepEqual(l.starGroupIds,m.shinsal.targetGroups.filter(g=>g.target.position===l.position).map(g=>g.id));
  assert.deepEqual(l.stageCellIds,m.lifeStages.references.flatMap(q=>q.relations.filter(c=>c.targetPosition===l.position).map(c=>c.id)));
  assert.equal(!!l.canonicalVoidGroupId,l.voidReferencePositions.includes('day'));
  if(l.canonicalVoidGroupId)assert.ok(l.starGroupIds.includes(l.canonicalVoidGroupId));
  assert.equal(l.actualImpact,null);
 }
 for(const l of r.derivedLinks){
  const q=resolve(m,l.path);assert.ok(q);
  assert.equal(l.references.length,4);
  for(const a of l.references){
   const x=m.gongmang.references.find(v=>v.position===a.position);
   assert.equal(a.voidMatched,x.xun?x.xun.voidBranches.includes(q.branch):null);
   assert.equal(a.lifeStage,p[a.position]?lifeStage(p[a.position].stem,q.branch):null);
  }
  assert.deepEqual(l.natalMatches,Object.entries(p).filter(([,x])=>x?.branch===q.branch).map(([position,x])=>({position,samePillar:x.text===q.text})));
  assert.equal(l.actualImpact,null);
 }
 assert.equal(r.selectionAuthority,false);assert.equal(r.actualImpact,null);
}
test('native module parity and resolved cross links on complete and restricted charts',()=>{
 let complete=0,restricted=0,links=0,derived=0,parity=0;
 for(let i=0;i<120;i++){
  const birth={y:1990+(i*17)%35,m:1+(i*7)%12,d:8+(i*11)%18,hh:(i*5+3)%23,mm:0};
  const input={...options,birth,gender:i%2?'남':'여',age:i+1};
  const r=analyzeAuxiliaryCycles(input);check(r,input);complete++;parity+=6;links+=r.natalLinks.length;derived+=r.derivedLinks.length;
  const q={...input,birthBasis:'provisional-chart'},s=analyzeAuxiliaryCycles(q);check(s,q);restricted++;parity+=6;
  assert.equal(s.status,'restricted');assert.deepEqual(s.natalLinks,[]);assert.deepEqual(s.derivedLinks,[]);
 }
 console.log('V40_CYCLES '+JSON.stringify({complete,restricted,parity,links,derived}));
});
test('missing hour, omitted age and target, and input errors',()=>{
 const birth={y:1991,m:7,d:12},input={...options,birth};
 const r=analyzeAuxiliaryCycles(input);check(r,input);assert.equal(r.status,'partial');assert.equal(r.natalLinks.length,3);
 assert.equal(r.modules.minorLuck.views[0].status,'observed');assert.equal(r.modules.minorLuck.views[1].status,'unavailable');
 assert.ok(r.derivedLinks.every(l=>l.references.find(x=>x.position==='hour').voidMatched===null));
 const q=analyzeAuxiliaryCycles({birth,birthBasis:'verified-chart',policy:AUXILIARY_CYCLES_VERSION});
 assert.equal(q.modules.minorLuck,null);assert.equal(q.statuses.minorLuck,'not-requested');assert.equal(q.modules.gongmang.temporal,null);
 for(const patch of [{age:0},{age:121},{gender:null},{gender:'x'},{target:null},{policy:'wrong'},{birthBasis:'wrong'}])assert.throws(()=>analyzeAuxiliaryCycles({...input,...patch}));
});
test('complete request without optional modules and isolation across requests',()=>{
 const birth={y:1990,m:5,d:15,hh:12,mm:0},input={birth,birthBasis:'verified-chart',policy:AUXILIARY_CYCLES_VERSION};
 const a=analyzeAuxiliaryCycles(input),b=analyzeAuxiliaryCycles(input);
 assert.equal(a.status,'diagnostic');assert.deepEqual(a,b);a.modules.shinsal.rules.length=0;assert.ok(b.modules.shinsal.rules.length);
});
