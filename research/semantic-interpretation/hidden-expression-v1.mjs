// Research only: exact stem projection is not access or substitution.
import {validateNatalPillars} from '../../src/core/natal.js';
import {stemInfo} from '../../src/core/elements.js';
const key=JSON.stringify,sort=xs=>[...new Set(xs)].sort();
const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&key(sort(a))===key(sort(b));
const fail=()=>{throw new Error('Invalid hidden expression evidence');};
const index=(xs,f)=>{if(!Array.isArray(xs))fail();const m=new Map(xs.map(x=>[f(x),x]));if(m.size!==xs.length)fail();return m;};
export function projectHiddenExpression(saju,m){
 const pillars=validateNatalPillars(saju),complete=pillars.hour!==null,status=complete?'diagnostic':'partial';
 const {hiddenAccessContext:h,rootContext:r,groundedSupply:s,roleCapacity:c}=m;
 if([h,r,s,c].some(x=>x?.status!==status||x.completeHour!==complete||x.selectionAuthority!==false)||h.effective!==null||h.accessConfirmed!==null||r.rootEffectConfirmed!==null||s.effectiveSupply!==null||c.effectiveForce!==null)fail();
 const actors=index(c.occurrences,x=>x.id),roots=index(r.occurrences,x=>x.id),rootSlots=index(r.slots,x=>x.id),actions=index(s.actions,x=>x.edgeId);
 const visible=['year','month','hour'].filter(p=>pillars[p]).map(p=>({id:'visible:'+p,stem:pillars[p].stem,...stemInfo(pillars[p].stem)}));
 const hiddenIds=[...actors.values()].filter(a=>a.layer==='hidden').map(a=>a.id);
 if(!equal(h.slots.map(x=>x.id),hiddenIds)||!equal(r.slots.map(x=>x.id),hiddenIds))fail();
 const slots=h.slots.map(x=>{
  const y=rootSlots.get(x.id),rr=roots.get(x.id),a=actors.get(x.id),exact=visible.filter(v=>v.stem===x.stem).map(v=>v.id),other=visible.filter(v=>v.element===x.element&&v.stem!==x.stem).map(v=>v.id);
  if(!y||!rr||a.layer!=='hidden'||x.stem!==y.stem||x.element!==a.element||x.role!==y.role||x.state!==y.state||x.tenGod!==a.tenGod||!equal(x.projections.map(p=>p.visibleId),exact)||!equal(y.exactProjectionIds,exact)||!equal(x.sameElementOtherStemIds,other)||!equal(y.sameElementOtherStemIds,other)||x.dayReferenceMatches!==(pillars.day.stem===x.stem)||y.dayReferenceMatches!==x.dayReferenceMatches||x.accessConfirmed!==null||x.effective!==null||x.independentSupplyConfirmed!==null||rr.rootPreservedConfirmed!==null)fail();
  const projections=x.projections.map(p=>{const v=roots.get(p.visibleId),own=v?.roots.find(q=>q.id===x.id);if(p.rootId!==x.id||p.accessConfirmed!==null||p.substitutionConfirmed!==null||own?.match!=='exact-stem'||own.role!==x.role||own.state!==x.state||p.rootState!==x.state)fail();return {...structuredClone(p),visibleRootAxes:{...v.rootAxes},visibleSeasonal:{...v.seasonal}};});
  return {id:x.id,stem:x.stem,position:x.position,role:x.role,tenGod:x.tenGod,element:x.element,expression:exact.length?(other.length?'exact-and-other-stem':'exact-only'):other.length?'other-stem-only':'no-external-projection-observed',exactProjectionObserved:exact.length?true:complete?false:null,otherStemObserved:other.length?true:complete?false:null,dayReferenceMatches:x.dayReferenceMatches,projections,otherStemIds:[...other],rootSlot:structuredClone(y),rootAxes:{...rr.rootAxes},seasonal:{...rr.seasonal},accessConfirmed:null,substitutionConfirmed:null,effective:null};
 });
 const bySlot=index(slots,x=>x.id),seen=new Set(),relations=[];
 const endpoints=id=>actors.get(id)?.layer==='visible'?[id]:bySlot.get(id)?.projections.map(p=>p.visibleId)??fail();
 for(const g of h.relations){
  if(g.effective!==null||g.accessConfirmed!==null||g.independentSupplyConfirmed!==null)fail();
  const union=new Set(),literal=[];
  for(const id of g.literalActionIds){const e=actions.get(id);if(!e||seen.has(id)||e.kind!==g.kind||!g.fromOccurrenceIds.includes(e.from)||!g.toOccurrenceIds.includes(e.to)||e.effective!==null||e.selectionAuthority!==false)fail();seen.add(id);
   const own=[];for(const a of endpoints(e.from))for(const b of endpoints(e.to)){const q=actions.get(a+'>'+b);if(q?.kind===e.kind){if(q.effective!==null||q.selectionAuthority!==false||q.from!==a||q.to!==b)fail();own.push(q.edgeId);union.add(q.edgeId);}}
   literal.push({actionId:id,from:e.from,to:e.to,exactEndpointAlternativeIds:sort(own),substitutionConfirmed:null});
  }
  if(!equal(g.alternativeVisibleActionIds,[...union]))fail();
  for(const e of literal)relations.push({...e,relationId:g.id,nodeAlternativeIds:[...g.alternativeVisibleActionIds],otherConstituentAlternativeIds:g.alternativeVisibleActionIds.filter(id=>!e.exactEndpointAlternativeIds.includes(id)),coverage:e.exactEndpointAlternativeIds.length?'exact-endpoint-alternative-observed':union.size?'aggregate-alternative-only':'no-alternative-observed',effective:null});
 }
 if(!equal([...seen],[...actions.values()].filter(e=>actors.get(e.from)?.layer==='hidden'||actors.get(e.to)?.layer==='hidden').map(e=>e.edgeId)))fail();
 return {version:'hidden-expression-research-v1',status,scope:'literal-projection-and-node-alternative-provenance',slots,relations,selectionAuthority:false,accessConfirmed:null,effective:null};
}
