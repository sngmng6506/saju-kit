import {getSaju} from '../../core/calendar.js';
import {observeWholeChartFlowEvidence} from './whole-chart-flow-evidence-v1.js';
import {SajuError} from '../../core/error.js';
export const FLOW_ORIENTATION_VERSION='flow-orientation-v1-preview';
export const FLOW_ORIENTATION_CONVENTION='occurrence-path-orientation-v1';
const order=['year','month','day','hour'];
const unique=xs=>[...new Set(xs)];
export function analyzeFlowOrientation(input){
 if(!input||input.policy!==FLOW_ORIENTATION_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||input.targets!==undefined)throw new SajuError('flow-orientation-input','순역 관찰 정책과 출생 근거를 확인해 주세요.');
 const base=observeWholeChartFlowEvidence({saju:getSaju(input.birth),birthBasis:input.birthBasis});
 const {flow}=base,nodes=new Map(flow.nodes.map(n=>[n.id,n])),native=new Map(base.chainEvidence.map(c=>[c.chainId,c]));
 const paths=flow.chains.map(c=>{
 const sequence=c.nodeIds.map(id=>nodes.get(id)),indices=sequence.map(n=>order.indexOf(n.position));
 const steps=indices.slice(1).map((v,i)=>Math.sign(v-indices[i])),nonzero=steps.filter(Boolean);
 const orientation=!nonzero.length?'within-pillar':nonzero.every(x=>x===1)?'year-to-hour':nonzero.every(x=>x===-1)?'hour-to-year':'mixed';
 const dayIndex=c.nodeIds.indexOf('day:stem');
 const dayRole=dayIndex<0?'outside':dayIndex===0?'source':dayIndex===c.nodeIds.length-1?'sink':'intermediate';
 const evidence=native.get(c.id);
 return {id:c.id,nodeIds:c.nodeIds,edgeIds:c.edgeIds,elements:sequence.map(n=>n.element),positions:sequence.map(n=>n.position),orientation,dayRole,
 literalPathObserved:evidence.literalPathObserved,screenMet:evidence.screenMet,pressureEdgeIds:c.pressureEdgeIds,
 completeElementCoverage:unique(sequence.map(n=>n.element)).length===5,effective:null};
 });
 const elementCoverage=['wood','fire','earth','metal','water'].map(element=>({element,nodeIds:flow.nodes.filter(n=>n.element===element).map(n=>n.id),presence:flow.nodes.some(n=>n.element===element)?'observed':base.status==='diagnostic'?'not-observed':'unknown'}));
 const byElementSequence=new Map();
 for(const p of paths){const id=JSON.stringify(p.elements);if(!byElementSequence.has(id))byElementSequence.set(id,[]);byElementSequence.get(id).push(p);}
 const families=[...byElementSequence].map(([id,ps])=>({id,elements:ps[0].elements,pathIds:ps.map(p=>p.id),literalPathIds:ps.filter(p=>p.literalPathObserved).map(p=>p.id),screenMetPathIds:ps.filter(p=>p.screenMet===true).map(p=>p.id),orientations:unique(ps.map(p=>p.orientation)),effective:null}));
 return {version:FLOW_ORIENTATION_VERSION,convention:FLOW_ORIENTATION_CONVENTION,status:base.status,base,elementCoverage:base.status==='restricted'?[]:elementCoverage,paths,families,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['spatial-orientation-not-classical-favorable-flow','five-element-coverage-not-effective-circulation','native-path-length-limit-four-edges','no-new-strength-or-useful-element-judgment','shared-slots-not-independent','partial-absence-unknown','classical-shunni-doctrine-not-reconstructed']};
}
