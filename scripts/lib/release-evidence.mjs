// Acceptance consistency only: local receipts are not independent certification.
export const RELEASE_STAGES=Object.freeze(['types','package','native-full','benchmark','friends','rent']);
export function inspectReleaseEvidence({head,stages,full,benchmark,pack,consumers,nativeFiles,jobNames,packagePaths}){
 const errors=[];
 const sameSet=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
 const clean=s=>s?.head===head&&s.clean===true&&s.dirty===''&&Array.isArray(s.untracked)&&!s.untracked.length&&Array.isArray(s.errors)&&!s.errors.length;
 if(!/^[0-9a-f]{40}$/.test(head??''))errors.push('head');
 if(!Array.isArray(stages)||!sameSet(stages.map(r=>r.name),RELEASE_STAGES)||stages.some(r=>r.passed!==true||r.exitCode!==0||r.signal!==null||r.error!==null))errors.push('stages');
 if(full?.schemaVersion!==2||full.profile!=='full'||full.head!==head||full.finalHead!==head||full.passed!==true||full.decisionAuthority!==false||!clean(full.provenance?.before)||!clean(full.provenance?.after)||full.provenance.nativeFileCount!==nativeFiles.length||!sameSet(full.provenance.nativeFiles,nativeFiles)||!Array.isArray(full.receipts)||!sameSet(full.receipts.map(r=>r.name),jobNames)||full.receipts.some(r=>r.passed!==true||r.exitCode!==0||r.signal!==null||r.error!==null))errors.push('native-full');
 const workloads=['calendar','natal','shinsal','temporal','movement','combined'];
 // Three rounds over four fixed charts; verify that the parity receipt also
 // contains actual measurements. No speed or memory budget is imposed.
 const measured=m=>m!=null&&/^[0-9a-f]{64}$/.test(m.sha256??'')&&m.samples===12
  &&['importMs','p50Ms','p95Ms','meanMs'].every(k=>Number.isFinite(m[k])&&m[k]>=0)
  &&m.p50Ms<=m.p95Ms
  &&['importHeapDeltaBytes','importRssDeltaBytes'].every(k=>Number.isSafeInteger(m[k]))
  &&Number.isSafeInteger(m.peakRssKiB)&&m.peakRssKiB>0
  &&Number.isFinite(m.meanJsonBytes)&&m.meanJsonBytes>0
  &&Number.isSafeInteger(m.maxJsonBytes)&&m.maxJsonBytes>=m.meanJsonBytes;
 if(benchmark?.schemaVersion!==1||benchmark.head!==head||benchmark.passed!==true||benchmark.rounds!==3||!Array.isArray(benchmark.results)||!sameSet(benchmark.results.map(r=>r.name),workloads)||benchmark.results.some(r=>r.parity!==true||!measured(r.root)||!measured(r.narrow)||r.root.sha256!==r.narrow.sha256)||benchmark.reuse?.parity!==true||!measured(benchmark.reuse.combined)||!measured(benchmark.reuse.separate)||benchmark.reuse.combined.sha256!==benchmark.reuse.separate.sha256)errors.push('benchmark');
 if(!Array.isArray(pack)||pack.length!==1||pack[0]?.name!=='saju-kit'||!Array.isArray(pack[0]?.files)||packagePaths.some(p=>!pack[0].files.some(f=>f.path===p)))errors.push('package');
 const scopes={friends:'baseline and candidate tests/typecheck/build',rent:'baseline and candidate native tests and vendor integrity'};
 for(const mode of ['friends','rent']){
  const r=consumers?.[mode];
  if(r?.mode!==mode||r.candidate!==head||r.status!=='PASS'||r.scope!==scopes[mode]||!/^[0-9a-f]{40}$/.test(r.consumerSha??''))errors.push(mode);
 }
 return {passed:errors.length===0,errors,decisionAuthority:false,licenseCleared:false};
}
