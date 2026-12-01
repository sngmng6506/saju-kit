// Exact linear-inequality entailment over a nonnegative weak-order cone.
// Every vector is a nonnegative sum of indicators of upper sets.
// Strictly positive variables constrain which supports can occur.
// These are assumed orders of commensurate quantities, NOT evidence orders.
export const VERSION='order-cone-entailment-v1';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&x.length>0;
const signs=['zero','positive','unknown'];
const unique=xs=>new Set(xs).size===xs.length;
const base=()=>({version:VERSION,scope:'assumed-quantity-weak-order-cone',decisionAuthority:false,actualForce:null,actualSufficiency:null});
const fail=(status,reason)=>({...base(),status,reason,classification:'unresolved',satisfyingWitness:null,violatingWitness:null});
export function reviewOrderEntailment(input){
 if(!record(input)||!Array.isArray(input.variables)||!Array.isArray(input.orders)||!Array.isArray(input.terms))return fail('invalid-input','input');
 const {variables,orders,terms}=input,n=variables.length;
 if(n>16||orders.length>256||terms.length>16)return fail('unavailable','enumeration-budget');
 if(variables.some(v=>!record(v)||!id(v.id)||!signs.includes(v.sign))||!unique(variables.map(v=>v.id)))return fail('invalid-input','variable-identity');
 const vars=[...variables].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),ix=new Map(vars.map((v,i)=>[v.id,i]));
 if(orders.some(o=>!record(o)||!ix.has(o.lower)||!ix.has(o.upper))||!unique(orders.map(o=>JSON.stringify([o.lower,o.upper]))))return fail('invalid-input','order-binding');
 if(terms.some(t=>!record(t)||!ix.has(t.id)||!Number.isSafeInteger(t.coefficient)||Math.abs(t.coefficient)>1000000)||!unique(terms.map(t=>t.id)))return fail('invalid-input','coefficient-binding');
 const coeff=Array(n).fill(0);for(const t of terms)coeff[ix.get(t.id)]=t.coefficient;
 const zero=vars.reduce((m,v,i)=>v.sign==='zero'?m|(1<<i):m,0),positive=vars.reduce((m,v,i)=>v.sign==='positive'?m|(1<<i):m,0);
 const links=orders.map(o=>[1<<ix.get(o.lower),1<<ix.get(o.upper)]);
 const permitted=m=>!(m&zero)&&links.every(([l,u])=>!(m&l)||Boolean(m&u));
 const value=m=>coeff.reduce((s,c,i)=>s+((m&(1<<i))?c:0),0);
 const vector=m=>vars.map((_,i)=>m&(1<<i)?1:0);
 const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]);
 const dot=a=>a.reduce((s,x,i)=>s+x*coeff[i],0);
 let support=positive;
 for(let i=0;i<n;i++)for(const [l,u] of links)if(support&l)support|=u;
 if(!permitted(support))return fail('inconsistent-assumptions','positive-order-requires-zero-variable');
 const seed=vector(support);let min=0,max=0,minMask=0,maxMask=0,count=0,zeroCover=0,zeroWitness=Array(n).fill(0);
 for(let m=0;m<(1<<n);m++){
  if(!permitted(m))continue;
  count++;const v=value(m);
  if(v<min){min=v;minMask=m;}
  if(v>max){max=v;maxMask=m;}
  if(v===0&&(m&positive&~zeroCover)){
   zeroCover|=m;zeroWitness=add(zeroWitness,vector(m));
  }
 }
 const strengthen=(mask)=>add(seed,vector(mask),Math.abs(dot(seed))+1);
 const violate=min<0?strengthen(minMask):null;
 let satisfy=null;
 if(min>=0)satisfy=seed;
 else if(dot(seed)>=0)satisfy=seed;
 else if(max>0)satisfy=strengthen(maxMask);
 else if((zeroCover&positive)===positive)satisfy=zeroWitness;
 // Every witness is checked against the original domain, not merely the
 // indicator enumeration. No strict-order or nonhomogeneous constraints.
 function witness(a,expected){
  if(a===null)return null;
  if(a.some((x,i)=>!Number.isSafeInteger(x)||x<0||vars[i].sign==='zero'&&x!==0||vars[i].sign==='positive'&&x===0)||
   orders.some(o=>a[ix.get(o.lower)]>a[ix.get(o.upper)])||(dot(a)>=0)!==expected)throw Error('witness-invariant');
  return {values:Object.fromEntries(vars.map((v,i)=>[v.id,a[i]])),margin:dot(a)};
 }
 const members=m=>vars.filter((_,i)=>m&(1<<i)).map(v=>v.id);
 return {...base(),status:'diagnostic',reason:null,classification:violate===null?'entailed':satisfy===null?'refuted':'scenario-dependent',
  satisfyingWitness:witness(satisfy,true),violatingWitness:witness(violate,false),
  certificate:{permittedUpperSets:count,minIndicatorMargin:min,maxIndicatorMargin:max,negativeUpperSet:min<0?members(minMask):null,positiveUpperSet:max>0?members(maxMask):null,
   requiredPositiveIds:members(positive),positiveIdsWithoutZeroMarginUpperSet:max===0?members(positive&~zeroCover):[]},
  limitations:['homogeneous-weak-orders-only','orders-are-explicit-quantity-assumptions-not-observed-evidence-dominance','no-natal-force-inference']};
}
