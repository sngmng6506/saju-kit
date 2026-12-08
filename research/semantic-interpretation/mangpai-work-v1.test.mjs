import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMangpaiWork,projectMangpaiWork,reviewMangpaiWorkSelection,listMangpaiWorkTemplates,MANGPAI_WORK_VERSION,MANGPAI_CONVENTION,analyzeMangpaiFoundation,MANGPAI_FOUNDATION_VERSION,analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';
const opts={policy:MANGPAI_WORK_VERSION,convention:MANGPAI_CONVENTION,birthBasis:'verified-chart'};
const birthFor=i=>({y:1990+(i*17)%110,m:1+i%12,d:10+(i*11)%17,hh:(i*5+3)%23,mm:0});
const key=JSON.stringify,slot=a=>a.position+':'+a.layer;
test('exact template coverage, directional witnesses, blockers and joint role consistency',()=>{
 const count={charts:0,projections:0,candidates:0,compound:0,transform:0,branch:0,compatible:0,incompatible:0,selectionChecks:0};const categories={};
 const templates=listMangpaiWorkTemplates();assert.equal(templates.length,8);
 for(let i=0;i<72;i++){
  const birth=birthFor(i);if(i%12===0){birth.hh=null;birth.mm=null;}
  for(const partition of ['day-only','day-hour']){
   const r=analyzeMangpaiWork({...opts,birth,partition}),f=r.foundation,as=f.actors,edges=f.edges;
   assert.deepEqual(f,analyzeMangpaiFoundation({...opts,birth,partition,policy:MANGPAI_FOUNDATION_VERSION}));
   const em=new Map(edges.map(e=>[key([e.from,e.to,e.kind]),e])),am=new Map(as.map(a=>[a.id,a]));
   const expected=new Set();
   const food=a=>['식신','상관'].includes(a.tenGod),wealth=a=>['편재','정재'].includes(a.tenGod);
   for(const t of templates){
    const visit=ps=>{
     if(ps.length<t.roles.length){for(const a of as)if(a.roleOptions.includes(t.roles[ps.length])&&!ps.some(x=>slot(x)===slot(a)))visit([...ps,a]);return;}
     const [a,b,c]=ps;
     if(t.edges.some((k,i)=>!em.has(key([ps[i].id,ps[i+1].id,k]))))return;
     if(t.id==='combine-use'&&!f.contacts.some(x=>x.kind==='stem.combine'&&x.participants.some(p=>p.actorId===a.id)&&x.participants.some(p=>p.actorId===b.id)))return;
     if(t.id==='day-output'&&!(a.id==='visible:day'&&food(b)))return;
     if(t.id==='food-wealth'&&!(food(a)&&wealth(b)))return;
     if(t.id==='officer-resource-day'&&!(['편관','정관'].includes(a.tenGod)&&['편인','정인'].includes(b.tenGod)&&c.id==='visible:day'))return;
     if(t.id==='day-food-wealth'&&!(a.id==='visible:day'&&food(b)&&wealth(c)))return;
     expected.add(key([t.id,ps.map(a=>a.id)]));
    };visit([]);
   }
   assert.deepEqual([...new Set(r.candidates.map(c=>c.id))].sort(),[...expected].sort());assert.equal(r.candidates.length,expected.size);
   for(const c of r.candidates){
    const t=templates.find(t=>t.id===c.templateId);
    assert.deepEqual(c.assignments,c.participantIds.map((actorId,i)=>({actorId,role:t.roles[i]})));
    assert.deepEqual(c.edgeIds,t.edges.map((k,i)=>em.get(key([c.participantIds[i],c.participantIds[i+1],k])).id));
    for(const id of c.edgeIds)assert.ok(edges.find(e=>e.id===id).blockers.every(b=>c.blockers.includes(b)));
    assert.equal(c.actualWork,null);if(c.contactId)assert.ok(f.contacts.some(x=>x.id===c.contactId));
    categories[c.templateId]=(categories[c.templateId]??0)+1;count.candidates++;count.compound+=Number(c.category==='compound');count.transform+=Number(c.category==='transform');
   }
   const branch=f.contacts.filter(c=>c.participants[0].layer==='branch');assert.deepEqual(r.branchContactReviews.map(c=>c.contactId),branch.map(c=>c.id));count.branch+=branch.length;
   // Explicit exhaustive assignments of free output actors on sampled pairs.
   const conditional=r.conditionalActorIds, fixed=Object.fromEntries(as.filter(a=>a.roleOptions.length===1).map(a=>[a.id,a.roleOptions[0]]));
   const pairs=[];for(const a of r.candidates.slice(0,8))for(const b of r.candidates.slice(-8))if(a.id!==b.id)pairs.push([a,b]);
   // Ensure a contradictory literal pair is included whenever present.
   for(const id of conditional){const a=r.candidates.find(c=>c.assignments.some(x=>x.actorId===id&&x.role==='body')),b=r.candidates.find(c=>c.assignments.some(x=>x.actorId===id&&x.role==='use'));if(a&&b)pairs.push([a,b]);}
   for(const ps of pairs){
    const s=reviewMangpaiWorkSelection(r,{policy:opts.policy,candidateIds:ps.map(c=>c.id)});
    let ok=false;for(let mask=0;mask<2**conditional.length;mask++){
     const assignment={...fixed,...Object.fromEntries(conditional.map((id,j)=>[id,mask&(2**j)?'body':'use']))};
     if(ps.every(c=>c.assignments.every(x=>assignment[x.actorId]===x.role))){ok=true;break;}
    }
    assert.equal(s.status,ok?'compatible-under-role-model':'incompatible');
    for(const c of s.conflicts){assert.ok(c.bodyCandidateIds.length&&c.useCandidateIds.length);}
    count[ok?'compatible':'incompatible']++;count.selectionChecks++;
   }
   count.projections++;
  }count.charts++;
 }
 assert.ok(count.transform>0&&count.compound>0&&count.incompatible>0&&count.compatible>0);
 console.log('V43_WORK '+JSON.stringify({...count,categories}));
});
test('reuse, selection validation and restrictions',()=>{
 const birth=birthFor(3),input={...opts,birth,partition:'day-hour'};
 const c=analyzeComprehensiveChart({birth,birthBasis:opts.birthBasis,policy:COMPREHENSIVE_CHART_VERSION});
 const r=projectMangpaiWork(c,input);assert.deepEqual(r,analyzeMangpaiWork(input));
 const p=analyzeMangpaiWork({...input,birthBasis:'provisional-chart'});assert.equal(p.status,'restricted');assert.deepEqual(p.candidates,[]);
 const partial=analyzeMangpaiWork({...input,birth:{...birth,hh:null,mm:null}});assert.ok(partial.candidates.every(c=>c.screen==='unresolved'));
 for(const ids of [[],['bad'],[r.candidates[0].id,r.candidates[0].id]])assert.throws(()=>reviewMangpaiWorkSelection(r,{policy:opts.policy,candidateIds:ids}));
 assert.throws(()=>analyzeMangpaiWork({...input,policy:'bad'}));
});
