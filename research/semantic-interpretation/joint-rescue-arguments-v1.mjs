// Bind exact owner propositions without transferring structural signs to effects.
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {projectRescueObligations} from './joint-rescue-obligations-v1.mjs';
const key=JSON.stringify;
const fail=()=>{throw new Error('Invalid rescue argument evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
export function projectRescueArguments(review,sample,capacity,argumentReview){
 const o=projectRescueObligations(review,sample,capacity);
 const a=argumentReview;
 if(a?.status!==capacity.status||a.selectionAuthority!==false||a.effective!==null||a.completeHour!==(capacity.status==='diagnostic')||a.scope!=='visible-literal-actions-only')fail();
 const replay=evaluateArguments({scope:a.completeHour?'complete':'partial',propositions:a.propositions,evidence:a.evidence,rules:a.rules});
 if(replay.status!==a.status||key(replay.judgments)!==key(a.judgments))fail();
 const judgments=index(replay.judgments,j=>j.id),actions=index(a.actions,x=>key([x.kind,x.from,x.to]));
 const actors=index(capacity.occurrences,x=>x.id);
 const requirements=o.requirements.map(q=>{
  const base={...q,structuralArgument:null,effectArgument:null,coverage:'unmapped-preservation',state:'unresolved'};
  if(q.identity[0]!=='effective-intervention')return base;
  const [kind,from,to]=q.identity[1],x=actions.get(key([kind,from,to]));
  if(!x){if(actors.get(from)?.layer==='visible'&&actors.get(to)?.layer==='visible')fail();return {...base,coverage:'outside-visible-argument-scope'};}
  if(x.effective!==null||x.edgeId!==from+'>'+to||kind!=='control')fail();
  const s=judgments.get(x.structuralPropositionId),e=judgments.get(x.effectPropositionId);
  if(!s||!e||s.subject!==x.edgeId||e.subject!==x.edgeId||s.kind!=='stable-source-profile-dominance'||s.level!=='structural-hypothesis'||e.kind!=='actual-action-effective'||e.level!=='effect-hypothesis'||s.state!==x.expectedStructuralState||e.state!=='unresolved'||s.effective!==null||e.effective!==null)fail();
  return {...base,coverage:'exact-control-argument',structuralArgument:structuredClone(s),effectArgument:structuredClone(e)};
 });
 return {...o,version:'joint-rescue-arguments-research-v1',requirements,argumentScope:a.scope};
}
