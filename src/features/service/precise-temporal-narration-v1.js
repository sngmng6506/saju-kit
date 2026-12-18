// Editorial projection only: every sentence points to the native input rows.
// Annual sections exclude month/day even when the sampled target includes them.
const names={daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운',year:'년주',month:'월주',day:'일주',hour:'시주'};
const annual=new Set(['daeun','seun']);
const scope=layers=>layers.every(l=>annual.has(l))?'annual':'shortTerm';
const unique=a=>[...new Set(a)];
const particle=(str,yes,no)=>{const c=str.replace(/[^가-힣]+$/u,'').at(-1)?.charCodeAt(0);return str+(c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28!==0?yes:no);};
const and=x=>particle(x,'과','와'),topic=x=>particle(x,'은','는'),subject=x=>particle(x,'이','가'),object=x=>particle(x,'을','를');
const signals={'branch.sixHarmony':'육합','branch.clash':'충','branch.threeHarmonyCandidate':'삼합 일부','branch.seasonalHarmonyCandidate':'방합 일부','branch.punishmentCandidate':'형의 일부','branch.mutualPunishment':'상형','branch.break':'파','branch.harm':'해'};
const edgeWords={control:'극',generate:'생',combine:'합'};
const elementNames={wood:'목',fire:'화',earth:'토',metal:'금',water:'수'};
const directionNames={'maintenance-candidate':'필요한 역할을 돕는','injury-candidate':'필요한 역할을 극하는','pressure-increase-candidate':'부담을 더하는','recovery-candidate':'방해 요소를 제어하는','pressure-relief-candidate':'부담을 덜어주는','opposition-candidate':'특수격 유지에 반대되는','conditional-review':'조건을 더 살필'};
const actorLabel=a=>{
 const [kind,where]=a.actorId.split(':');
 const pos=kind==='transit'?names[where]:'원국 '+({year:'년간',month:'월간',day:'일간',hour:'시간'}[where]??names[where]);
 return pos+' '+a.stem+(elementNames[a.element]??'')+' '+a.tenGod;
};
function edgeText(route){
 const edge=route.edges.find(e=>e.from.startsWith('transit:')||e.to.startsWith('transit:'));
 if(!edge||!edgeWords[edge.kind])return null;
 const a=route.participants.find(p=>p.actorId===edge.from),b=route.participants.find(p=>p.actorId===edge.to);
 return a&&b?subject(actorLabel(a))+' '+object(actorLabel(b))+' '+edgeWords[edge.kind]+'하는 관계':null;
}
function groupRows(rows,key){
 const out=new Map();
 for(const row of rows){const k=key(row);if(!out.has(k))out.set(k,[]);out.get(k).push(row);}
 return [...out.values()];
}
export function projectPreciseTemporalNarration(result){
 const obs=result.modules.preciseTemporal,judgment=result.modules.preciseTemporalJudgment;
 const frames=judgment.frames.map((f,i)=>{
  const raw=obs.frames[i],j='/modules/preciseTemporalJudgment/frames/'+i,o='/modules/preciseTemporal/frames/'+i;
  const sections={annual:[],shortTerm:[]};
  function emit(layers,kind,text,pointers){sections[scope(layers)].push({kind,layers:unique(layers),text,evidencePointers:unique(pointers)});}
  if(f.status==='unavailable')return {target:f.target,status:f.status,sections,limitations:['출생 근거가 미확정되어 개인 통변을 보류합니다.']};
  const k=f.interpretation,routeRows=[];
  for(const [li,l] of k.layers.entries()){
   const root=j+'/interpretation/layers/'+li,tag=names[l.layer];
   const surface=l.arrivals.find(a=>a.location==='stem');
   if(surface)emit([l.layer],'visible-arrival',tag+' '+l.pillar+'에서 '+topic(surface.stem+elementNames[surface.element])+' '+surface.tenGod+'으로 드러납니다.'+(surface.stance==='unassigned'?' 용신·기신 방향은 아직 정해지지 않았습니다.':' '+surface.meaning+'을 함께 살핍니다.'),[root+'/arrivals/'+l.arrivals.indexOf(surface)]);
   const hidden=l.arrivals.flatMap((a,ai)=>a.location==='hidden-stem'?[{a,ai}]:[]);
   if(hidden.length)emit([l.layer],'latent-arrival',tag+' 지장간에는 '+hidden.map(({a})=>a.stem+elementNames[a.element]+'('+a.tenGod+')').join('·')+' 등이 잠재해 있습니다. 천간에 드러난 작용과는 구분합니다.',hidden.map(({ai})=>root+'/arrivals/'+ai));
   l.newRoutes.forEach((r,ri)=>routeRows.push({r,p:root+'/newRoutes/'+ri}));
   const changes=l.existingChanges.flatMap((c,ci)=>c.signals.flatMap((s,si)=>directionNames[s.direction]?[{c,s,p:root+'/existingChanges/'+ci+'/signals/'+si}]:[]));
   for(const rows of groupRows(changes,({c,s})=>JSON.stringify([c.ruleId,s.arrival.location,s.arrival.stem,s.direction]))){
    const {c,s}=rows[0],label=c.knowledge?.label;
    if(!label)continue;
    const hidden=s.arrival.location!=='stem';
    emit([l.layer],hidden?'latent-mechanism':'visible-mechanism',tag+(hidden?' 지장간':' 천간')+' '+subject(s.arrival.stem+elementNames[s.arrival.element])+' 기존 '+label+' 구조에서 '+directionNames[s.direction]+' 단서로 관측됩니다.',rows.flatMap(r=>[r.p.split('/signals/')[0],r.p]));
   }
   if(l.specialFormation){
    for(const rows of groupRows(l.specialFormation.signals.flatMap((s,si)=>directionNames[s.direction]?[{s,si}]:[]),({s})=>JSON.stringify([s.location,s.stem,s.direction]))){
     const {s}=rows[0],hidden=s.location!=='stem';
     emit([l.layer],hidden?'latent-special':'visible-special',tag+(hidden?' 지장간':' 천간')+' '+topic(s.stem+elementNames[s.element])+' '+directionNames[s.direction]+' 조건입니다. 특수격의 실제 유지·변격은 미확정입니다.',rows.map(({si})=>root+'/specialFormation/signals/'+si));
    }
   }
  }
  (k.jointRoutes??[]).forEach((r,ri)=>routeRows.push({r,p:j+'/interpretation/jointRoutes/'+ri}));
  for(const rows of groupRows(routeRows,({r})=>JSON.stringify([r.ruleId,r.kind,r.novelty,[...r.requiredTransitLayers].sort()]))){
   const {r}=rows[0],label=r.knowledge?.label,edge=edgeText(r);
   if(!label||!edge)continue;
   const layers=r.requiredTransitLayers,who=layers.map((l,i)=>i<layers.length-1?and(names[l]):names[l]).join(' ');
   const novelty=r.novelty==='new-rule-type'?'새롭게 검토되는':'기존 규칙에 운이 더해진';
   const kind={support:'성격',damage:'파격',rescue:'구응'}[r.kind];
   emit(layers,'formation-route',(rows.length>1?'대표적으로 ':'')+edge+'가 관측됩니다. '+who+'에서 '+novelty+' '+object(label+(kind?'의 '+kind+' 가능성':'의 구조'))+' 살핍니다.'+(layers.length>1?' 이 구조는 해당 운들이 함께 있어야 관측됩니다.':''),rows.map(row=>row.p));
  }
  const pillars={...result.modules.unified.chart.pillars,daeun:raw.daeun.band,seun:raw.calendar.seun.pillar,wolun:raw.calendar.wolun.pillar,ilun:raw.calendar.ilun.pillar};
  for(const [pi,p] of (raw.observations?.pairs??[]).entries()){
   const layers=[p.left,p.right].filter(l=>['daeun','seun','wolun','ilun'].includes(l));
   if(!layers.length)continue;
   if(p.stemCombination)emit(layers,'stem-contact',names[p.left]+' '+and(pillars[p.left].stem)+' '+names[p.right]+' '+pillars[p.right].stem+'의 천간합이 관측됩니다. 합화 여부는 별도입니다.',[o+'/observations/pairs/'+pi+'/stemCombination']);
   for(const [si,s] of p.branchSignals.entries())if(signals[s.type]){
    const partial=s.missing?.length>0;
    emit(layers,'branch-contact',names[p.left]+' '+and(pillars[p.left].branch)+' '+names[p.right]+' '+topic(pillars[p.right].branch)+' '+signals[s.type]+' 관계입니다.'+(partial?' 이 두 지지만으로는 '+subject(s.missing.join('·'))+' 빠져 있습니다.':''),[o+'/observations/pairs/'+pi+'/branchSignals/'+si]);
   }
  }
  for(const [gi,g] of (raw.observations?.groups.combined??[]).entries()){
   if(!g.requiredTransitLayers?.length||!g.newMembership||!['branch.threeHarmony','branch.seasonalHarmony'].includes(g.type))continue;
   emit(g.requiredTransitLayers,'group-contact',g.members.join('·')+' '+(g.type==='branch.threeHarmony'?'삼합':'방합')+'의 지지가 갖추어지는 후보입니다. 합화의 성립은 미확정입니다.',[o+'/observations/groups/combined/'+gi]);
  }
  // Only source-backed visible-condition deltas; absence of a match is not a verdict.
  for(const [ci,c] of (f.ziping.conditionReview?.candidates??[]).entries())for(const [ri,r] of c.conditions.entries()){
   if(r.change!=='appeared'||!r.addedOccurrences.length)continue;
   const actors=r.addedOccurrences.map(a=>a.stem+'('+a.tenGod+')').join('·');
   emit(['daeun'],'ziping-condition','자평진전의 정관격 조건 검토에서 대운 '+actors+'의 유입으로 이전에 관측되지 않았던 '+({support:'지지',pressure:'방해',recovery:'구응'}[r.category]??'검토')+' 조건이 나타납니다. 실제 성격·변격은 미확정입니다.',[j+'/ziping/conditionReview/candidates/'+ci+'/conditions/'+ri]);
  }
  const order=['visible-arrival','formation-route','visible-mechanism','visible-special','ziping-condition','stem-contact','branch-contact','group-contact','latent-arrival','latent-mechanism','latent-special'];
  for(const rows of Object.values(sections))rows.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind));
  return {target:f.target,status:f.status,sections,limitations:[...(f.daeun===null?['현재 대운을 확정하거나 선택하지 못했으므로 대운 근거를 추가하지 않습니다.']:[]),'성패구응의 실제 성립이나 사건·길흉을 확정하지 않습니다.','세운 해설은 선택 시점의 단면이며 월운·일운은 별도입니다.']};
 });
 return {policy:'precise-temporal-narration-v1',status:judgment.status,frames,selectionAuthority:false,actualImpact:null,limitations:['editorial-evidence-projection','annual-excludes-month-and-day','witness-groups-not-strength-or-formation-certainty','no-llm-or-event-prediction']};
}
