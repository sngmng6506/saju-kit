// Research prototype: monotone observed witness retention, not force.
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const norm=xs=>[...new Set(xs)].sort(cmp);
const subset=(a,b)=>a.every(x=>b.includes(x));
const minimal=xs=>{const out=[];for(const x of xs.map(norm).sort((a,b)=>a.length-b.length||cmp(JSON.stringify(a),JSON.stringify(b))))if(!out.some(y=>subset(y,x)))out.push(x);return out;};
const states=new Set(['supported','unresolved','opposed','conflicting']);
export function analyzeRetention(routes,{maxActors=16,maxTerms=256}={}){
 if(!Array.isArray(routes)||routes.some(r=>!r||typeof r.id!=='string'||!states.has(r.state)||!Array.isArray(r.required)||!Array.isArray(r.options)||[r.required,...r.options].some(a=>!Array.isArray(a)||a.some(x=>typeof x!=='string'||!x))))throw Error('invalid route');
 if(new Set(routes.map(r=>r.id)).size!==routes.length)throw Error('duplicate route');
 if(!Number.isInteger(maxActors)||maxActors<0||maxActors>16||!Number.isInteger(maxTerms)||maxTerms<1||maxTerms>256)throw Error('budget');
 const compute=eligible=>{
  const count=eligible.reduce((n,r)=>n+Math.max(1,r.options.length),0);
  if(!count)return {status:'no-observed-route',minimalRetainingSets:[],commonActors:null,minimalLossSets:null};
  if(count>maxTerms)return {status:'budget-exceeded',minimalRetainingSets:null,commonActors:null,minimalLossSets:null};
  const terms=minimal(eligible.flatMap(r=>(r.options.length?r.options:[[]]).map(o=>[...r.required,...o])));
  const actors=norm(terms.flat());
  if(actors.length>maxActors)return {status:'budget-exceeded',minimalRetainingSets:null,commonActors:null,minimalLossSets:null};
  const common=terms[0].filter(x=>terms.every(t=>t.includes(x)));
  const cuts=[];
  // Enumerate in ascending cardinality; every smaller cut is already known.
  function visit(start,left,chosen){
   if(cuts.some(c=>subset(c,chosen)))return;
   if(left===0){if(terms.every(t=>t.some(x=>chosen.includes(x))))cuts.push([...chosen]);return;}
   for(let i=start;i<=actors.length-left;i++)visit(i+1,left-1,[...chosen,actors[i]]);
  }
  for(let n=0;n<=actors.length;n++)visit(0,n,[]);
  return {status:'complete',minimalRetainingSets:terms,commonActors:common,minimalLossSets:cuts};
 };
 return {supported:compute(routes.filter(r=>r.state==='supported')),conditional:compute(routes.filter(r=>['supported','unresolved'].includes(r.state))),excluded:routes.filter(r=>['opposed','conflicting'].includes(r.state)).map(r=>({id:r.id,state:r.state})),effectiveNecessity:null,selectionAuthority:false};
}
