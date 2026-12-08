import {analyzeImageryComposition,projectImageryComposition,IMAGERY_COMPOSITION_VERSION} from './imagery-composition-v1.js';
import {MANGPAI_IMAGERY_CONVENTION} from './imagery-relations-v1.js';
import {listPalaceStarDefinitions,PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {tenGodForStem} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';

export const IMAGERY_SYNTHESIS_VERSION='imagery-synthesis-v1-preview';
const bad=()=>new SajuError('imagery-synthesis-input','물상 종합 정책과 선택 범위를 확인해 주세요.');
function options(input){
 if(!input||input.policy!==IMAGERY_SYNTHESIS_VERSION||(input.palaceConvention!==undefined&&input.palaceConvention!==PALACE_STARS_CONVENTION))throw bad();
 return {...input,policy:IMAGERY_COMPOSITION_VERSION};
}
export function analyzeImagerySynthesis(input){return build(analyzeImageryComposition(options(input)),input.palaceConvention);}
export function projectImagerySynthesis(result,input){return build(projectImageryComposition(result,options(input)),input.palaceConvention);}
function build(composition,palaceConvention){
 const v2=composition.base,v1=v2.base,p=v1.imagery,k=p.knowledge;
 const definitions=palaceConvention?listPalaceStarDefinitions():[];
 const groups=Object.entries(v2.commonImagery).filter(([key])=>key.endsWith('Groups')).flatMap(([kind,rows])=>rows.map(row=>({...row,id:JSON.stringify([kind,row.key]),kind})));
 const occurrences=v2.occurrences.map(o=>{
  const actor=k.actors.find(a=>a.id===o.id),layer=o.layer==='visible'?'stem':'branch';
  const d=definitions.find(d=>d.position===o.position&&d.layer===layer);
  const schoolTenGod=d&&actor?(d.id==='day-stem'?tenGodForStem('경',actor.stem):actor.tenGod):null;
  return {...o,canonicalTenGod:actor?.tenGod??null,hiddenRole:actor?.hiddenRole??null,palace:d?{id:d.id,schoolTenGod,schoolReference:actor?(d.id==='day-stem'?'fixed-geng-subject':'actual-day-stem'):null}:null};
 });
 const slots=p.slots.map(s=>({...s,branchOccurrenceId:s.available?'branch:'+s.position:null}));
 const base={version:IMAGERY_SYNTHESIS_VERSION,convention:MANGPAI_IMAGERY_CONVENTION,palaceConvention:palaceConvention??null,status:composition.status,completeHour:composition.completeHour,selectedPositions:p.selectedPositions,slots,occurrences,
 knowledge:k.knowledge,sources:[...k.sources,...(p.nayinImages.length?[p.source]:[])],pillars:p.entries,nayinImages:p.nayinImages,palaces:definitions.filter(d=>occurrences.some(o=>o.palace?.id===d.id)),
 carrying:v1.carrying,substitution:v1.substitution,dayConnections:v2.dayConnections,commonGroups:groups,compositions:composition.compositions,
 sourcePolicy:v1.sourcePolicy,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:[...new Set([...k.limitations,...p.limitations,...v1.limitations,...v2.limitations,...composition.limitations,'compact-summary-not-lossless','palace-school-explicit-opt-in','physical-branch-not-hidden-actor','shared-evidence-not-independent','no-imagery-ranking'])]};
 return structuredClone(base);
}
export function selectImageryEvidence(result,{policy,occurrenceId}={}){
 if(result?.version!==IMAGERY_SYNTHESIS_VERSION||policy!==IMAGERY_SYNTHESIS_VERSION||typeof occurrenceId!=='string')throw bad();
 const focus=result.occurrences.find(o=>o.id===occurrenceId);if(!focus)return null;
 const groups=result.commonGroups.filter(g=>g.occurrenceIds.includes(occurrenceId));
 const primary=result.compositions.filter(c=>c.occurrenceIds.includes(occurrenceId));
 const ids=new Set(primary.flatMap(c=>[c.id,...c.overlappingClashIds]));
 const compositions=result.compositions.filter(c=>ids.has(c.id));
 const substitution=result.substitution.filter(s=>s.stemActorId===occurrenceId||'branch:'+s.branchPosition===occurrenceId);
 const carrying=result.carrying.filter(c=>c.stemActorId===occurrenceId||'branch:'+c.position===occurrenceId);
 const dayConnections=result.dayConnections.filter(c=>carrying.some(x=>x.position===c.position)||c.evidence.some(e=>e.from===occurrenceId||e.to===occurrenceId));
 const used=new Set([occurrenceId,...groups.flatMap(g=>g.occurrenceIds),...compositions.flatMap(c=>c.occurrenceIds),...substitution.flatMap(s=>[s.stemActorId,'branch:'+s.branchPosition]),...carrying.flatMap(c=>[c.stemActorId,'branch:'+c.position]),...dayConnections.flatMap(c=>['visible:'+c.position,'branch:'+c.position,...c.evidence.flatMap(e=>[e.from,e.to])])]);
 const positions=new Set(result.occurrences.filter(o=>used.has(o.id)).map(o=>o.position));
 // Include all constituents of referenced physical slots so their IDs resolve.
 const occurrences=result.occurrences.filter(o=>positions.has(o.position));
 const slots=result.slots.filter(s=>positions.has(s.position));
 const pillars=result.pillars.filter(p=>slots.some(s=>s.pillarId===p.id));
 const nayinImages=result.nayinImages.filter(n=>pillars.some(p=>p.nayinImageId===n.id));
 const knowledge=result.knowledge.filter(k=>occurrences.some(o=>o.symbol===k.id||o.functional===k.id||'ten-god:'+o.canonicalTenGod===k.id));
 const sources=result.sources.filter(s=>knowledge.some(k=>k.facets.some(f=>f.sourceId===s.id))||nayinImages.some(n=>n.sourceId===s.id));
 const palaces=result.palaces.filter(p=>occurrences.some(o=>o.palace?.id===p.id));
 return structuredClone({version:result.version,convention:result.convention,palaceConvention:result.palaceConvention,status:result.status,completeHour:result.completeHour,focus,occurrences,slots,pillars,nayinImages,knowledge,sources,palaces,carrying,substitution,dayConnections,commonGroups:groups,compositions,sourcePolicy:result.sourcePolicy,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:[...result.limitations,'focused-selection-not-negative-evidence','supporting-slot-context-not-all-its-relations']});
}
