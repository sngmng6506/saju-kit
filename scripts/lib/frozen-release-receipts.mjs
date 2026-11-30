// Record acceptance of the frozen descriptive engine only. This checks
// the supplied receipts' internal contract, not authenticity or prediction.
export const FROZEN_ENGINE='bbc6d4fae918e2717c19a384465c39d7be555957';
export const FROZEN_JOBS=Object.freeze(["native","architecture","layout","dead-code","pattern-outcome","pattern-outcome-reference","pattern-outcome-v2","pattern-outcome-v3","pattern-outcome-v4","pattern-outcome-v5","pattern-outcome-v6","pattern-outcome-v7","pattern-outcome-v8","pattern-outcome-v9","pattern-outcome-adjudication","pattern-outcome-prospective","pattern-outcome-integrated","pattern-outcome-efficacy","pattern-outcome-joint","pattern-outcome-mechanism-source","pattern-outcome-role-flow","pattern-outcome-root-context","pattern-outcome-command-replay","pattern-outcome-v10","pattern-outcome-modeled-consequences","pattern-outcome-modeled-coverage","pattern-outcome-native-p1","pattern-outcome-exposure","pattern-outcome-proof-obligations","pattern-outcome-relative-force-sensitivity","pattern-outcome-control-synthesis","useful-element-synthesis","useful-element-priority","useful-element-method-links","benchmark-synthesis","benchmark","pattern-strength-reference-basis","pattern-element-context-coverage","pattern-strength-source-conditions","pattern-residual-pressure","pattern-joint-residual-pressure","pattern-supply-preservation","pattern-interaction-scope","pattern-extended-supply","pattern-root-seed-sensitivity","pattern-root-independent-operation","pattern-action-purpose"]);
const clean=s=>s?.head===FROZEN_ENGINE&&s.clean===true&&s.dirty===''&&Array.isArray(s.untracked)&&s.untracked.length===0&&Array.isArray(s.errors)&&s.errors.length===0;
const consumerScopes={friends:'baseline and candidate tests/typecheck/build',rent:'baseline and candidate native tests and vendor integrity'};
export function inspectFrozenRelease(summary,consumers){
 const errors=[];
 if(summary?.schemaVersion!==2||summary.profile!=='full'||summary.head!==FROZEN_ENGINE||summary.finalHead!==FROZEN_ENGINE||summary.dirty!==''||summary.finalDirty!==''||summary.passed!==true||summary.decisionAuthority!==false)errors.push('summary-contract');
 const p=summary?.provenance;
 if(!clean(p?.before)||!clean(p?.after))errors.push('clean-head');
 if(p?.nativeFileCount!==181||!Array.isArray(p.nativeFiles)||p.nativeFiles.length!==181||new Set(p.nativeFiles).size!==181)errors.push('native-coverage');
 const receipts=summary?.receipts;
 if(!Array.isArray(receipts)||receipts.length!==FROZEN_JOBS.length||new Set(receipts.map(r=>r?.name)).size!==FROZEN_JOBS.length||FROZEN_JOBS.some(n=>!receipts.some(r=>r?.name===n&&r.passed===true&&r.exitCode===0&&r.signal===null&&r.error===null)))errors.push('job-coverage');
 for(const mode of ['friends','rent']){
  const r=consumers?.[mode];
  if(r?.mode!==mode||r?.candidate!==FROZEN_ENGINE||r?.status!=='PASS'||r?.scope!==consumerScopes[mode]||typeof r?.consumerSha!=='string'||!/^[0-9a-f]{40}$/.test(r.consumerSha))errors.push('consumer-'+mode);
 }
 return {engine:FROZEN_ENGINE,passed:errors.length===0,errors,consumerShas:{friends:consumers?.friends?.consumerSha??null,rent:consumers?.rent?.consumerSha??null},decisionAuthority:false,licenseCleared:false,scope:'receipt consistency only'};
}
