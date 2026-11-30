// Research-only quality propositions. Evidence must concern the exact source,
// candidate and axis. An absent argument is never a negative argument.
const axes=['genuine','partial','non-transformation'];
const id=x=>typeof x==='string'&&x.trim().length>0;
export function evaluateTransformationQuality({candidateId,sourceId,evidence=[]}={}){
 if(!id(candidateId)||!id(sourceId)||!Array.isArray(evidence))throw TypeError('invalid quality scope');
 const seen=new Set(),identities=new Map();
 for(const e of evidence){
  if(!e||!id(e.id)||seen.has(e.id)||e.candidateId!==candidateId||e.sourceId!==sourceId||!axes.includes(e.axis)||!['support','opposition'].includes(e.sign)||!id(e.clauseRef)||!id(e.observationRef))throw TypeError('invalid quality evidence');
  seen.add(e.id);
  const key=JSON.stringify([e.axis,e.clauseRef,e.observationRef,e.sign]);
  if(!identities.has(key))identities.set(key,e);
 }
 const claims=axes.map(axis=>{
  const refs=sign=>[...identities.values()].filter(e=>e.axis===axis&&e.sign===sign).map(e=>({clauseRef:e.clauseRef,observationRef:e.observationRef})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
  const support=refs('support'),opposition=refs('opposition');
  return {axis,support,opposition,status:support.length&&opposition.length?'contested':support.length?'supported':opposition.length?'opposed':'unresolved'};
 });
 const positive=claims.filter(c=>c.status==='supported'||c.status==='contested').map(c=>c.axis);
 return {version:'transformation-quality-v1',candidateId,sourceId,claims,
  comparison:claims.some(c=>c.status==='contested')||positive.length>1?'conflicting-arguments':positive.length===1?'single-positive-argument':'no-positive-argument',
  scope:'conditional-source-arguments-only',classification:null,decisionAuthority:false};
}
