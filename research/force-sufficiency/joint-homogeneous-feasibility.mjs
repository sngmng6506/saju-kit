// Exact, bounded Fourier–Motzkin feasibility for homogeneous linear
// hypotheses. No inferred force, no physical conservation assumption.
export const VERSION='joint-homogeneous-feasibility-v1';
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&x.length>0;
const uniq=xs=>new Set(xs).size===xs.length;
const abs=x=>x<0n?-x:x;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;};
const rat=(n,d=1n)=>{if(d===0n)throw Error('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];};
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const mul=(a,k)=>rat(a[0]*k,a[1]);
const div=(a,k)=>rat(a[0],a[1]*k);
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
const serialize=([n,d])=>({numerator:String(n),denominator:String(d)});
const dot=(a,x)=>a.reduce((s,c,i)=>add(s,mul(x[i],c)),[0n,1n]);
const base=()=>({version:VERSION,scope:'explicit-homogeneous-linear-assumptions',decisionAuthority:false,actualForce:null,actualSufficiency:null});
const fail=(status,reason)=>({...base(),status,reason,feasible:null,witness:null,certificate:null});
const signs=['zero','positive','unknown'];
const budget=()=>{throw new RangeError('elimination-budget');};
export function reviewJointHomogeneousFeasibility(input){
 if(!rec(input)||!Array.isArray(input.variables)||!Array.isArray(input.orders)||!Array.isArray(input.constraints))return fail('invalid-input','input');
 const {variables,orders,constraints}=input,n=variables.length;
 if(n>16||orders.length>256||constraints.length>128)return fail('unavailable','model-budget');
 if(variables.some(v=>!rec(v)||!id(v.id)||!signs.includes(v.sign))||!uniq(variables.map(v=>v.id)))return fail('invalid-input','variable-identity');
 const vars=[...variables].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),ix=new Map(vars.map((v,i)=>[v.id,i]));
 if(orders.some(o=>!rec(o)||!ix.has(o.lower)||!ix.has(o.upper))||!uniq(orders.map(o=>JSON.stringify([o.lower,o.upper]))))return fail('invalid-input','order-binding');
 if(constraints.some(c=>!rec(c)||!id(c.id)||typeof c.strict!=='boolean'||!Array.isArray(c.terms)||!uniq(c.terms.map(t=>t?.id))||c.terms.some(t=>!rec(t)||!ix.has(t.id)||!Number.isSafeInteger(t.coefficient)||Math.abs(t.coefficient)>1000000))||!uniq(constraints.map(c=>c.id)))return fail('invalid-input','constraint-binding');
 // A common positive rescaling changes every strict homogeneous
 // inequality into >=1 simultaneously. Weak inequalities remain >=0.
 const original=[];
 const put=(label,terms,b=0n)=>{const a=Array(n).fill(0n);for(const [v,c] of terms)a[ix.get(v)]+=BigInt(c);original.push({label,a,b});};
 for(const v of vars){
  put(['nonnegative',v.id],[[v.id,1]]);
  if(v.sign==='zero')put(['zero',v.id],[[v.id,-1]]);
  if(v.sign==='positive')put(['positive',v.id],[[v.id,1]],1n);
 }
 for(const o of orders)put(['order',o.lower,o.upper],[[o.upper,1],[o.lower,-1]]);
 for(const c of constraints)put(['constraint',c.id],c.terms.map(t=>[t.id,t.coefficient]),c.strict?1n:0n);
 const initial=original.map((r,i)=>({...r,w:new Map([[i,1n]])}));
 let work=0,peakRows=initial.length;
 const limit=x=>{if(abs(x).toString(2).length>512)budget();};
 function combine(p,q,k){
  if(++work>100000)budget();
  const P=-q.a[k],Q=p.a[k],a=p.a.map((x,i)=>P*x+Q*q.a[i]),b=P*p.b+Q*q.b,w=new Map();
  for(const [i,v] of p.w)w.set(i,P*v);
  for(const [i,v] of q.w)w.set(i,(w.get(i)??0n)+Q*v);
  let g=gcd(b,a.reduce(gcd,0n));for(const v of w.values())g=gcd(g,v);
  if(g>1n){for(let i=0;i<n;i++)a[i]/=g;for(const [i,v] of w)w.set(i,v/g);}
  const row={a,b:g>1n?b/g:b,w};for(const v of [...a,row.b,...w.values()])limit(v);
  return row;
 }
 const stats=()=>({eliminationPairs:work,peakRows});
 function contradiction(row){
  const a=Array(n).fill(0n);let b=0n;
  for(const [i,w] of row.w){if(w<=0n)throw Error('certificate sign');const r=original[i];for(let k=0;k<n;k++)a[k]+=w*r.a[k];b+=w*r.b;}
  if(a.some(x=>x!==0n)||b<=0n||b!==row.b)throw Error('certificate replay');
  return {...base(),status:'diagnostic',reason:null,feasible:false,witness:null,certificate:{kind:'nonnegative-linear-combination-contradiction',rhs:String(b),multipliers:[...row.w].map(([i,w])=>({premise:original[i].label,weight:String(w)}))},stats:stats()};
 }
 try{
  let rows=initial;const history=[];
  for(let k=0;k<=n;k++){
   const bad=rows.find(r=>r.a.every(x=>x===0n)&&r.b>0n);if(bad)return contradiction(bad);
   rows=rows.filter(r=>r.a.some(x=>x!==0n));
   if(k===n)break;
   history.push(rows);
   const p=rows.filter(r=>r.a[k]>0n),q=rows.filter(r=>r.a[k]<0n),z=rows.filter(r=>r.a[k]===0n);
   const next=new Map();
   const insert=r=>{const key=r.a.join(',')+';'+r.b;if(!next.has(key))next.set(key,r);if(next.size>4096)budget();};
   z.forEach(insert);
   for(const a of p)for(const b of q)insert(combine(a,b,k));
   rows=[...next.values()];peakRows=Math.max(peakRows,rows.length);
  }
  // Reconstruct one exact rational solution by reversing elimination.
  const x=Array.from({length:n},()=>[0n,1n]);
  for(let k=n-1;k>=0;k--){
   let lo=[0n,1n],hi=null;
   for(const r of history[k]){
    const c=r.a[k];if(c===0n)continue;
    const rest=dot(r.a,x),bound=div(add([r.b,1n],mul(rest,-1n)),c);
    if(c>0n&&cmp(bound,lo)>0n)lo=bound;
    if(c<0n&&(hi===null||cmp(bound,hi)<0n))hi=bound;
   }
   if(hi!==null&&cmp(lo,hi)>0n)throw Error('back-substitution');
   x[k]=lo;for(const z of lo)limit(z);
  }
  if(original.some(r=>cmp(dot(r.a,x),[r.b,1n])<0n))throw Error('witness replay');
  return {...base(),status:'diagnostic',reason:null,feasible:true,witness:Object.fromEntries(vars.map((v,i)=>[v.id,serialize(x[i])])),certificate:null,stats:stats()};
 }catch(e){if(e instanceof RangeError)return fail('unavailable',e.message);throw e;}
}
