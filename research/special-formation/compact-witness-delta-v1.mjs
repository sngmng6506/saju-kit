// Research transport only: canonical JSON data, not a new inference API.
// IDs are local to this packet, and never imply a shared effective action.
const VERSION='compact-witness-delta-research-v1',SOURCE='temporal-witness-changes-research-v1';
const id=(...xs)=>JSON.stringify(xs);
const need=(ok,msg)=>{if(!ok)throw Error('compact witness delta: '+msg);};
const array=x=>{need(Array.isArray(x),'expected array');return x;};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const shape=(o,keys)=>need(object(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'unexpected fields');
const distinct=xs=>need(new Set(xs).size===xs.length,'duplicate reference');
const text=x=>{need(typeof x==='string','expected string');return x;};
const metaKeys=['version','status','from','to','completeHour','decadeScope','decisionAuthority','actualOutcomeChange','actualForceChange','limitations'];
const contactKeys=['id','actorId','layerId','kind','evidence','effective'];
const contextKeys=['id','witnessId','candidateId','scope','scopeId','actorIds','contacts','effectiveChange'];
const parts=['retained','entered','exited'];
const kinds=new Set(['group-slot','group-member-branch','root-or-local-slot','visible-combination','arrival-relation']);
const scopes=new Set(['mandatory','anchor-alternative','exception-auxiliary']);
function metaCheck(m){
 shape(m,metaKeys);need(m.version===SOURCE&&['diagnostic','partial','unavailable'].includes(m.status),'source version/status');
 need(m.decisionAuthority===false&&m.actualOutcomeChange===null&&m.actualForceChange===null&&typeof m.completeHour==='boolean','authority/scope');
}
function split(d,fn){
 shape(d,parts);const rows=parts.map(k=>array(d[k]).map(fn));
 distinct(rows.flat());return rows;
}
function join(rows,fn){
 need(array(rows).length===3,'partition width');
 const out=Object.fromEntries(parts.map((k,i)=>[k,array(rows[i]).map(fn)]));distinct(Object.values(out).flat());return out;
}
function checkPartition(d,from,to){
 const a=new Set(from),b=new Set(to);
 const expected={retained:from.filter(k=>b.has(k)),entered:to.filter(k=>!a.has(k)),exited:from.filter(k=>!b.has(k))};
 need(parts.every(k=>id(...d[k])===id(...expected[k])),'partition does not match endpoints');
}
const clone=x=>JSON.parse(JSON.stringify(x));

export function encodeCompactWitnessDelta(source){
 shape(source,[...metaKeys,'delta']);
 const {delta, ...meta}=source;metaCheck(meta);
 const packet={version:VERSION,meta:clone(meta),data:null};
 if(delta===null){need(meta.status==='unavailable','missing delta');return packet;}
 need(meta.status!=='unavailable','unavailable delta');
 shape(delta,['physical','fromContacts','toContacts','contexts']);
 const strings=[],stringIndex=new Map(),records=[],recordIndex=new Map();
 const intern=x=>{text(x);if(!stringIndex.has(x)){stringIndex.set(x,strings.length);strings.push(x);}return stringIndex.get(x);};
 const ref=x=>{need(recordIndex.has(x),'unknown contact');return recordIndex.get(x);};
 const add=c=>{
  shape(c,contactKeys);need(c.effective===null&&kinds.has(c.kind)&&object(c.evidence),'contact authority/kind');
  need(c.id===id(c.actorId,c.layerId,c.kind,c.evidence),'noncanonical contact id');
  if(!recordIndex.has(c.id)){
   recordIndex.set(c.id,records.length);
   records.push([intern(c.actorId),intern(c.layerId),intern(c.kind),clone(c.evidence)]);
  }
  return ref(c.id);
 };
 const from=array(delta.fromContacts).map(add),to=array(delta.toContacts).map(add);distinct(from);distinct(to);
 const physical=split(delta.physical,ref);
 checkPartition(join(physical,x=>x),from,to);
 const contexts=array(delta.contexts).map(c=>{
  shape(c,contextKeys);need(c.effectiveChange===null&&scopes.has(c.scope),'context authority/scope');
  need((c.scope==='mandatory')===(c.scopeId===null),'context scope id');
  need(c.id===id(c.witnessId,c.scope,c.scopeId),'noncanonical context id');
  const actors=array(c.actorIds).map(intern);distinct(actors);
  return [intern(c.witnessId),intern(c.candidateId),intern(c.scope),c.scopeId===null?null:intern(c.scopeId),actors,split(c.contacts,ref)];
 });
 packet.data={strings,records,from,to,physical,contexts};
 return packet;
}

export function decodeCompactWitnessDelta(packet){
 shape(packet,['version','meta','data']);need(packet.version===VERSION,'transport version');metaCheck(packet.meta);
 const {limitations,...meta}=clone(packet.meta),out={...meta,delta:null,limitations};
 if(packet.data===null){need(meta.status==='unavailable','missing delta');return out;}
 need(meta.status!=='unavailable','unavailable delta');
 const d=packet.data;shape(d,['strings','records','from','to','physical','contexts']);
 const strings=array(d.strings);strings.forEach(text);distinct(strings);
 const get=(xs,k)=>{need(Number.isSafeInteger(k)&&k>=0&&k<xs.length,'invalid table index');return xs[k];};
 const str=k=>get(strings,k);
 const records=array(d.records).map(row=>{
  need(array(row).length===4,'contact row width');
  const [a,l,k,e]=row,actorId=str(a),layerId=str(l),kind=str(k);
  need(kinds.has(kind)&&object(e),'contact kind/evidence');
  const evidence=clone(e);
  return {id:id(actorId,layerId,kind,evidence),actorId,layerId,kind,evidence,effective:null};
 });
 distinct(records.map(c=>c.id));
 const contact=k=>get(records,k),ref=k=>contact(k).id;
 const from=array(d.from).map(contact),to=array(d.to).map(contact);
 const left=from.map(c=>c.id),right=to.map(c=>c.id);distinct(left);distinct(right);
 need(new Set([...left,...right]).size===records.length,'unused contact records');
 const physical=join(d.physical,ref);checkPartition(physical,left,right);
 const byActor=rows=>{const m=new Map();for(const c of rows){if(!m.has(c.actorId))m.set(c.actorId,[]);m.get(c.actorId).push(c.id);}return m;};
 const leftActors=byActor(from),rightActors=byActor(to);
 const contexts=array(d.contexts).map(row=>{
  need(array(row).length===6,'context row width');
  const [w,c,s,k,a,delta]=row,witnessId=str(w),candidateId=str(c),scope=str(s),scopeId=k===null?null:str(k),actorIds=array(a).map(str);
  need(scopes.has(scope)&&(scope==='mandatory')===(scopeId===null),'context scope');distinct(actorIds);
  const contacts=join(delta,ref);
  checkPartition(contacts,actorIds.flatMap(k=>leftActors.get(k)??[]),actorIds.flatMap(k=>rightActors.get(k)??[]));
  return {id:id(witnessId,scope,scopeId),witnessId,candidateId,scope,scopeId,actorIds,contacts,effectiveChange:null};
 });
 distinct(contexts.map(c=>c.id));
 // Repeated endpoint rows are value-identical, not shared mutable objects.
 out.delta={physical,fromContacts:clone(from),toContacts:clone(to),contexts};
 return out;
}
