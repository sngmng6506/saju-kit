// Symbolic Hall obligations under explicitly assumed finite,
// nonnegative, independently variable resource capacities and demands.
// No sign assumption is derived from natal observations here.
export const VERSION='symbolic-resource-sufficiency-v1';
const signs=['zero','positive','unknown'];
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validId=x=>typeof x==='string'&&x.length>0;
const unique=xs=>new Set(xs).size===xs.length;
const sorted=xs=>[...xs].sort();
const key=(a,b)=>JSON.stringify([a,b]);
const base=()=>({version:VERSION,scope:'symbolic-independent-sign-and-route-model',decisionAuthority:false,actualForce:null,actualSufficiency:null});
function validate(input){
 if(!record(input)||!Array.isArray(input.supplies)||!Array.isArray(input.demands)||!Array.isArray(input.routes))throw TypeError('input');
 const {supplies,demands,routes}=input;
 if(supplies.length>64||demands.length>12||routes.length>768)throw RangeError('symbolic-enumeration-budget');
 for(const rows of [supplies,demands]){
  if(rows.some(x=>!record(x)||!validId(x.id)||!signs.includes(x.sign))||!unique(rows.map(x=>x.id)))throw TypeError('sign-or-identity');
 }
 const s=new Set(supplies.map(x=>x.id)),d=new Set(demands.map(x=>x.id));
 if(routes.some(r=>!record(r)||!s.has(r.from)||!d.has(r.to)||![true,false,null].includes(r.available))||!unique(routes.map(r=>key(r.from,r.to))))throw TypeError('route-binding');
 return {supplies,demands,routes};
}
// For a fixed topology and arbitrary nonnegative magnitudes, all Hall
// inequalities are necessary and sufficient. Zero terms may be omitted.
// For equal supply neighborhoods retain the union of their demand sets:
// that inequality implies the weaker ones by demand nonnegativity.
function obligations(model,possible){
 const supplies=new Set(model.supplies.filter(s=>s.sign!=='zero').map(s=>s.id));
 const demands=sorted(model.demands.filter(d=>d.sign!=='zero').map(d=>d.id));
 const neighbors=new Map(demands.map(id=>[id,[]]));
 for(const r of model.routes)if(supplies.has(r.from)&&neighbors.has(r.to)&&(r.available===true||possible&&r.available===null))neighbors.get(r.to).push(r.from);
 const groups=new Map();
 for(let mask=1;mask<(1<<demands.length);mask++){
  const subset=demands.filter((_,i)=>mask&(1<<i)),ns=sorted(new Set(subset.flatMap(d=>neighbors.get(d))));
  const k=JSON.stringify(ns);
  if(!groups.has(k))groups.set(k,{supplyIds:ns,demands:new Set()});
  for(const d of subset)groups.get(k).demands.add(d);
 }
 return [...groups.values()].map(g=>({supplyIds:g.supplyIds,demandIds:sorted(g.demands),relation:'sum-supply-gte-sum-demand'}))
  .sort((a,b)=>{const x=JSON.stringify(a.supplyIds),y=JSON.stringify(b.supplyIds);return x<y?-1:x>y?1:0;});
}
// All/none/some over the independent domain of finite magnitudes
// (zero, any strictly positive value, or either), with unknown routes.
// No relative magnitude constraints: even a positive supply can be
// arbitrarily small relative to a positive demand.
export function reviewSymbolicResourceSufficiency(input){
 let m;
 try{m=validate(input);}catch(e){return {...base(),status:e instanceof RangeError?'unavailable':'invalid-input',reason:e.message,classification:'unresolved',knownTopology:null,possibleTopology:null,certificate:null};}
 const known=obligations(m,false),possible=obligations(m,true);
 const required=sorted(m.demands.filter(d=>d.sign==='positive').map(d=>d.id));
 const potential=sorted(m.demands.filter(d=>d.sign!=='zero').map(d=>d.id));
 const unreachable=required.filter(id=>!m.routes.some(r=>r.to===id&&r.available!==false&&m.supplies.some(s=>s.id===r.from&&s.sign!=='zero')));
 let classification,certificate;
 if(!potential.length){
  classification='feasible-in-all-modeled-scenarios';certificate={kind:'all-demands-identically-zero'};
 }else if(unreachable.length){
  classification='infeasible-in-all-modeled-scenarios';certificate={kind:'required-positive-demand-without-possible-positive-supply',demandIds:unreachable};
 }else{
  classification='scenario-dependent';certificate={kind:'free-magnitude-nonidentifiability',potentialPositiveDemandIds:potential,requiredPositiveDemandIds:required,
   feasibleCompletion:'choose optional demands zero and sufficient supplies on possible routes',
   infeasibleCompletion:'choose one possible positive demand greater than the finite total supply'};
 }
 return {...base(),status:'diagnostic',reason:null,classification,certificate,
  knownTopology:{meaning:'jointly-sufficient-for-every-route-completion-at-fixed-magnitudes',obligations:known},
  possibleTopology:{meaning:'jointly-necessary-for-any-route-completion-and-sufficient-for-all-possible-routes-at-fixed-magnitudes',obligations:possible},
  limitations:['signs-are-assumptions-not-natal-observations','no-quantitative-bounds-or-relative-magnitude-constraints','independent-route-completions','finite-fungible-single-hop-resource-model','no-real-world-force-or-efficacy']};
}
