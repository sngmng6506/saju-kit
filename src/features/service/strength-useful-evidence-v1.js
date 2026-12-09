import {getSaju} from '../../core/calendar.js';
import {stemInfo} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeUsefulElementAuthorityV4,USEFUL_ELEMENT_AUTHORITY_V4_VERSION} from '../useful-element/five-method-authority.js';
export const STRENGTH_USEFUL_EVIDENCE_VERSION='strength-useful-evidence-v1-preview';
const unique=xs=>[...new Set(xs)];
export function analyzeStrengthUsefulEvidence(input){
 if(!input||input.policy!==STRENGTH_USEFUL_EVIDENCE_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||input.targets!==undefined)throw new SajuError('strength-useful-evidence-input','강약 용신 연계 정책과 원국 입력을 확인해 주세요.');
 const saju=getSaju(input.birth),completeHour=saju.pillars.hour!==null;
 const authority=analyzeUsefulElementAuthorityV4({saju,birth:input.birth,birthBasis:input.birthBasis,policy:USEFUL_ELEMENT_AUTHORITY_V4_VERSION});
 const balance=authority.review.methods.balance,matrix=authority.fiveMethodReview;
 const restricted=input.birthBasis==='provisional-chart';
 const status=restricted?'restricted':!completeHour||balance.status==='unavailable'||matrix.methods.some(m=>m.status==='partial'||m.status==='unavailable')?'partial':'diagnostic';
 const observations=new Map((balance.observations??[]).map(o=>[o.element,o]));
 const requirements=new Map((authority.sourceReview.climate.requirementContext?.requirements??[]).map(r=>[r.stem,r]));
 const branches=restricted?[]:balance.branches.map(b=>{
 const candidates=new Map(b.candidates.map(c=>[c.element,c]));
 const membership=element=>candidates.has(element)?'candidate':'outside-candidates';
 const elements=matrix.elements.map(e=>{
 const c=candidates.get(e.element);
 const native=e.balanceBranches.find(x=>x.direction===b.assumedDirection);
 if(!native||native.candidate!==Boolean(c))throw Error('strength useful balance mismatch');
 return {element:e.element,membership:membership(e.element),observation:observations.get(e.element)??null,
 balanceCandidate:c??null,patternAssistants:e.patternAssistants,patternAnchors:e.patternAnchors,
 mediationPaths:e.mediationPaths,remedyPaths:e.remedyPaths,actualEffect:null};
 });
 // Preserve the source's grouping, not a flattened union of its stems.
 // Missing grouping is not evidence for conjunction or disjunction.
 const climateRefs=authority.sourceReview.candidates.map(c=>{
 const project=stems=>{
 const members=stems.map(stem=>{
 const element=stemInfo(stem).element,r=requirements.get(stem);
 return {stem,element,membership:membership(element),requirementObserved:Boolean(r),exactVisiblePositions:r?.exactVisible??[],exactRootOutsideClash:r?.exactRootOutsideClash??null,dayReferenceMatches:r?.dayReferenceMatches??null,actualSupply:null};
 });
 const overlap=unique(members.filter(m=>m.membership==='candidate').map(m=>m.element)),outside=unique(members.filter(m=>m.membership==='outside-candidates').map(m=>m.element));
 return {members,overlap,outside,coverage:!members.length?'empty':!outside.length?'all':overlap.length?'mixed':'none',actualAdequacy:null};
 };
 return {candidateId:c.id,kind:c.kind,when:c.when,groups:c.groups===null?null:c.groups.map(project),ungrouped:c.groups===null?project(c.stems):null,conditionResolved:false,actualUse:null};
 });
 return {assumedDirection:b.assumedDirection,source:balance.strength?.direction===null?'unresolved-strength-branch':'native-strength-hypothesis',elements,climateRefs,selectionAuthority:false,selectedElement:null};
 });
 return {version:STRENGTH_USEFUL_EVIDENCE_VERSION,status,completeHour,authority,strength:restricted?null:balance.strength,branches,selectionAuthority:false,empiricallyValidated:false,usefulElement:null,actualOutcome:null,limitations:['ordinary-chart-assumption','native-strength-policy-preserved','source-group-coverage-not-adequacy','exact-stem-not-element-substitution','pattern-anchor-not-favorable-element','outside-candidates-not-unfavorable','shared-observation-not-independent-evidence','no-method-vote-or-selection']};
}
