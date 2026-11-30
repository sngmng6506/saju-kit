// Static ESM dependency closure (not a bundler or execution trace).
export function dependencyClosure(graph,entry){
 const seen=new Set();
 function visit(path){
  if(seen.has(path))return;
  if(!Object.hasOwn(graph,path))throw Error('Unknown dependency: '+path);
  seen.add(path);for(const dep of graph[path])visit(dep);
 }
 visit(entry);return [...seen].sort();
}
export function summarizeSamples(samples){
 if(!samples.length||samples.some(x=>!Number.isFinite(x)||x<0))throw Error('Invalid samples');
 const xs=[...samples].sort((a,b)=>a-b);
 const p=q=>xs[Math.ceil(q*xs.length)-1];
 return {samples:xs.length,p50Ms:p(.5),p95Ms:p(.95),meanMs:xs.reduce((a,b)=>a+b,0)/xs.length};
}
