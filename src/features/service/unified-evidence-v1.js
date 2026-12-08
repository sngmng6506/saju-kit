import {SajuError} from '../../core/error.js';
import {UNIFIED_EXPLANATION_VERSION} from './unified-explanation-v1.js';
export const UNIFIED_EVIDENCE_VERSION='unified-evidence-v1-preview';
const bad=()=>new SajuError('unified-evidence-input','통합 해설 근거 입력을 확인해 주세요.');
const read=(root,path)=>{let v=root;for(const k of path){if(v==null||!Object.hasOwn(v,k))throw bad();v=v[k];}return v;};
// IDs refer only to the original trusted request-local evidence index.
// No input-supplied paths or claims are executed.
export function createUnifiedEvidenceIndex(result){
 if(result?.version!==UNIFIED_EXPLANATION_VERSION)throw bad();
 const references=[],seen=new Set(),status=result.natal.packet.status;
 const add=(kind,path,context={})=>{
  const v=read(result,path);if(v==null)return;
  const key=JSON.stringify(path);if(seen.has(key))throw bad();seen.add(key);
  references.push({id:'U'+(references.length+1),kind,path,...context});
 };
 const fields=(kind,path,keys,context)=>{const o=read(result,path);if(o==null)return;for(const k of keys)if(Object.hasOwn(o,k))add(kind,[...path,k],context);};
 const rows=(kind,path,context={})=>{const a=read(result,path);if(!Array.isArray(a))throw bad();a.forEach((v,i)=>add(kind,[...path,i],context));};
 const n=['natal','packet'];
 add('limitation',['limitations']);add('limitation',[...n,'status']);add('limitation',[...n,'limitations']);add('structural',['chart','pillars']);add('limitation',['chart','completeHour']);
 if(status!=='restricted'){
  add('structural',['chart','structure']);
  for(const k of Object.keys(result.natal.packet.judgment??{}))add('judgment',[...n,'judgment',k]);
  fields('conditional',n,['priority','methodReview','special']);
  for(const [k,kind] of [['units','structural'],['routes','structural'],['actors','structural'],['objectives','conditional'],['conflictReview','conditional'],['recoveryLinks','conditional'],['conditions','conditional'],['alternatives','conditional']])rows(kind,[...n,k]);
  fields('symbolic',n,['domains','auxiliary']);
  rows('conditional',['natal','compound','candidates']);rows('symbolic',['natal','domainContext','candidates']);
  rows('structural',['natal','reference','views']);rows('structural',['natal','routeContext','views']);
  rows('structural',['natal','functionalContext','views']);rows('conditional',['natal','functionalContext','sharedRoots']);
  rows('structural',['natal','synthesis','evidence']);rows('structural',['natal','synthesis','pairIndex']);
  rows('conditional',['natal','synthesis','tensions']);rows('conditional',['natal','synthesis','recoveries']);
  if(result.temporal){
   add('limitation',['temporal','limitations']);
   fields('temporal',['temporal','shared','packet'],['temporal','auxiliary','domains','full'],{scope:'shared-temporal'});
   for(const [i,f] of result.temporal.frames.entries()){
    const p=['temporal','frames',i],context={scope:'frame',frameIndex:i};
    add('temporal',[...p,'target'],context);add('limitation',[...p,'status'],context);
    if(f.status!=='diagnostic')continue;
    fields('temporal',[...p,'packet'],['temporal','auxiliary','domains','full'],context);
    for(const k of ['rows','dependencies','alternatives'])rows('temporal',[...p,'temporalContext',k],context);
    rows('temporal',[...p,'rescues'],context);
   }
   for(const [i,t] of result.temporal.transitions.entries())if(t.status==='diagnostic')add('temporal',['temporal','transitions',i],{scope:'transition',fromIndex:t.fromIndex,toIndex:t.toIndex});
  }
 }
 // Supplemental evidence appended after legacy enumeration.
 if(status!=='restricted'){
  fields('structural',['natal','reference'],['actors','graph','sources','comparisons','selectedPositions']);
  fields('structural',['natal','synthesis'],['viewPositions']);
  if(result.temporal){
   for(const [i,f] of result.temporal.frames.entries()){
    const p=['temporal','frames',i],context={scope:'frame',frameIndex:i};
    if(f.status!=='diagnostic')fields('temporal',[...p,'packet'],['temporal'],context);
    if(f.status==='diagnostic')rows('temporal',[...p,'features'],context);
   }
  }
 }
 return {version:UNIFIED_EVIDENCE_VERSION,sourceVersion:UNIFIED_EXPLANATION_VERSION,status,references,selectionAuthority:false,semanticValidation:false,limitations:['request-local-ids','trusted-result-and-index-only','reference-existence-not-semantic-support','restricted-claims-limited-to-pillars-and-limitations','not-exhaustive-leaf-index']};
}
export function resolveUnifiedEvidence(result,index,id){
 if(result?.version!==UNIFIED_EXPLANATION_VERSION||index?.version!==UNIFIED_EVIDENCE_VERSION||typeof id!=='string')throw bad();
 const ref=index.references.find(r=>r.id===id);if(!ref)return null;
 return structuredClone(read(result,ref.path));
}
