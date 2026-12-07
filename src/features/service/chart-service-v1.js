import {getSaju} from '../../core/calendar.js';
import {analyzeNatalStructure} from '../../core/natal.js';
import {SajuError} from '../../core/error.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {projectKnowledgeOutput} from '../interpretation/knowledge-api-v1.js';
import {projectChartConcepts} from '../education/chart-concepts-v1.js';
import {projectEducationOutput} from '../education/education-api-v1.js';
import {projectExplanationData} from './explanation-data-v1.js';
export const CHART_SERVICE_VERSION='chart-service-v1-preview';
const allowed=['structure','profile','knowledge','education','explanation'];
export function analyzeChartService(input){
 if(!input||input.policy!==CHART_SERVICE_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis))throw new SajuError('chart-service-input','명식 서비스 정책 및 출생 정보를 확인해 주세요.');
 const include=input.include===undefined?['structure','profile']:input.include;
 if(!Array.isArray(include)||!include.length||new Set(include).size!==include.length||include.some(id=>!allowed.includes(id)))throw new SajuError('chart-service-modules','분석 기능을 확인해 주세요.');
 const b=input.birth;
 const birth={y:b.y,m:b.m,d:b.d,hh:b.hh,mm:b.mm,calendar:b.calendar,leapMonth:b.leapMonth,timezone:b.timezone,options:b.options};
 const needsKnowledge=include.some(id=>id!=='structure');
 const bundle=needsKnowledge?buildChartKnowledge({birth,birthBasis:input.birthBasis,target:input.target,gender:input.gender,policy:CHART_KNOWLEDGE_VERSION}):null;
 const saju=bundle?.saju??getSaju(birth);
 const knowledge=bundle?.knowledge;
 const modules={};
 if(include.includes('structure'))modules.structure=analyzeNatalStructure({saju});
 if(include.includes('profile'))modules.profile=structuredClone(knowledge.profile);
 if(include.includes('knowledge'))modules.knowledge=projectKnowledgeOutput(knowledge,{detail:input.detail,domains:input.domains,target:input.target});
 if(include.includes('education'))modules.education=projectEducationOutput(projectChartConcepts(saju,knowledge),{conceptIds:input.conceptIds});
 if(include.includes('explanation'))modules.explanation=projectExplanationData(knowledge,saju,{topic:input.topic});
 return {version:CHART_SERVICE_VERSION,birthBasis:input.birthBasis,completeHour:saju.pillars.hour!==null,pillars:structuredClone(saju.pillars),included:[...include],judgmentStatus:knowledge?.status??null,modules,empiricallyValidated:false,limitations:['birth-basis-is-caller-declared','traditional-interpretation-not-prediction','no-birth-time-inference','no-personal-input-echo']};
}
