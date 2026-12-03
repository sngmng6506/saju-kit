// Ren-scoped research motifs, not necessary/sufficient rules for all schools.
// Boolean completions model explicitly assumed predicates, never natal force.
const C='https://www.diancangwang.cn/xuanxuewushu/d5b321f230c0/4f1256cc5208.html';
const J='https://www.diancangwang.cn/xuanxuewushu/d5b321f230c0/b3d64b11bdc5.html';
const O='https://taodial.com/zh-hans/learn/classics/di-tian-sui/read/050/';
const support=['independent-day-support',false];
const weak=(role)=>[support,[role+'-predominant',true]];
const disruption=[['wealth-restrains-resource',true],['officer-restrains-peer',true]];
const motifs=[
 {id:'C-wealth',family:'follow-wealth',axis:'formation-context',url:C,locator:'61,74–85',all:weak('wealth'),any:[],bindings:{'independent-day-support':['day-support-context'],'wealth-predominant':['wealth-dominance','wealth-flow']}},
 {id:'C-officer',family:'follow-officer-killing',axis:'formation-context',url:C,locator:'61,93',all:weak('officer'),any:[],bindings:{'independent-day-support':['day-support-context'],'officer-predominant':['officer-dominance','officer-flow']}},
 {id:'C-wealth-flow',family:'follow-wealth',axis:'flow-context',url:C,locator:'87',all:[['output-to-wealth-effective',true]],any:[],bindings:{'output-to-wealth-effective':['wealth-flow']}},
 ...['wealth','officer'].map(role=>({id:'J-'+role,family:role==='wealth'?'follow-wealth':'follow-officer-killing',axis:'false-following-mechanism-context',url:J,locator:'60',
  all:[...weak(role),['residual-support-relevant',true]],any:[disruption],
  bindings:{'independent-day-support':['day-support-context'],[role+'-predominant']:[role+'-dominance'],'residual-support-relevant':['day-support-context'],'wealth-restrains-resource':['support-disruption'],'officer-restrains-peer':['support-disruption']}})),
 {id:'O-output',family:'follow-output',axis:'formation-context',url:O,locator:'253,261,268,304,325',
  all:[['output-preponderant',true],['output-month-command',true],['output-to-wealth-effective',true],['wealth-reception-effective',true]],any:[],
  bindings:{'output-preponderant':['output-led-flow'],'output-month-command':[],'output-to-wealth-effective':['wealth-reception'],'wealth-reception-effective':['wealth-reception']}}
];
const keys=m=>[...new Set([...m.all,...m.any.flat()].map(([k])=>k))];
const base=()=>({decisionAuthority:false,actualFormation:null,actualQuality:null,actualForce:null});
const get=id=>{const m=motifs.find(x=>x.id===id);if(!m)throw new TypeError('unknown motif');return m;};
const valid=v=>v===true||v===false||v===null||v==='conflicting';
const context=m=>({id:m.id,family:m.family,axis:m.axis,source:{author:'Ren Tieqiao commentary',url:m.url,locator:m.locator}});
function evaluate(m,assumptions){
 const ids=keys(m);
 if(!assumptions||typeof assumptions!=='object'||Array.isArray(assumptions)||Object.keys(assumptions).some(k=>!ids.includes(k)||!valid(assumptions[k])))throw new TypeError('invalid motif assumptions');
 const given=Object.fromEntries(ids.map(k=>[k,Object.hasOwn(assumptions,k)?assumptions[k]:null]));
 let yes=null,no=null;
 const unknown=ids.filter(k=>given[k]===null),conflicts=ids.filter(k=>given[k]==='conflicting');
 const open=ids.filter(k=>typeof given[k]!=='boolean');
 const matches=(w,[k,v])=>w[k]===v;
 for(let mask=0;mask<2**open.length;mask++){
  const w={...given};open.forEach((k,i)=>w[k]=Boolean(mask&(1<<i)));
  const result=m.all.every(p=>matches(w,p))&&m.any.every(group=>group.some(p=>matches(w,p)));
  if(result&&yes===null)yes=w;if(!result&&no===null)no=w;
 }
 return {...context(m),...base(),scope:'explicit-assumptions-only',assumptions:given,
  conditionalStatus:yes&&no?'underdetermined':yes?'entailed-under-assumptions':'excluded-under-assumptions',
  unknown,conflicts,witnesses:{satisfying:yes,violating:no},actualSufficiency:null,
  limitations:['motif-not-exhaustive','conflicting-inputs-expanded-not-resolved','no-observation-to-force-bridge']};
}
// Different scenarios remain separate; no voting or pooling of premises.
export function evaluateRenMotifScenarios(motifId,scenarios){
 const m=get(motifId);
 if(!Array.isArray(scenarios)||scenarios.length===0||scenarios.some(s=>!s||typeof s.id!=='string'||!s.id.trim())||new Set(scenarios.map(s=>s.id)).size!==scenarios.length)throw new TypeError('invalid scenario inventory');
 const rows=scenarios.map(s=>({scenarioId:s.id,...evaluate(m,s.assumptions)}));
 return {...context(m),...base(),scenarios:rows,conditionalDisagreement:rows.some(a=>a.conditionalStatus==='entailed-under-assumptions')&&rows.some(a=>a.conditionalStatus==='excluded-under-assumptions'),sourceConflict:'not-adjudicated'};
}
// A D3-3 report binds questions, not their truth. All effective
// assumptions remain null even when both structural sides are observed.
export function bindRenMotifs(review){
 if(review?.version!=='formation-arguments-research-v1'||review.decisionAuthority!==false||review.selectedFamily!==null||review.ordinaryOverride!==false||!Array.isArray(review.arguments)||!Array.isArray(review.qualityReviews))throw new TypeError('invalid formation argument review');
 const result={version:'ren-conditional-motifs-v1',status:review.status,...base(),ordinaryOverride:false,sourceConflict:'not-adjudicated'};
 if(review.status==='provisional'){
  if(review.arguments.length||review.qualityReviews.length)throw Error('provisional inventory');
  return {...result,reviews:[]};
 }
 if(!['diagnostic','partial'].includes(review.status)||review.completeHour!==(review.status==='diagnostic'))throw Error('invalid chart scope');
 const byFamily=new Map(review.arguments.map(a=>[a.family,a])),byQuality=new Map(review.qualityReviews.map(a=>[a.family,a]));
 const rows=motifs.map(m=>{
  const a=byFamily.get(m.family),q=byQuality.get(m.family);
  if(!a||a.decisionAuthority!==false||a.formationStatus!=='unresolved'||!Array.isArray(a.premises)||!q||q.decisionAuthority!==false||q.status!=='unresolved'||q.value!==null||!Array.isArray(q.premises))throw Error('invalid family scope');
  const contexts=keys(m).map(id=>{
   const premiseRefs=m.bindings[id].map(p=>{
    const f=a.premises.find(x=>x.id===p),quality=q.premises.find(x=>x.id===p);
    const item=f??quality;
    if(!item||item.sufficiency!=='unresolved'||item.effectiveConclusion!==null)throw Error('invalid premise binding');
    return {owner:f?'family':'quality',premiseId:p,observation:item.observation};
   });
   return {id,premiseRefs,binding:premiseRefs.length?'context-only':'unbound',effectiveValue:null};
  });
  return {...evaluate(m,{}),scope:'unidentified-chart-premises',contexts};
 });
 return {...result,reviews:rows};
}
