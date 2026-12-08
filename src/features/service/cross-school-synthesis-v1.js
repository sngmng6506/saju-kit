import {analyzeCrossSchoolReview,CROSS_SCHOOL_REVIEW_VERSION} from './cross-school-review-v1.js';
import {analyzeCrossSchoolTimeline,CROSS_SCHOOL_TIMELINE_VERSION} from './cross-school-timeline-v1.js';
import {SajuError} from '../../core/error.js';
export const CROSS_SCHOOL_SYNTHESIS_VERSION='cross-school-synthesis-v1-preview';
const bad=()=>new SajuError('cross-school-synthesis-input','학파 통합 근거 정책과 조회 범위를 확인해 주세요.');
const key=JSON.stringify;
const modules=['mangpai','bodyUse','flow','imagery','virtual','palace','dynamic'];
export function analyzeCrossSchoolSynthesis(input){
 if(!input||input.policy!==CROSS_SCHOOL_SYNTHESIS_VERSION||input.target!==undefined)throw bad();
 const temporal=input.targets!==undefined?analyzeCrossSchoolTimeline({...input,policy:CROSS_SCHOOL_TIMELINE_VERSION}):null;
 const natal=temporal?.natal??analyzeCrossSchoolReview({...input,policy:CROSS_SCHOOL_REVIEW_VERSION});
 const {natal:duplicate,...timeline}=temporal??{};
 return {version:CROSS_SCHOOL_SYNTHESIS_VERSION,status:temporal?.status??natal.status,completeHour:natal.completeHour,natal,timeline:temporal?timeline:null,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['source-records-not-independent-confirmation','scoped-selection-not-negative-evidence','symbolic-and-structural-scopes-distinct','no-school-ranking-or-event-prediction']};
}
function natalSources(r){
 const a=r.action.modules,s=r.symbolic.modules,lookup=new Map();
 const add=(module,kind,rows,id=x=>x.id)=>{for(const row of rows)lookup.set(key([module,kind,id(row)]),row);};
 add('mangpai','work',a.mangpai.candidates);
 add('bodyUse','pair',a.bodyUse.pairs);
 for(const c of a.bodyUse.contexts)add('bodyUse','scenario',c.scenarios,x=>key([c.id,x.id]));
 add('flow','generation-path',a.flow.base.base.paths.flatMap(p=>p.witnesses));
 add('flow','remedy',a.flow.alternatives);
 add('imagery','symbol',s.imagery.occurrences);
 add('imagery','common-group',s.imagery.commonGroups);
 add('imagery','composition',s.imagery.compositions);
 add('imagery','carrying',s.imagery.carrying,x=>x.position);
 add('imagery','substitution',s.imagery.substitution,x=>key([x.stemActorId,x.branchPosition,x.kind]));
 add('virtual','concealed-combination',s.virtual.concealed.combinations);
 add('virtual','school-contact',s.virtual.concealed.schoolContacts);
 add('virtual','target-witness',s.virtual.witnesses);
 for(const p of s.palace.palaces)add('palace','occupant',p.occupants,x=>key([p.id,x.id]));
 return lookup;
}
export function selectCrossSchoolEvidence(result,query={}){
 if(result?.version!==CROSS_SCHOOL_SYNTHESIS_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['frameIndex','module','kind','actorId','branchId','virtualTargetId','transitLayer','includeContext','recordId'].includes(k)))throw bad();
 const {frameIndex,module,kind,actorId,branchId,virtualTargetId,transitLayer,recordId,includeContext=false}=query;
 if(typeof includeContext!=='boolean'||module!==undefined&&!modules.includes(module)||[kind,actorId,branchId,virtualTargetId,recordId].some(x=>x!==undefined&&(typeof x!=='string'||!x.length))||transitLayer!==undefined&&!['daeun','seun','wolun','ilun'].includes(transitLayer))throw bad();
 const r=result.natal,identity=r.action.identity;
 const flags={version:CROSS_SCHOOL_SYNTHESIS_VERSION,query,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:result.limitations};
 const match=x=>(module===undefined||x.module===module)&&(kind===undefined||x.kind===kind)&&(recordId===undefined||x.id===recordId);
 if(frameIndex===undefined){
 if(transitLayer!==undefined)throw bad();
 const rows=[...r.action.rows,...r.symbolic.rows].filter(x=>match(x)&&(actorId===undefined||x.actorIds.includes(actorId)||includeContext&&x.contextActorIds.includes(actorId))&&(branchId===undefined||x.branchIds?.includes(branchId)||includeContext&&x.contextBranchIds?.includes(branchId))&&(virtualTargetId===undefined||x.virtualTargetIds?.includes(virtualTargetId)));
 const lookup=natalSources(r);
 const records=rows.map(row=>{const source=lookup.get(row.id);if(!source)throw Error('cross-school source record missing');return {row,source};});
 const edgeIds=new Set(rows.flatMap(x=>x.edgeIds??[])),edges=r.action.edges.filter(x=>edgeIds.has(x.id));
 const actorIds=new Set([...rows.flatMap(x=>[...x.actorIds,...x.contextActorIds]),...edges.flatMap(x=>[x.from,x.to])]);
 const branchIds=new Set(rows.flatMap(x=>[...(x.branchIds??[]),...(x.contextBranchIds??[])]));
 const targets=new Set(rows.flatMap(x=>x.virtualTargetIds??[]));
 const virtualTargets=r.symbolic.virtualTargets.filter(x=>targets.has(x.id));
 for(const t of virtualTargets)for(const id of t.filledBranchIds)branchIds.add(id);
 return structuredClone({...flags,status:r.status,scope:'natal',records,evidence:{actors:identity.actors.filter(x=>actorIds.has(x.id)),branches:identity.branches.filter(x=>branchIds.has(x.id)),virtualTargets,edges}});
 }
 if(!Number.isInteger(frameIndex)||!result.timeline||frameIndex<0||frameIndex>=result.timeline.frames.length||actorId!==undefined||branchId!==undefined||virtualTargetId!==undefined||includeContext)throw bad();
 const f=result.timeline.frames[frameIndex],m=result.timeline.modules;
 const fields={mangpai:{work:'workCandidates','contact-trigger':'contactTriggers'},bodyUse:{remedy:'newPaths'},flow:{'generation-path':'newPaths',remedy:'remedies'},virtual:{'target-contact':'contacts'},dynamic:{'natal-contact':'links'}};
 const rows=f.rows.filter(x=>match(x)&&(transitLayer===undefined||x.required.some(l=>l.layer===transitLayer)));
 const records=rows.map(row=>{
 const source=m[row.module].frames[frameIndex][fields[row.module][row.kind]].find(x=>x.id===row.sourceId);
 if(!source)throw Error('cross-school temporal source missing');
 return {row,source};
 });
 const allowed=x=>(module===undefined||x.refs.some(r=>r.module===module))&&(transitLayer===undefined||x.required.some(l=>l.layer===transitLayer));
 // Graph context is not claimed to be a direct witness of a selected record.
 const edges=f.edges.filter(allowed),contacts=f.contacts.filter(allowed);
 const nodeIds=new Set(edges.flatMap(x=>[x.from,x.to]));
 return structuredClone({...flags,status:f.status,scope:'temporal',target:f.target,records,layers:f.layers,missingLayers:f.missingLayers,evidence:{nodes:(f.nodes??[]).filter(n=>nodeIds.has(n.id)),edges,contacts},contextScope:'module-layer-context-not-record-specific'});
}
