const unique=xs=>[...new Set(xs)],key=(a,b,k)=>JSON.stringify([a,b,k]);
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const walk=(v,f)=>typeof v==='string'?f(v):Array.isArray(v)?v.map(x=>walk(x,f)):v!==null&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x,f)])):v;
export function indexCrossMethodIdentities(packet,candidateId,views){
 const ids=new Map(),add=(kind,id)=>{if(typeof id!=='string'||!id.length)return;const s=ids.get(id)??new Set();s.add(kind);ids.set(id,s);};
 const candidate=packet.canonicalCandidates.find(x=>x.candidateId===candidateId),interaction=packet.interactionCandidates.find(x=>x.candidateId===candidateId);
 for(const r of candidate?.routes??[]){add('route',r.id);for(const id of Object.values(r.roles))add('actor',id);}
 for(const a of packet.legacy?.legacy?.legacy?.evidence?.actors??[])add('actor',a.id);
 for(const a of packet.legacy?.legacy?.legacy?.evidence?.natalActors??[])add('actor',a.id);
 for(const h of packet.legacy?.hidden??[])add('physical-root',h.id);
 const nativeEdges=new Map();
 for(const fp of interaction?.footprints??[])for(const e of fp.edges){
 add('formation-edge',e.id);const k=key(e.fromActorId,e.toActorId,e.kind),old=nativeEdges.get(k);
 if(old&&old.id!==e.id)throw Error('cross-method exact edge mismatch');
 if(!old)nativeEdges.set(k,{id:e.id,fromActorId:e.fromActorId,toActorId:e.toActorId,kind:e.kind,routeIds:[]});
 nativeEdges.get(k).routeIds.push(fp.routeId);
 }
 const links=new Map();
 for(const w of views.mangpai?.review?.rows??[]){
 add('work',w.workId);
 for(const e of w.edges){
 add('mangpai-edge',e.edgeId);
 const k=key(e.fromActorId,e.toActorId,e.kind),n=nativeEdges.get(k);
 if(!n){if(e.routeIds.length)throw Error('cross-method unmatched work edge');continue;}
 if(JSON.stringify(unique(n.routeIds).sort())!==JSON.stringify(unique(e.routeIds).sort()))throw Error('cross-method route edge mismatch');
 if(!links.has(k))links.set(k,{formationEdgeId:n.id,fromActorId:n.fromActorId,toActorId:n.toActorId,kind:n.kind,routeIds:unique(n.routeIds),mangpaiEdgeIds:[],workIds:[],actualEffect:null});
 const row=links.get(k);row.mangpaiEdgeIds.push(e.edgeId);row.workIds.push(w.workId);
 }
 }
 return {identities:[...ids].map(([id,kinds])=>({id,kinds:[...kinds].sort()})),directedLinks:[...links.values()].map(x=>({...x,mangpaiEdgeIds:unique(x.mangpaiEdgeIds),workIds:unique(x.workIds)}))};
}
// The wire codec replaces exact ID string values only, never keys,
// role labels, numbers, or substrings. Original section semantics survive.
// JSON drops undefined object fields and converts undefined array slots
// to null. Keep exact paths with explicit null placeholders in both encodings.
function preserveUndefined(value){
 const undefinedPaths=[];
 const visit=(v,path)=>{
 if(v===undefined){undefinedPaths.push(path);return null;}
 if(Array.isArray(v))return v.map((x,i)=>visit(x,[...path,i]));
 if(v!==null&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,visit(x,[...path,k])]));
 return v;
 };
 return {raw:visit(value,[]),undefinedPaths};
}
function restoreUndefined(value,paths){
 if(!Array.isArray(paths))throw Error('cross-method undefined paths mismatch');
 for(const path of paths){
 if(!Array.isArray(path)||!path.length)throw Error('cross-method undefined path mismatch');
 let obj=value;
 for(const k of path.slice(0,-1)){
 if(obj===null||typeof obj!=='object'||!Object.hasOwn(obj,k)||(Array.isArray(obj)?!Number.isInteger(k)||k<0:typeof k!=='string'))throw Error('cross-method undefined path mismatch');
 obj=obj[k];
 }
 const k=path[path.length-1];
 if(obj===null||typeof obj!=='object'||!Object.hasOwn(obj,k)||obj[k]!==null||(Array.isArray(obj)?!Number.isInteger(k)||k<0:typeof k!=='string'))throw Error('cross-method undefined placeholder mismatch');
 Object.defineProperty(obj,k,{value:undefined,writable:true,enumerable:true,configurable:true});
 }
 return value;
}
export function encodeCrossMethodEvidence(views,index){
 const {raw,undefinedPaths}=preserveUndefined({...views,directedLinks:index.directedLinks}),stats=new Map(index.identities.map(x=>[x.id,{...x,uses:0,sections:new Set()}]));
 for(const [section,v] of Object.entries(raw))walk(v,s=>{const x=stats.get(s);if(x){x.uses++;x.sections.add(section);}return s;});
 const shared=[...stats.values()].filter(x=>x.sections.size>1),catalog=[],aliases=new Map();
 for(const x of [...stats.values()].filter(x=>x.uses>1).sort((a,b)=>b.uses*(bytes(b.id)-4)-a.uses*(bytes(a.id)-4)||a.id.localeCompare(b.id))){
 const ref='~'+catalog.length.toString(36),entry={ref,id:x.id,kinds:x.kinds,sections:[...x.sections]};
 // Include catalog overhead; use actual UTF-8 JSON lengths rather than
 // estimated model tokens. Check the complete wire size again at the end.
 if(x.uses*(bytes(x.id)-bytes(ref))<=bytes(entry)+1)continue;
 catalog.push(entry);aliases.set(x.id,ref);
 }
 const sections=walk(raw,s=>aliases.get(s)??(s.startsWith('~')?'~'+s:s));
 const plain={encoding:'plain',catalog:[],sections:raw,undefinedPaths},packed={encoding:'id-dictionary',catalog,sections,undefinedPaths};
 const out=catalog.length&&bytes(packed)<bytes(plain)?packed:plain;
 return {...out,metrics:{rawBytes:bytes(plain),encodedBytes:bytes(out),aliasedIds:out.catalog.length,sharedIds:shared.length,sharedRouteIds:shared.filter(x=>x.kinds.includes('route')).length,sharedPhysicalRootIds:shared.filter(x=>x.kinds.includes('physical-root')).length,exactDirectedLinks:index.directedLinks.length},actualEffect:null};
}
export function decodeCrossMethodEvidence(view){
 if(!view||!['plain','id-dictionary'].includes(view.encoding)||!Array.isArray(view.catalog)||!view.sections||typeof view.sections!=='object'||Array.isArray(view.sections))throw Error('cross-method encoding mismatch');
 if(view.encoding==='plain'){if(view.catalog.length)throw Error('plain catalog mismatch');return restoreUndefined(structuredClone(view.sections),view.undefinedPaths);}
 const dict=new Map();
 for(const [i,x] of view.catalog.entries()){
 if(x?.ref!=='~'+i.toString(36)||typeof x.id!=='string'||!x.id.length||[...dict.values()].includes(x.id))throw Error('cross-method catalog mismatch');dict.set(x.ref,x.id);
 }
 return restoreUndefined(walk(view.sections,s=>{if(!s.startsWith('~'))return s;if(s.startsWith('~~'))return s.slice(1);if(!dict.has(s))throw Error('cross-method reference missing');return dict.get(s);}),view.undefinedPaths);
}
