import {getSaju} from '../../core/calendar.js';
import {lifeStage} from '../../core/root-dynamics.js';
import {SajuError} from '../../core/error.js';
import {projectNayinTaiyuan} from './nayin-taiyuan-v1.js';
import {projectMinggongShengong} from './minggong-shengong-v1.js';
import {projectMinorLuck} from './minor-luck-v1.js';
import {projectMultiGongmang} from './multi-gongmang-v1.js';
import {analyzeShinsalKnowledge,SHINSAL_KNOWLEDGE_VERSION} from './shinsal-knowledge-v1.js';
import {analyzeLifeStageMatrix,LIFE_STAGE_MATRIX_VERSION} from './life-stage-matrix-v1.js';

export const AUXILIARY_CYCLES_VERSION='auxiliary-cycles-v1-preview';
const positions=['year','month','day','hour'];

export function analyzeAuxiliaryCycles(input){
 if(!input||input.policy!==AUXILIARY_CYCLES_VERSION||!input.birth||
 !['verified-chart','provisional-chart'].includes(input.birthBasis)||
 (input.gender!==undefined&&!['남','여'].includes(input.gender))||
 (input.age!==undefined&&(!Number.isInteger(input.age)||input.age<1||input.age>120)))
  throw new SajuError('auxiliary-cycles-input','보조 명리 정책, 출생 근거, 선택적 연령 및 성별 관례를 확인해 주세요.');
 return projectAuxiliaryCycles(getSaju(input.birth),input);
}
// Trusted request-local chart. Public boundary validates options before projection.
export function projectAuxiliaryCycles(chart,input){
 const p=chart.pillars;
 const nayinTaiyuan=projectNayinTaiyuan(chart,input),minggongShengong=projectMinggongShengong(chart,input);
 const minorLuck=input.age===undefined?null:projectMinorLuck(chart,input);
 const gongmang=projectMultiGongmang(chart,input);
 const shinsal=analyzeShinsalKnowledge({saju:chart,birthBasis:input.birthBasis,policy:SHINSAL_KNOWLEDGE_VERSION});
 const lifeStages=analyzeLifeStageMatrix({saju:chart,birthBasis:input.birthBasis,policy:LIFE_STAGE_MATRIX_VERSION});
 const modules={nayinTaiyuan,minggongShengong,minorLuck,gongmang,shinsal,lifeStages};
 const restricted=input.birthBasis==='provisional-chart';
 // These IDs refer to existing module cells, not additional independent observations.
 const natalLinks=restricted?[]:positions.filter(position=>p[position]).map(position=>({
  position,nayinPosition:position,
  starGroupIds:shinsal.targetGroups.filter(g=>g.target.position===position).map(g=>g.id),
  stageCellIds:lifeStages.references.flatMap(r=>r.relations.filter(c=>c.targetPosition===position).map(c=>c.id)),
  voidReferencePositions:gongmang.references.filter(r=>r.targets.some(t=>t.position===position&&t.matched===true)).map(r=>r.position),
  canonicalVoidGroupId:shinsal.targetGroups.find(g=>g.symbol==='gongmang'&&g.target.position===position)?.id??null,
  actualImpact:null
 }));
 // A derived pillar is an occurrence of a specific convention, never a new natal anchor.
 const derivedLinks=[];
 const add=(path,pillar)=>{
  if(!pillar)return;
  derivedLinks.push({path,
   natalMatches:positions.filter(position=>p[position]&&p[position].branch===pillar.branch).map(position=>({position,samePillar:p[position].text===pillar.text})),
   references:gongmang.references.map(r=>({position:r.position,
    voidMatched:r.xun?r.xun.voidBranches.includes(pillar.branch):null,
    lifeStage:p[r.position]?lifeStage(p[r.position].stem,pillar.branch):null})),
   actualImpact:null});
 };
 if(!restricted){
  nayinTaiyuan.taiyuan.forEach((v,i)=>add(['nayinTaiyuan','taiyuan',i,'pillar'],v.pillar));
  minggongShengong.views.forEach((v,i)=>{for(const k of ['ming','shen'])add(['minggongShengong','views',i,k,'pillar'],v[k].pillar);});
  minorLuck?.views.forEach((v,i)=>add(['minorLuck','views',i,'pillar'],v.pillar));
  gongmang.temporal?.layers.forEach((v,i)=>add(['gongmang','temporal','layers',i,'pillar'],v.pillar));
 }
 const statuses=Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,v?.status??'not-requested']));
 const status=restricted?'restricted':Object.values(statuses).every(s=>['diagnostic','observed','not-requested'].includes(s))?'diagnostic':'partial';
 return {version:AUXILIARY_CYCLES_VERSION,status,completeHour:p.hour!==null,canonicalReference:'day',
  modules,statuses,natalLinks,derivedLinks,
  selectionAuthority:false,empiricallyValidated:false,actualImpact:null,
  limitations:['symbolic-observation-only','no-native-judgment-rerun','derived-pillar-not-natal-anchor',
   'links-not-independent-confirmation','no-convention-selection','no-combined-score','no-event-prediction']};
}
