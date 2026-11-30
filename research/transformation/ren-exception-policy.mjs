import {observeCompetition} from './competition.mjs';
import {evaluateTransformationQuality} from './transformation-quality.mjs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

const slots=['year','month','day','hour'];
const fireSource='ren-heavenly-stems-wugui-visible-fire-v1';
const fireUrl='https://zh.wikisource.org/zh-hans/滴天髓闡微';
const competitionSource='ren-huaxiang-controlled-competition-v1';
const competitionUrl='https://guoxue3000.com/tw/books/378/chapters/51';
export function reviewRenExceptions({saju}={}){
 const stems=slots.map(k=>saju.pillars[k]?.stem??null);
 const competition=observeCompetition(stems);
 const force=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(force);
 const reviews=[];
 for(const c of competition.candidates.filter(x=>x.includesDay)){
  const extras=slots.filter(s=>!c.participants.includes(s));
  if(c.target==='fire'){
   const visibleFire=extras.filter(s=>['병','정'].includes(saju.pillars[s]?.stem));
   const matched=visibleFire.length?true:extras.some(s=>!saju.pillars[s])?null:false;
   const evidence=matched===true?[{id:c.id+'/visible-fire',candidateId:c.id,sourceId:fireSource,axis:'genuine',sign:'support',clauseRef:fireUrl+'#癸水',observationRef:JSON.stringify(visibleFire.map(s=>[s,saju.pillars[s].stem]))}]:[];
   reviews.push({candidateId:c.id,sourceId:fireSource,sourceUrl:fireUrl,visibleFire,matched,
    quality:evaluateTransformationQuality({candidateId:c.id,sourceId:fireSource,evidence}),
    limitations:['literal-visible-fire-clause-only','competition-and-effective-formation-unresolved'],formationStatus:'unresolved',decisionAuthority:false});
  }
  if(c.target==='earth'&&stems[2]==='갑'){
   const rivals=extras.filter(s=>['갑','을'].includes(saju.pillars[s]?.stem));
   const rows=rivals.map(s=>{
    const target='visible:'+s;
    const edges=relative.edges.filter(e=>e.kind==='control'&&e.to===target);
    return {position:s,controlRoutes:edges.map(e=>({id:e.id,from:e.from,screen:e.screen,blockers:e.blockers})),effectiveControl:null};
   });
   reviews.push({candidateId:c.id,sourceId:competitionSource,sourceUrl:competitionUrl,rivals:rows,
    matched:rivals.length&&rows.every(r=>r.controlRoutes.length)?true:rivals.length&&!force.completeHour?null:rivals.length?false:null,
    quality:evaluateTransformationQuality({candidateId:c.id,sourceId:competitionSource}),
    limitations:['case-derived-structural-motif-not-sufficient-rule','effective-rival-control-unresolved'],formationStatus:'unresolved',decisionAuthority:false});
  }
 }
 return {version:'ren-exception-policy-v1',reviews,decisionAuthority:false};
}
