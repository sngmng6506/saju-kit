import { analyzeComprehensiveChart, COMPREHENSIVE_CHART_VERSION } from '../../src/features/service/comprehensive-chart-v1.js';
import { SajuError } from '../../src/core/error.js';

const integer = (minimum,maximum)=>({type:'integer',minimum,maximum});
const dateFields = {y:integer(1900,2100),m:integer(1,12),d:integer(1,31)};
const clockFields = {hh:integer(0,23),mm:integer(0,59)};
const exactTarget = {type:'object',additionalProperties:false,required:['y','m','d','hh','mm'],properties:{...dateFields,...clockFields}};
const baseProperties = {
 birth:{type:'object',additionalProperties:false,required:['y','m','d'],properties:{...dateFields,...clockFields,calendar:{enum:['solar','lunar']},leapMonth:{type:'boolean'},timezone:{enum:['Asia/Seoul','Asia/Tokyo']}}},
 birthBasis:{enum:['verified-chart','provisional-chart'],description:'Use provisional-chart if the birth information is uncertain. This is not empirical verification.'},
 gender:{enum:['남','여'],description:'Explicit traditional daeun convention.'},
 targets:{type:'array',minItems:1,maxItems:4,items:exactTarget,description:'Ordered actual KST analysis instants. No implicit current-year targets.'},
 cycleTarget:exactTarget,
 age:integer(1,120),
 kinshipConvention:{enum:['classical-male-chart','classical-female-chart']},
 referencePositions:{type:'array',minItems:1,maxItems:4,uniqueItems:true,items:{enum:['year','month','day','hour']}},
 referenceDetail:{enum:['summary','full']},
 classicalFormat:{enum:['compact','full']},
 includeNonMatches:{type:'boolean'},
 includeFamilyPerspectives:{type:'boolean',description:'Return family-centered star and palace evidence. Defaults to true with an explicit kinshipConvention.'},
 includeBodyUseTransition:{type:'boolean',description:'Return independent stem-based body-use transitions. Defaults to true when referenceDetail is full.'},
 includeLifeEventHypotheses:{type:'boolean',description:'Return conditional life-event alternatives, not predictions. Defaults to true for full reference detail with targets unless body-use is disabled.'},
 includeInterpretationContext:{type:'boolean',description:'Return balanced domain coverage and original evidence pointers. Defaults to true when referenceDetail is full.'}
};
export const toolSchema={type:'object',additionalProperties:false,required:['birth','birthBasis'],properties:{
 ...baseProperties,
 pointer:{type:'string',maxLength:512,description:'RFC 6901 JSON Pointer into the actual result. Empty string means whole root. If too large, follow returned child pointers.'},
 offset:integer(0,1000000),limit:integer(1,40)
}};
const own=(o,k)=>Object.hasOwn(o,k);
function check(value,schema,path){
 if(schema.enum){if(!schema.enum.includes(value))throw Error('Invalid '+path);return;}
 if(schema.type==='object'){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid '+path);
  for(const k of Object.keys(value)){if(!own(schema.properties,k))throw Error('Unknown '+path+'.'+k);check(value[k],schema.properties[k],path+'.'+k);}
  for(const k of schema.required??[])if(!own(value,k))throw Error('Missing '+path+'.'+k);
 }else if(schema.type==='array'){
  if(!Array.isArray(value)||value.length<schema.minItems||value.length>schema.maxItems||(schema.uniqueItems&&new Set(value).size!==value.length))throw Error('Invalid '+path);
  value.forEach((v,i)=>check(v,schema.items,path+'.'+i));
 }else if(schema.type==='integer'){
  if(!Number.isInteger(value)||value<schema.minimum||value>schema.maximum)throw Error('Invalid '+path);
 }else if(typeof value!==schema.type||(schema.maxLength&&value.length>schema.maxLength))throw Error('Invalid '+path);
}
const target=t=>({...t,timeBasis:'UTC+09:00'});
export function calculate(args,{raw=false}={}){
 check(args,raw?{...toolSchema,properties:baseProperties}:toolSchema,'input');
 if(own(args.birth,'hh')!==own(args.birth,'mm'))throw Error('Specify both hh and mm, or neither.');
 const {pointer,offset,limit,targets,cycleTarget,...rest}=args;
 return analyzeComprehensiveChart({...rest,policy:COMPREHENSIVE_CHART_VERSION,
  includeFamilyPerspectives:rest.includeFamilyPerspectives??(rest.kinshipConvention!==undefined),
  includeBodyUseTransition:rest.includeBodyUseTransition??(rest.referenceDetail==='full'||rest.includeLifeEventHypotheses===true),
  includeLifeEventHypotheses:rest.includeLifeEventHypotheses??(rest.referenceDetail==='full'&&!!targets&&rest.includeBodyUseTransition!==false),
  includeInterpretationContext:rest.includeInterpretationContext??(rest.referenceDetail==='full'),
  ...(targets?{targets:targets.map(target)}:{}),...(cycleTarget?{cycleTarget:target(cycleTarget)}:{})});
}
export function engineInfo(){return {engine:'saju-kit',commit:process.env.RAILWAY_GIT_COMMIT_SHA??null,policy:COMPREHENSIVE_CHART_VERSION};}
const esc=s=>String(s).replaceAll('~','~0').replaceAll('/','~1');
const bytes=v=>Buffer.byteLength(JSON.stringify(v));
const MAX_BYTES=32000;
export function selectResult(result,{pointer='',offset=0,limit=20}={}){
 if(pointer!==''&&(!pointer.startsWith('/')||/~(?![01])/.test(pointer)))throw Error('Invalid JSON pointer');
 let value=result;
 for(const key of pointer===''?[]:pointer.slice(1).split('/').map(s=>s.replaceAll('~1','/').replaceAll('~0','~'))){
  if(value===null||typeof value!=='object'||!own(value,key))throw Error('Pointer not found');
  if(Array.isArray(value)&&!/^(0|[1-9][0-9]*)$/.test(key))throw Error('Invalid array index');
  value=value[key];
 }
 const size=bytes(value),meta={source:engineInfo(),pointer,bytes:size,completeValue:size<=MAX_BYTES};
 if(meta.completeValue)return {...meta,value};
 if(value===null||typeof value!=='object')throw Error('Selected scalar exceeds tool response budget');
 const keys=Object.keys(value),end=Math.min(keys.length,offset+limit);
 return {...meta,totalChildren:keys.length,offset,nextOffset:end<keys.length?end:null,
  children:keys.slice(offset,end).map(k=>({pointer:pointer+'/'+esc(k),bytes:bytes(value[k]),kind:Array.isArray(value[k])?'array':value[k]===null?'null':typeof value[k]})),
  note:'The value is not included. Repeat with identical analysis inputs and a child pointer to retrieve exact engine output.'};
}
export function safeError(e){return e instanceof SajuError?{code:e.code,message:e.message}:{code:'request-error',message:'Invalid request or analysis failed. Check input and JSON pointer.'};}
