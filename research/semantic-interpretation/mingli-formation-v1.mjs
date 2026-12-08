import {getSaju} from '../../src/core/calendar.js';
import {validateNatalPillars,analyzeNatalStructure} from '../../src/core/natal.js';
import {createElementObservation} from '../../src/core/element-structure.js';
import {elementRelation,stemInfo} from '../../src/core/elements.js';
import {branchGroupDefinitions} from '../../src/core/relations.js';
const names={wood:'곡직',fire:'염상',earth:'가색',metal:'종혁',water:'윤하'};
export function observeMingliFormation({saju,birth,birthBasis}){
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw TypeError('explicit birth basis required');
 const p=validateNatalPillars(saju??getSaju(birth));
 const base={version:'mingli-formation-v1-research',sources:{one:'https://taoly.app/library/bazi/ming-li-yue-yan/035/',two:'https://taoly.app/library/bazi/ming-li-yue-yan/036/'},selectionAuthority:false,actualFormation:null,limitations:['literal-eight-character-count-not-force','earth-two-three-distinct-storage-branches-review-only','month-principal-not-effective-command','hidden-admixture-not-automatic-veto','hour-stage-and-breakage-unresolved','no-transformation-or-ordinary-override']};
 if(birthBasis==='provisional-chart'||!p.hour)return {...base,status:'restricted',one:null,two:null};
 const obs=createElementObservation({pillars:p}),s=obs.structure(),n=analyzeNatalStructure({saju:{pillars:p}}),day=n.dayMaster.element;
 const branches=Object.values(p).map(x=>x.branch),groups=branchGroupDefinitions();
 const patterns=[...groups.seasonal.map(g=>({...g,kind:'seasonal'})),...groups.three.map(g=>({...g,kind:'three'})),{element:'earth',branches:['진','술','축','미'],kind:'earth-storage'}].filter(g=>g.element===day).map(g=>{
 const matched=g.branches.filter(x=>branches.includes(x));return {...g,matched,missing:g.branches.filter(x=>!matched.includes(x)),scope:matched.length===g.branches.length?'full-branch-set':g.kind==='earth-storage'&&matched.length>=2?'earth-partial-review':'not-observed'};
 });
 const contacts=obs.relations().pairs.flatMap(q=>q.branchSignals.filter(x=>/clash|punish/i.test(x.type)).map(x=>({positions:[q.left,q.right],type:x.type})));
 const controllers=s.profiles.filter(x=>{const r=elementRelation(x.element,day);return r.type==='control'&&r.direction==='left-to-right';}).flatMap(x=>[...x.visible.map(v=>'visible:'+v.position),...x.roots.flatMap(r=>r.matches.map(m=>'hidden:'+r.position+':'+m.stem))]);
 const one={name:names[day],element:day,patterns,structuralCandidate:patterns.some(g=>g.scope!=='not-observed'),monthPrincipalRelation:elementRelation(s.month.principalElement,day),controllerIds:controllers,contacts,actualFormation:null};
 const counts=n.elementCounts,active=Object.keys(counts).filter(e=>counts[e]>0);
 const two={elements:active,counts,exactTwoElements:active.length===2,equalFourFour:active.length===2&&active.every(e=>counts[e]===4),relation:active.length===2?elementRelation(...active):null,hiddenOtherElements:s.profiles.filter(x=>!active.includes(x.element)&&x.roots.length).map(x=>({element:x.element,positions:x.roots.map(r=>r.position)})),contacts,structuralCandidate:active.length===2&&active.every(e=>counts[e]===4),actualFormation:null};
 return {...base,status:'diagnostic',one,two};
}
