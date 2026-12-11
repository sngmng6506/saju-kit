import {elementRelation} from '../../core/elements.js';
const I=['정인','편인'],K=['편관'];
export const CLASSICAL_STRATEGY_SOURCES=Object.freeze({killing:'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-pian-guan',food:'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-shi-shen',wealth:'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-cai','hurting-officer':'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-shang-guan',blade:'https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yang-ren'});
const rule=(id,roles,edges,unresolved)=>({id,kind:'support',roles,edges,unresolved});
const experimental={
 killing:[rule('killing-resource-transmission-review',{killing:'anchor',helper:I,day:'day'},[['killing','helper','generate'],['helper','day','generate']],['resource-effective','killing-pressure-transmitted','day-capacity','food-control-alternative-reviewed'])],
 food:[
 rule('food-killing-control-review',{food:'anchor',helper:K,day:'day'},[['food','helper','control'],['helper','day','control'],['day','food','generate']],['food-killing-balance','day-capacity','wealth-killing-supply-reviewed']),
 rule('food-killing-resource-alternative-review',{food:'anchor',killing:K,helper:I,day:'day'},[['killing','helper','generate'],['helper','day','generate'],['helper','food','control']],['abandon-food-strategy-justified','resource-effective','wealth-killing-supply-reviewed','competing-food-control-reviewed']),
 rule('food-seasonal-resource-review',{food:'anchor',helper:I,day:'day'},[['helper','day','generate'],['helper','food','control']],['summer-wood-heat-context','resource-needed','climate-adequacy','food-preservation'])
 ],
 wealth:[rule('wealth-resource-support-review',{wealth:'anchor',helper:I,day:'day'},[['helper','day','generate'],['wealth','helper','control']],['day-resource-needed','resource-effective','wealth-resource-noninterference'])]
};

export function classicalStrategyRules(family,dayStem,monthBranch){
 return (Object.hasOwn(experimental,family)?experimental[family]:[]).filter(q=>q.id!=='food-seasonal-resource-review'||['갑','을'].includes(dayStem)&&['사','오','미'].includes(monthBranch));
}
const slot=a=>a.scope==='transit'?'transit:'+a.transitLayer+':stem':a.position+':'+a.layer;
export function enumerateClassicalStrategyPaths(rules,actors,anchorIds){
 const anchor=actors.filter(a=>anchorIds.includes(a.id)),day=actors.filter(a=>a.dayReference);
 const visible=actors.filter(a=>a.layer==='visible'&&!a.dayReference);
 const pool=selector=>selector==='anchor'?anchor:selector==='day'?day:visible.filter(a=>selector.includes(a.tenGod));
 return rules.flatMap(rule=>{
 let assignments=[{}];
 for(const [role,selector] of Object.entries(rule.roles))assignments=assignments.flatMap(row=>pool(selector).filter(a=>!Object.values(row).some(b=>slot(a)===slot(b))).map(a=>({...row,[role]:a})));
 return assignments.flatMap(row=>{
 const edges=rule.edges.map(([f,t,kind])=>{
 const rel=elementRelation(row[f].element,row[t].element);
 return rel.type===kind&&rel.direction==='left-to-right'?{fromActorId:row[f].id,toActorId:row[t].id,kind,actualEffect:null}:null;
 });
 if(edges.some(e=>e===null))return [];
 const roles=Object.fromEntries(Object.entries(row).map(([k,a])=>[k,a.id]));
 return [{id:JSON.stringify([rule.id,Object.entries(roles)]),ruleId:rule.id,roles,edges,unresolvedConditions:[...rule.unresolved],actualEffect:null}];
 });
 });
}
