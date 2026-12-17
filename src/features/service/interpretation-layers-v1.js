import {validateInterpretationDraft} from './interpretation-plan-v1.js';
// V20: editorial grouping and feature coverage, not a further formation judgment.
export const INTERPRETATION_LAYERS_VERSION='interpretation-layers-v1-preview';
const layerDefinitions=[
 {id:'core',label:'핵심 통변',sections:['foundation','primary-classification','alternative-hypotheses','formation-conditions','strength-and-methods','conditional-tensions']},
 {id:'distinctive',label:'구조적 특수성',sections:['surface-structure']},
 {id:'extended',label:'확장 통변',sections:['latent-structure','temporal','supplementary']}
];
const positions=new Set(['year','month','day','hour']);
const profiles=['concise','standard','extended'];
const list=x=>Array.isArray(x)?x:[];
// Named candidates are observed surface features only when each required atom
// has concrete visible evidence. A structural-match token alone is insufficient.
const surfaceVariant=v=>v.status==='structural-match'&&list(v.required).length>0&&v.required.every(r=>r.state==='observed'&&list(r.witnesses).length>0&&r.witnesses.every(w=>positions.has(w.position)&&['stem','branch'].includes(w.field)));
function collectFeatures(brief,plan,classical){
 const n=brief.natal;if(!n)return [];
 const known=new Map(plan.claims.map(c=>[c.id,c])),features=[];
 const add=f=>{if(!known.has(f.claimId))throw Error('feature claim missing');features.push({...f,actualFormation:null,actualOutcome:null});};
 for(const [i,x] of n.surface.entries())add({id:'surface:'+x.patternId,claimId:'surface:'+x.patternId,kind:'surface-ten-god',name:x.name,modality:'observation',scope:'observed-structure-not-formation',briefPointer:'/natal/surface/'+i,localPatternIds:list(x.localPatternIds)});
 if(n.hourSingle?.status==='structural-match'){
  add({id:'hour-screen',claimId:'hour-screen',kind:'hour-uniqueness',name:n.hourSingle.label,modality:'observation',scope:'surface-and-expanded-comparison-not-classical-formation',briefPointer:'/natal/hourSingle',localPatternIds:[]});
 }
 for(const [i,x] of n.namedPatterns.items.entries()){
  // Functional catalog rows duplicate surface/latent narrative and may be
  // hidden-only. Never re-promote them as named visible specialities.
  if(x.family!=='named'||x.status!=='structural-match'||x.presentation?.mayDescribeObservedStructure!==true)continue;
  const visible=list(x.variants).filter(surfaceVariant);if(!visible.length)continue;
  const k=classical.patterns.findIndex(p=>p.id===x.id),native=classical.patterns[k];
  if(!native||native.family!=='named'||typeof native.literature?.name!=='string')continue;
  add({id:'named:'+x.id,claimId:'named',kind:'named-observed-structure',name:native.literature.name,modality:'context-only',scope:'visible-named-observation-not-formation',briefPointer:'/natal/namedPatterns/items/'+i,nativePointer:'/modules/classicalPatterns/patterns/'+k+'/literature',variantIds:visible.map(v=>v.id),nameAttribution:x.presentation.nameAttribution,mayAttributeNameToClassicalText:x.presentation.mayAttributeNameToClassicalText===true,mayClaimFormation:false,localPatternIds:[]});
 }
 if(new Set(features.map(f=>f.id)).size!==features.length)throw Error('feature identity collision');
 return features;
}
export function projectInterpretationLayers(brief,plan,classical){
 const features=collectFeatures(brief,plan,classical),featureParents=new Set(features.map(f=>f.claimId));
 const layerOf=c=>c.id==='named'&&featureParents.has('named')?'distinctive':layerDefinitions.find(l=>l.sections.includes(c.section))?.id;
 if(plan.claims.some(c=>!layerOf(c)))throw Error('unmapped interpretation section');
 const byId=new Map(plan.claims.map(c=>[c.id,c]));
 const orderedClaims=plan.sections.flatMap(s=>s.claimIds).map(id=>byId.get(id));
 if(orderedClaims.length!==plan.claims.length||orderedClaims.some(c=>!c)||new Set(orderedClaims.map(c=>c.id)).size!==plan.claims.length)throw Error('invalid plan claim order');
 const required=new Set(orderedClaims.filter(c=>c.required||featureParents.has(c.id)).map(c=>c.id));
 const layers=layerDefinitions.map(l=>{
  const claims=orderedClaims.filter(c=>layerOf(c)===l.id);
  return {id:l.id,label:l.label,claimIds:claims.map(c=>c.id),requiredClaimIds:claims.filter(c=>required.has(c.id)).map(c=>c.id),optionalClaimIds:claims.filter(c=>!required.has(c.id)).map(c=>c.id),featureIds:l.id==='distinctive'?features.map(f=>f.id):[]};
 });
 const deliveryProfiles=profiles.map(id=>{
  const suggested=orderedClaims.filter(c=>!required.has(c.id)&&(id==='extended'||(id==='standard'&&(layerOf(c)!=='extended'||c.id==='body'||c.id.endsWith(':touqing')))));
  const selected=new Set([...required,...suggested.map(c=>c.id)]);
  return {id,requiredClaimIds:orderedClaims.filter(c=>required.has(c.id)).map(c=>c.id),suggestedClaimIds:suggested.map(c=>c.id),selectedClaimIds:layers.flatMap(l=>l.claimIds.filter(c=>selected.has(c))),requiredFeatureIds:features.map(f=>f.id),omittedOptionalClaimIds:orderedClaims.filter(c=>!selected.has(c.id)).map(c=>c.id)};
 });
 return {version:INTERPRETATION_LAYERS_VERSION,status:brief.status,sourceVersion:plan.version,
  defaultProfile:'standard',layers,featuredStructures:features,deliveryProfiles,
  sourceCoverage:{namedCatalogOmitted:brief.natal?.namedPatterns.omitted??0,visibleNamedFeatureCount:features.filter(f=>f.kind==='named-observed-structure').length,requestedFrames:brief.requested.temporalFrames},
  guidance:['각 계층은 통변 구성이지 성립 확률이나 강도 순위가 아니다.','핵심 통변에서 원국·격국·강약·용신·성패구응과 가설 충돌을 유지한다.','구조적 특수성은 표면 조합과 정확한 관측만 설명하며 성격·성향·길흉을 확정하지 않는다.','확장 계층의 필수 행운·잠재 구조 조건은 간략 모드에서도 생략하지 않는다.','명명 구조의 명칭 귀속 제한과 지장간의 잠재 범위를 유지한다.'],
  limitations:['editorial-projection-not-native-reclassification','profile-omission-not-evidence-absence','named-catalog-bounded-by-v16-brief','feature-declarations-not-free-text-evaluation'],selectionAuthority:false,empiricallyValidated:false,actualOutcome:null};
}
// Use trusted API packets; structural coverage does not prove free-text entailment.
export function validateLayeredInterpretationDraft(packet,draft){
 if(packet?.layers?.version!==INTERPRETATION_LAYERS_VERSION||!draft||!Array.isArray(draft.claims)||!Array.isArray(draft.features))throw TypeError('layered packet and draft arrays required');
 const profile=packet.layers.deliveryProfiles.find(p=>p.id===draft.profileId);
 if(!profile)throw TypeError('unknown interpretation profile');
 const claimReview=validateInterpretationDraft(packet.plan,draft.claims);
 const actualClaims=new Set(draft.claims.map(c=>c?.claimId));
 const missingProfileClaimIds=profile.requiredClaimIds.filter(id=>!actualClaims.has(id));
 const expected=new Map(packet.layers.featuredStructures.map(f=>[f.id,f])),seen=new Set(),valid=new Set(),featureErrors=[];
 for(const [index,f] of draft.features.entries()){
  const e=expected.get(f?.featureId);
  if(!e){featureErrors.push({index,code:'unknown-feature',featureId:f?.featureId??null});continue;}
  const before=featureErrors.length;
  if(seen.has(e.id))featureErrors.push({index,code:'duplicate-feature',featureId:e.id});
  if(f.modality!==e.modality)featureErrors.push({index,code:'feature-modality-mismatch',featureId:e.id});
  if(f.briefPointer!==e.briefPointer)featureErrors.push({index,code:'feature-scope-mismatch',featureId:e.id});
  seen.add(e.id);if(before===featureErrors.length)valid.add(e.id);
 }
 const missingFeatureIds=profile.requiredFeatureIds.filter(id=>!valid.has(id));
 return {status:claimReview.status==='structural-pass'&&!missingProfileClaimIds.length&&!featureErrors.length&&!missingFeatureIds.length?'structural-pass':'review-required',claimReview,missingProfileClaimIds,featureErrors,missingFeatureIds,freeTextValidated:false,actualOutcome:null};
}
