import {analyzeCrossSchoolIdentity,bindCrossSchoolActor,CROSS_SCHOOL_IDENTITY_VERSION} from './cross-school-identity-v1.js';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from './comprehensive-chart-v1.js';
import {projectImagerySynthesis,IMAGERY_SYNTHESIS_VERSION} from './imagery-synthesis-v1.js';
import {MANGPAI_IMAGERY_CONVENTION} from './imagery-relations-v1.js';
import {projectVirtualSynthesis,VIRTUAL_SYNTHESIS_VERSION} from './virtual-synthesis-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {projectPalaceStarKnowledge,PALACE_STAR_KNOWLEDGE_VERSION} from './palace-star-knowledge-v1.js';
import {PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {SajuError} from '../../core/error.js';

export const CROSS_SCHOOL_SYMBOLIC_VERSION='cross-school-symbolic-v1-preview';
const unique=xs=>[...new Set(xs)],key=JSON.stringify;
const bad=()=>new SajuError('cross-school-symbolic-input','학파 간 상징 근거 정책과 관례를 확인해 주세요.');
export function analyzeCrossSchoolSymbolic(input){
 if(!input||input.policy!==CROSS_SCHOOL_SYMBOLIC_VERSION||input.imageryConvention!==MANGPAI_IMAGERY_CONVENTION||input.virtualConvention!==VIRTUAL_BRANCHES_CONVENTION||input.palaceConvention!==PALACE_STARS_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
 const {birth,birthBasis}=input;
 const identity=analyzeCrossSchoolIdentity({birth,birthBasis,policy:CROSS_SCHOOL_IDENTITY_VERSION});
 const chart=analyzeComprehensiveChart({birth,birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const imagery=projectImagerySynthesis(chart,{policy:IMAGERY_SYNTHESIS_VERSION,convention:input.imageryConvention,palaceConvention:input.palaceConvention});
 const virtual=projectVirtualSynthesis(chart,{policy:VIRTUAL_SYNTHESIS_VERSION,convention:input.virtualConvention});
 const palace=projectPalaceStarKnowledge(chart,{policy:PALACE_STAR_KNOWLEDGE_VERSION,convention:input.palaceConvention});
 const actors=new Map(identity.actors.map(a=>[a.id,a])),branches=new Map(identity.branches.map(b=>[b.id,b]));
 for(const a of [...virtual.concealed.actors,...palace.actors])if(bindCrossSchoolActor(identity,a).status!=='bound')throw Error('symbolic actor identity mismatch');
 for(const o of imagery.occurrences){
 const a=actors.get(o.id),b=branches.get(o.id);
 if(o.layer==='branch'?(!b||b.position!==o.position||b.element!==o.element||o.symbol!=='branch:'+b.branch):(!a||a.position!==o.position||a.layer!==o.layer||a.element!==o.element||o.symbol!=='stem:'+a.stem||o.canonicalTenGod!==a.canonicalTenGod||o.hiddenRole!==a.hiddenRole))throw Error('imagery occurrence identity mismatch');
 }
 const targets=new Map(virtual.targets.map(t=>['virtual:'+t.branch,t]));
 const rows=[];
 const add=(module,kind,sourceId,ids,contextIds=[],targetIds=[])=>{
 for(const id of [...ids,...contextIds])if(!actors.has(id)&&!branches.has(id))throw Error('symbolic occurrence reference mismatch');
 if(targetIds.some(id=>!targets.has(id)))throw Error('virtual target reference mismatch');
 rows.push({id:key([module,kind,sourceId]),module,kind,sourceId,actorIds:unique(ids.filter(id=>actors.has(id))),branchIds:unique(ids.filter(id=>branches.has(id))),contextActorIds:unique(contextIds.filter(id=>actors.has(id))),contextBranchIds:unique(contextIds.filter(id=>branches.has(id))),virtualTargetIds:unique(targetIds),independentEvidence:false,actualEffect:null});
 };
 for(const o of imagery.occurrences)add('imagery','symbol',o.id,[o.id]);
 for(const g of imagery.commonGroups)add('imagery','common-group',g.id,g.occurrenceIds);
 for(const c of imagery.compositions)add('imagery','composition',c.id,c.occurrenceIds);
 for(const c of imagery.carrying)add('imagery','carrying',c.position,[c.stemActorId,'branch:'+c.position]);
 for(const c of imagery.substitution)add('imagery','substitution',key([c.stemActorId,c.branchPosition,c.kind]),[c.stemActorId,'branch:'+c.branchPosition]);
 for(const c of virtual.concealed.combinations)add('virtual','concealed-combination',c.id,c.actorIds);
 for(const c of virtual.concealed.schoolContacts)add('virtual','school-contact',c.id,c.positions.map(p=>'branch:'+p));
 for(const w of virtual.witnesses){
 // Anchors are pillar positions, not a claim that every constituent participates.
 const anchorIds=w.anchors.flatMap(p=>['visible:'+p,'branch:'+p]).filter(id=>actors.has(id)||branches.has(id));
 const filled=w.filledPositions.map(p=>'branch:'+p);
 add('virtual','target-witness',w.id,[],[...anchorIds,...filled],['virtual:'+w.branch]);
 }
 for(const p of palace.palaces){
 if(!p.available)continue;
 for(const o of p.occupants)add('palace','occupant',key([p.id,o.id]),[o.id],p.layer==='branch'?['branch:'+p.position]:[]);
 }
 const index=(items,direct,context)=>items.map(x=>({id:x.id,recordIds:rows.filter(r=>r[direct].includes(x.id)).map(r=>r.id),contextRecordIds:rows.filter(r=>r[context]?.includes(x.id)).map(r=>r.id)}));
 const virtualTargets=[...targets].map(([id,t])=>({id,branch:t.branch,sourceId:t.id,natalPresence:t.natalPresence,filledBranchIds:t.filledPositions.map(p=>'branch:'+p),actualActor:null}));
 return {version:CROSS_SCHOOL_SYMBOLIC_VERSION,status:identity.status,completeHour:identity.completeHour,identity,modules:{imagery,virtual,palace},rows,virtualTargets,actorIndex:index(identity.actors,'actorIds','contextActorIds'),branchIndex:index(identity.branches,'branchIds','contextBranchIds'),virtualIndex:index(virtualTargets,'virtualTargetIds','unused'),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['physical-branch-not-hidden-actor','virtual-target-not-observed-occurrence','anchor-position-context-not-direct-participation','palace-school-label-not-canonical-ten-god','symbolic-cooccurrence-not-effective-action','shared-evidence-not-independent','no-personal-trait-or-event-inference']};
}
