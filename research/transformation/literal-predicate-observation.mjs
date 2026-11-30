// Shared literal observations, not a general formation rule.
// Month sets represent the existing restricted source reading.
const slots=['year','month','day','hour'];
const months={earth:['진','술','축','미'],metal:['신','유','술'],water:['해','자','축'],wood:['인','묘','진'],fire:['사','오','미']};
export function observeLiteralPredicates({saju,competition,candidate}){
 const stems=slots.map(k=>saju.pillars[k]?.stem??null);
 const branches=slots.map(k=>saju.pillars[k]?.branch??null);
 const c=candidate;
 if(!c.includesDay||(c.target==='earth'&&stems[2]!=='갑'))return null;
 const exists=(xs,p)=>xs.some(x=>x!==null&&p(x))?true:xs.includes(null)?null:false;
 const partner=c.participants.find(x=>x!=='day');
 const extras=slots.filter(k=>!c.participants.includes(k)).map(k=>saju.pillars[k]?.stem??null);
 const competing=competition.conflicts.some(e=>e.candidateIds.includes(c.id));
 const predicates={seasonMatch:months[c.target].includes(branches[1]),solitaryPair:competing?false:stems.includes(null)?null:true,chenPresent:exists(branches,b=>b==='진')};
 if(c.target==='earth')Object.assign(predicates,{
  monthOrHourPartner:['month','hour'].includes(partner),
  uniqueJi:stems.filter(s=>s==='기').length>1?false:stems.includes(null)?null:true,
  excludedVisibleStemsAbsent:extras.some(s=>['임','계','갑','을','무'].includes(s))?false:extras.includes(null)?null:true
 });
 return Object.freeze(predicates);
}
