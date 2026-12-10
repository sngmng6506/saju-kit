// A sparse, JSON-boundary lossless prompt view. No changes to model
// decisions, reference paths, or the server's original brief contract.
const clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const templates={
 route:{actualEffect:null,threatRefs:[],explicitAssumption:null,selectedRequirement:null,selectedQuery:null,oppositeObjectiveLiteralObserved:false,restrictionContacts:[],supply:null,opposedObservations:[],detail:null},
 query:{queried:false,onePolarityDecisive:false,bothPolaritiesDecisive:false,adaptiveFirst:false,adaptiveSecondOf:[],countDifference:null,ifEffective:null,ifIneffective:null},
 literal:{mandatoryForSatisfaction:false,decisiveBlock:false,unobservedConditionIds:[],opposedObservationIds:[]},
 contact:{actualConflict:null},
 supply:{actualSupply:null,singleRootCuts:[]},
 actor:{transitLayer:null,position:null},
 observation:{actualCondition:null},
 source:{actualEffect:null,alternativeId:null,conditions:[],edges:[]},
 detail:{actualEffect:null,conditionalTargetObserved:false,conditionalCommandVariantIds:[],observations:null},
 edge:{actualEffect:null,sourceBasis:null,targetBasis:null},
 reference:{required:false}
};
const pathTemplates=[
 ['analysis','routes','*','route'],
 ['analysis','routes','*','nativeQuery','query'],
 ['analysis','routes','*','selectedQuery','query'],
 ['analysis','routes','*','literals','*','literal'],
 ['analysis','routes','*','restrictionContacts','*','contact'],
 ['analysis','routes','*','supply','supply'],
 ['analysis','actors','*','actor'],
 ['analysis','routes','*','opposedObservations','*','observation'],
 ['analysis','routes','*','detail','detail'],
 ['analysis','routes','*','detail','sources','*','source'],
 ['analysis','routes','*','detail','sources','*','edges','*','edge'],
 ['references','*','reference']
];
function at(obj,path,fn){
 if(obj===null||obj===undefined)return;
 if(!path.length){if(typeof obj!=='object'||Array.isArray(obj))throw Error('prompt record mismatch');fn(obj);return;}
 const [head,...tail]=path;
 if(head==='*'){if(!Array.isArray(obj))throw Error('prompt array mismatch');for(const x of obj)at(x,tail,fn);}
 else if(Object.hasOwn(obj,head))at(obj[head],tail,fn);
}
function transform(payload,defaults,decode){
 // Restore parents before children; otherwise omitted nulls or arrays
 // could change whether the child path is visited.
 for(const entry of pathTemplates){const path=entry.slice(0,-1),kind=entry.at(-1);
 const t=defaults[kind];if(!t)continue;
 at(payload,path,row=>{
 for(const [k,v] of Object.entries(t)){
 if(decode){if(!Object.hasOwn(row,k))row[k]=clone(v);}
 else if(Object.hasOwn(row,k)&&same(row[k],v))delete row[k];
 }
 });
 }
}
function chooseDefaults(raw){
 const chosen={};
 for(const entry of pathTemplates){const path=entry.slice(0,-1),kind=entry.at(-1);
 const t=templates[kind],rows=[];at(raw,path,row=>rows.push(row));
 if(!rows.length)continue;
 const out=chosen[kind]??{};
 for(const [k,v] of Object.entries(t)){
 // Only a field present in EVERY record can be given a shared default.
 // A missing key at the JSON boundary remains missing, not null/false.
 if(rows.every(row=>Object.hasOwn(row,k))&&rows.filter(row=>same(row[k],v)).length>1)out[k]=v;
 }
 if(Object.keys(out).length)chosen[kind]=out;
 }
 // A template shared by two paths may only restore keys that occur in
 // every record at BOTH paths (native/selected queries).
 for(const [kind,t] of Object.entries(chosen)){
 const rows=[];for(const entry of pathTemplates)if(entry.at(-1)===kind)at(raw,entry.slice(0,-1),row=>rows.push(row));
 for(const key of Object.keys(t))if(!rows.every(r=>Object.hasOwn(r,key)))delete t[key];
 if(!Object.keys(t).length)delete chosen[kind];
 }
 return chosen;
}
const guidance='Apply recordDefaults to omitted keys only in their record type (route, nativeQuery/selectedQuery, literal, contact, supply, actor, opposed observation, detail, detail source, source edge, reference). Explicit values override defaults. A null actual effect is unknown; false flags are not proof of an adverse outcome. Summary and reference paths are unchanged.';
export function encodeFormationPrompt(brief){
 const raw=clone(brief),recordDefaults=chooseDefaults(raw),payload=clone(raw);
 transform(payload,recordDefaults,false);
 const plain={format:'plain',payload:raw},sparse={format:'sparse-records',guidance,recordDefaults,payload};
 const prompt=bytes(sparse)<bytes(plain)?sparse:plain;
 return {prompt,metrics:{originalBytes:bytes(raw),promptBytes:bytes(prompt),wrapperBaselineBytes:bytes(plain),savedBytes:bytes(plain)-bytes(prompt),defaultFields:prompt.format==='plain'?0:Object.values(recordDefaults).reduce((n,t)=>n+Object.keys(t).length,0)},actualFormation:null};
}
export function decodeFormationPrompt(prompt){
 if(!prompt||!['plain','sparse-records'].includes(prompt.format)||!prompt.payload||typeof prompt.payload!=='object'||Array.isArray(prompt.payload))throw Error('invalid formation prompt');
 const payload=clone(prompt.payload);
 if(prompt.format==='plain')return payload;
 if(!prompt.recordDefaults||typeof prompt.recordDefaults!=='object'||Array.isArray(prompt.recordDefaults)||prompt.guidance!==guidance)throw Error('invalid formation prompt defaults');
 for(const [kind,t] of Object.entries(prompt.recordDefaults)){
 if(!Object.hasOwn(templates,kind)||!t||typeof t!=='object'||Array.isArray(t)||Object.entries(t).some(([k,v])=>!Object.hasOwn(templates[kind],k)||!same(v,templates[kind][k])))throw Error('invalid formation prompt template');
 }
 transform(payload,prompt.recordDefaults,true);
 return payload;
}
