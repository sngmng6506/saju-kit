import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionClimateFormation,reviewClimateBranch} from '../../src/features/pattern/formation-climate-compatibility.js';
import {evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const f={candidateId:'c',supports:['s','t'],threats:[{threatId:'d',rescueIds:['r']}],variables:['s','t','d','r'],actualFormation:null};
const o=(actorId,contactRouteIds)=>({actorId,contactRouteIds});
const m=(...options)=>({options});
test('exact eight-cell partition matches brute force under shared contacts and explicit assumptions',()=>{
 let cases=0;
 const layouts=[[],[m()],[m(o('a',[]))],[m(o('a',['d']),o('b',['s']))],[m(o('a',['d','r'])),m(o('b',['d','t']))],[m(o('a',['s']),o('b',['d'])),m(o('b',['d']))]];
 for(const members of layouts)for(let mask=0;mask<8;mask++)for(const d of [[],['d']])for(let seed=0;seed<81;seed++){
 const p=['s','t','r'].filter((_,i)=>mask&(1<<i)),a=new Map();let z=seed;
 for(const id of f.variables){const v=z%3;z=Math.floor(z/3);if(v)a.set(id,v===1);}
 const q=partitionClimateFormation(f,p,d,members,a),free=f.variables.filter(id=>!a.has(id)),cells=Array.from({length:8},()=>({total:0,satisfied:0,blocked:0,unresolved:0}));
 for(let k=0;k<2**free.length;k++){
 const w=new Map([...a,...free.map((id,i)=>[id,Boolean(k&(1<<i))])]);
 const pp=p.some(id=>w.get(id)),dd=d.some(id=>w.get(id)),cc=members.length>0&&members.every(m=>m.options.some(o=>!o.contactRouteIds.some(id=>w.get(id))));
 const b=cells[Number(pp)*4+Number(dd)*2+Number(cc)],e=evaluateConditionalFormation(f,w,true);b.total++;b[e.modeled===true?'satisfied':e.modeled===false?'blocked':'unresolved']++;
 }
 for(const x of q.cells){const b=cells[Number(x.positiveEffective)*4+Number(x.damageEffective)*2+Number(x.climateScreenRetained)];assert.deepEqual(x.counts,Object.fromEntries(Object.entries(b).map(([k,v])=>[k,String(v)])));}
 cases++;
 }
 assert.equal(cases,7776);
});
test('an exact alternative may retain the group screen despite a shared contact; no observed option is not adequacy failure',()=>{
 const x=partitionClimateFormation(f,['s'],['d'],[m(o('a',['d']),o('b',[]))],new Map([['s',true],['d',true],['r',true]]));
 assert.equal(x.allThreeScreenCompatible,true);assert.equal(x.allThreeWithoutDesignatedDamage,false);assert.equal(x.actualAdequacy,null);
 const y=partitionClimateFormation(f,['s'],['d'],[m(o('a',['s']))],new Map([['s',true]]));assert.equal(y.screenAndFormationPossible,false);assert.equal(y.formationWithoutScreenPossible,true);
 const z=partitionClimateFormation(f,['s'],['d'],[m()]);assert.equal(z.initialScreenReady,false);assert.equal(z.actualAdequacy,null);
});
test('preserve conditional sources and separate ungrouped members',()=>{
 const actor={actorId:'a',stem:'갑',balanceMembership:true,pattern:[{routeId:'s',grounded:true}],damage:[],climateContacts:[{routeId:'d'}],climate:[{sourceId:'src',groupIndex:null,stem:'갑',screenMet:true}]};
 const source={sourceId:'src',kind:'conditional-alternative',when:'condition',groups:null,ungrouped:{members:[{stem:'갑',observed:true,options:[{actorId:'a',screenMet:true}]},{stem:'을',observed:false,options:[]}]}};
 const x=reviewClimateBranch(f,{assumedDirection:'weak',actors:[actor]},[source],['s','d']);
 assert.equal(x.sources[0].conditionResolved,false);assert.equal(x.sources[0].groups.length,2);assert.deepEqual(x.sources[0].groups.map(g=>g.partition.initialScreenReady),[true,false]);assert.equal(x.sources[0].groups[0].scope,'ungrouped-member-only');
});
