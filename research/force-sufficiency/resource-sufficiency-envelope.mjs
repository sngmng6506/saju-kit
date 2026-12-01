// Conditional resource allocation, NOT a model of measured natal force.
// Independent integer interval endpoints are explicit scenario assumptions.
// No default capacities, scores, or transformation decisions.
export const VERSION='resource-sufficiency-envelope-v1';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&x.length>0;
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const sum=xs=>xs.reduce((a,b)=>{const v=a+b;if(!Number.isSafeInteger(v))throw RangeError('capacity-sum');return v;},0);
const unique=xs=>new Set(xs).size===xs.length;
const key=(a,b)=>JSON.stringify([a,b]);
const base=()=>({version:VERSION,scope:'hypothetical-independent-interval-resource-model',decisionAuthority:false,actualSufficiency:null,actualForce:null});
function validate(input){
 if(!record(input)||!Array.isArray(input.supplies)||!Array.isArray(input.demands)||!Array.isArray(input.routes))throw TypeError('input');
 const {supplies,demands,routes}=input;
 if(supplies.length>64||demands.length>64||routes.length>4096)throw RangeError('model-budget');
 for(const rows of [supplies,demands]){
  if(rows.some(x=>!record(x)||!id(x.id))||!unique(rows.map(x=>x.id)))throw TypeError('identity');
  for(const x of rows){
   if(!Object.hasOwn(x,'min')||!Object.hasOwn(x,'max')||x.min===null||x.max===null)throw RangeError('missing-finite-bounds');
   if(!integer(x.min)||!integer(x.max)||x.min>x.max)throw TypeError('interval');
  }
  sum(rows.map(x=>x.max));
 }
 const s=new Set(supplies.map(x=>x.id)),d=new Set(demands.map(x=>x.id));
 if(routes.some(r=>!record(r)||!s.has(r.from)||!d.has(r.to)||![true,false,null].includes(r.available))||!unique(routes.map(r=>key(r.from,r.to))))throw TypeError('route-binding');
 return {supplies,demands,routes};
}
// Source -> shared supply -> eligible demand -> sink.
// Each supply is bounded once, even if it has many outgoing routes.
// Each demand must be fully met. Integral capacities give integral flows.
function solve(model,optimistic){
 const supplies=model.supplies.map(s=>({id:s.id,capacity:optimistic?s.max:s.min}));
 const demands=model.demands.map(d=>({id:d.id,required:optimistic?d.min:d.max}));
 const routes=model.routes.filter(r=>r.available===true||optimistic&&r.available===null);
 const total=sum(demands.map(d=>d.required));
 const n=supplies.length,m=demands.length,N=n+m+2,source=0,sink=N-1;
 const graph=Array.from({length:N},()=>[]);
 const add=(u,v,cap)=>{const a={to:v,rev:graph[v].length,cap,initial:cap},b={to:u,rev:graph[u].length,cap:0,initial:0};graph[u].push(a);graph[v].push(b);return a;};
 const sm=new Map(supplies.map((s,i)=>[s.id,1+i])),dm=new Map(demands.map((d,i)=>[d.id,1+n+i]));
 for(const s of supplies)add(source,sm.get(s.id),s.capacity);
 const refs=routes.map(r=>({from:r.from,to:r.to,edge:add(sm.get(r.from),dm.get(r.to),total)}));
 for(const d of demands)add(dm.get(d.id),sink,d.required);
 let flow=0;
 const search=()=>{
  const prev=Array(N).fill(null),queue=[source];prev[source]=[-1,-1];
  for(let i=0;i<queue.length;i++){const u=queue[i];for(let j=0;j<graph[u].length;j++){const e=graph[u][j];if(e.cap>0&&prev[e.to]===null){prev[e.to]=[u,j];queue.push(e.to);}}}
  return prev;
 };
 while(flow<total){
  const p=search();if(p[sink]===null)break;
  let delta=total-flow;
  for(let v=sink;v!==source;){const [u,j]=p[v];delta=Math.min(delta,graph[u][j].cap);v=u;}
  for(let v=sink;v!==source;){const [u,j]=p[v],e=graph[u][j];e.cap-=delta;graph[v][e.rev].cap+=delta;v=u;}
  flow+=delta;
 }
 const allocation=refs.map(r=>({from:r.from,to:r.to,amount:r.edge.initial-r.edge.cap})).filter(r=>r.amount>0);
 const feasible=flow===total;
 let deficiency=null;
 if(!feasible){
  const reachable=search(),targets=demands.filter(d=>reachable[dm.get(d.id)]===null),targetIds=new Set(targets.map(d=>d.id));
  const neighbors=new Set(routes.filter(r=>targetIds.has(r.to)).map(r=>r.from));
  const required=sum(targets.map(d=>d.required)),capacity=sum(supplies.filter(s=>neighbors.has(s.id)).map(s=>s.capacity));
  if(required<=capacity||required-capacity!==total-flow)throw Error('cut-certificate');
  deficiency={demandIds:[...targetIds],supplyIds:[...neighbors],required,capacity,shortfall:required-capacity};
 }
 return {scenario:optimistic?'optimistic':'adverse',supplies,demands,routes:routes.map(({from,to})=>({from,to})),required:total,served:flow,feasible,allocation,deficiency};
}
// Feasibility is monotone in supply, inverse-monotone in demand, and
// monotone in eligible edges. Extreme scenarios therefore exactly decide
// all/none/some feasibility within this independent interval abstraction.
export function reviewResourceSufficiency(input){
 let model;
 try{model=validate(input);}catch(e){return {...base(),status:e instanceof RangeError?'unavailable':'invalid-input',reason:e.message,classification:'unresolved',adverse:null,optimistic:null};}
 const adverse=solve(model,false),optimistic=solve(model,true);
 if(adverse.feasible&&!optimistic.feasible)throw Error('monotonicity');
 return {...base(),status:'diagnostic',reason:null,classification:adverse.feasible?'feasible-in-all-modeled-scenarios':!optimistic.feasible?'infeasible-in-all-modeled-scenarios':'scenario-dependent',adverse,optimistic,
 limitations:['conditional-capacities-not-observed-force','independent-interval-and-route-assumptions','single-hop-allocation-not-physical-action-model','no-double-spend-of-modeled-supply','no-natal-decision']};
}
