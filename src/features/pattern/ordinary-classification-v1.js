// Structural ordinary classification only. A nominal family can be preferred
// before formation, damage, transformation or useful-role efficacy is resolved.
const copy=structuredClone;
const uniq=xs=>[...new Set(xs)].sort();
const POLICY='ordinary-month-classification-v1';
const sources={
 month:'https://donglishuzhai.net/chapter/3721.html',
 change:'https://www.donglishuzhai.net/chapter/3723.html'
};
function commandEvidence(review,principal){
 const h=review?.command?.hypotheses??[];
 const variants=h.map(v=>({sourceId:v.sourceId,mode:v.mode,status:v.status,stem:v.command?.stem??null,
  element:v.command?.element??null,atBoundary:v.atBoundary??null}));
 const available=variants.filter(v=>v.element!==null);
 const availableExactStems=uniq(available.flatMap(v=>v.stem?[v.stem]:[]));
 const disagreement=!!principal&&available.some(v=>v.stem!==null?v.stem!==principal.stem:v.element!==principal.element);
 const boundary=available.some(v=>v.atBoundary===true);
 const agreement=!!principal&&availableExactStems.includes(principal.stem)&&!disagreement&&!boundary;
 return {status:boundary?'boundary-review':disagreement?'disagrees-with-principal':agreement?'available-exact-command-agrees':'unresolved',
  availableExactStems,availableVariantCount:available.length,unavailableVariantCount:variants.length-available.length,variants,
  actualCommand:null};
}
export function classifyOrdinaryMonth(prior,result){
 const selection=prior.selection,legacy=prior.preference;
 const principal=selection?.monthHidden.find(h=>h.role==='principal')??null;
 const command=commandEvidence(result.efficacyReview?.mechanismReview?.monthCommandReview,principal);
 const candidates=selection?.candidates??[];
 const base={policy:POLICY,source:{...sources},status:'abstained',reason:null,origin:null,
  principal:principal?{stem:principal.stem,tenGod:principal.tenGod,role:principal.role,projectionPositions:copy(principal.exactProjection)}:null,
  monthlyStems:(selection?.monthHidden??[]).map(h=>({stem:h.stem,role:h.role,tenGod:h.tenGod,projected:h.projected,projectionPositions:copy(h.exactProjection)})),
  command,legacyPreference:{status:legacy?.status??null,reason:legacy?.reason??null,hypothesis:copy(legacy?.hypothesis??null)},
  hypothesis:null,alternativeCandidateIds:candidates.map(c=>c.id),classificationScope:'ordinary-model-only',
  actualFormation:null,actualPattern:null,actualTransformation:null,selectionAuthority:false,confirmed:false,
  limitations:['explicit-structural-priority-policy-not-universal-doctrine','adopted-family-not-proven-formation','available-command-agreement-not-all-source-consensus','contacts-not-effective-preservation-or-cancellation','special-formation-independent']};
 const stop=reason=>({...base,reason});
 const prefer=(origin,hypothesis)=>({...base,status:'hypothesis',origin,hypothesis:copy(hypothesis),
  alternativeCandidateIds:candidates.filter(c=>!hypothesis.candidateIds.includes(c.id)).map(c=>c.id)});
 if(!selection)return {...stop('unavailable-chart'),status:'restricted'};
 if(!prior.completeHour)return {...stop('missing-hour'),status:'partial'};
 if(result.integrity?.status!=='consistent'||result.efficacyReview?.status!=='diagnostic')return stop('invalid-or-unavailable-upstream-evidence');
 // All existing source-specific selections and exception guards remain in
 // place. This policy only refines the one generic competing-projection stop.
 if(legacy?.status==='hypothesis'&&legacy.hypothesis)return prefer('existing-preference',legacy.hypothesis);
 if(legacy?.reason!=='competing-projected-families')return stop(legacy?.reason??'no-usable-family-hypothesis');
 const obs=legacy.observations;
 if(!obs||obs.storageMonth||obs.peerClass||obs.formations.length)return stop('special-month-or-competing-month-formation-review');
 if(prior.composition?.reviews.some(r=>r.matched===true&&!r.eligibleForHypothesis))return stop('source-specific-preservation-unresolved');
 if(!principal||principal.projected!==true)return stop('principal-not-exactly-projected');
 const anchor=candidates.find(c=>c.kind==='month-principal'&&c.stems.includes(principal.stem));
 const direct=candidates.filter(c=>c.kind==='month-hidden-projection');
 const supporting=direct.filter(c=>c.family===anchor?.family&&c.stems.includes(principal.stem));
 const competing=direct.filter(c=>c.family!==anchor?.family);
 if(!anchor?.family||!supporting.length||!competing.length)return stop('missing-or-inconsistent-projection-evidence');
 if(['boundary-review','disagrees-with-principal'].includes(command.status))return stop('command-competes-or-boundary-review');
 // Without exact command corroboration, only residual competitors are
 // subordinated. Middle/non-residual competitors still require review.
 const residualOnly=competing.every(c=>c.stems.every(stem=>selection.monthHidden.some(h=>h.stem===stem&&h.role==='residual')));
 const commandAgrees=command.status==='available-exact-command-agrees';
 if(!commandAgrees&&!residualOnly)return stop('non-residual-competitor-without-command-corroboration');
 const grounds=['month-principal-exact-projection-priority',...(commandAgrees?['available-month-command-corroborates-principal']:['month-command-unresolved']),...(residualOnly?['competing-residual-projection-retained']:['competing-non-principal-projection-retained'])];
 return prefer('principal-projection-priority',{family:anchor.family,candidateIds:[anchor.id,...supporting.map(c=>c.id)],anchorStems:[principal.stem],grounds,
  exactTenGodResolved:false,effectivePatternResolved:false,selectionAuthority:false,confirmed:false});
}
