import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,mkdirSync,readdirSync,rmSync} from 'node:fs';
import {resolve,join,relative} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {auditArchitecture} from '../../scripts/audit-architecture.mjs';
import {auditDeadCode} from '../../scripts/audit-dead-code.mjs';
import {auditOrdinaryApplicability} from './ordinary-applicability-audit-v1.mjs';
import {auditStrengthDirections} from './strength-direction-diagnostics-v1.mjs';
import {auditModelDependence} from './strength-model-dependence-v1.mjs';
import {replayOrdinaryContrasts} from './ordinary-strength-contrast-replay-v1.mjs';
import {auditUsefulElementScope} from './useful-element-scope-audit-v1.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const sha='50ef94737f9d71c404add98ffe402827a19100d6';
const base=process.env.D7_PACKAGE_BASELINE;
assert.ok(base,'D7_PACKAGE_BASELINE must point to detached S5 checkout');
const run=(exe,args,cwd=root)=>execFileSync(exe,args,{cwd,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024}).trim();
assert.equal(run('git',['rev-parse','HEAD'],base),sha);
assert.equal(run('git',['status','--porcelain'],base),'');
assert.equal(run('git',['status','--porcelain']),'');
const changed=run('git',['diff','--name-only',sha,'HEAD']).split('\n').filter(Boolean);
assert.ok(changed.every(p=>p==='PLAN.md'||p.startsWith('docs/')||p.startsWith('research/special-formation/')||p.startsWith('.github/workflows/')));
const architecture=auditArchitecture(root);
for(const k of ['missing','violations','cycles','dynamicUnknown'])assert.deepEqual(architecture[k],[],k);
assert.deepEqual(architecture,auditArchitecture(base),'exact baseline graph and reachability');
const compatibility=auditDeadCode(root).compatibility,baselineCompatibility=auditDeadCode(base).compatibility;
for(const k of ['unreachableCompatibility','unreachableNonShims','researchReferencedNonShims','unclassifiedNonShims'])assert.deepEqual(compatibility[k],baselineCompatibility[k],k);
assert.deepEqual(compatibility.unclassifiedNonShims,[],'unclassified unreachable non-shims');
const tmp=mkdtempSync(join(tmpdir(),'saju-delivery-'));
const hash=b=>createHash('sha256').update(b).digest('hex');
function manifest(dir){
 const out={};
 function visit(p){for(const e of readdirSync(p,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  const f=join(p,e.name);if(e.isDirectory())visit(f);else{assert.ok(e.isFile());out[relative(dir,f)]=hash(readFileSync(f));}
 }}
 visit(dir);return out;
}
let packageEvidence;
try{
 const pack=(cwd,name)=>{
  const dir=join(tmp,name);mkdirSync(dir);
  const [p]=JSON.parse(run('npm',['pack','--json','--ignore-scripts','--pack-destination',dir],cwd));
  const extracted=join(dir,'unpacked');mkdirSync(extracted);
  const archive=join(dir,p.filename);run('tar',['-xzf',archive,'-C',extracted]);
  return {p,manifest:manifest(join(extracted,'package')),archiveDigest:hash(readFileSync(archive)),archive};
 };
 const a=pack(base,'baseline'),b=pack(root,'current');
 assert.deepEqual(a.manifest,b.manifest,'all extracted package file hashes');
 assert.equal(b.p.entryCount,Object.keys(b.manifest).length);
 assert.ok(!Object.keys(b.manifest).some(p=>p.startsWith('research/')||p.startsWith('test/')||p.startsWith('scripts/')));
 const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
 assert.equal(pkg.private,true);assert.equal(Object.keys(pkg.dependencies??{}).length,0);
 const install=join(tmp,'consumer');mkdirSync(install);mkdirSync(join(install,'node_modules','saju-kit'),{recursive:true});
 run('tar',['-xzf',b.archive,'-C',join(install,'node_modules','saju-kit'),'--strip-components=1']);
 const specifiers=Object.keys(pkg.exports).map(k=>k==='.'?'saju-kit':'saju-kit'+k.slice(1));
 const smoke=run(process.execPath,['--input-type=module','-e',`
  import assert from 'node:assert/strict';
  const specs=${JSON.stringify(specifiers)};
  for(const s of specs){const api=await import(s);assert.ok(Object.keys(api).length);}
  const cal=await import('saju-kit/calendar');assert.ok(cal.getSaju({y:2000,m:6,d:15,hh:12,mm:0}).pillars.day);
  const a=await import('saju-kit/analysis');assert.equal(typeof a.analyzeSaju,'function');
  await assert.rejects(import('saju-kit/research/special-formation/research-summary-v1.mjs'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'});
  console.log(JSON.stringify({imports:specs.length,researchImportRejected:true}));
 `],install);
 packageEvidence={entries:b.p.entryCount,compressedBytes:b.p.size,unpackedBytes:b.p.unpackedSize,matchingFileHashes:Object.keys(b.manifest).length,
  baselineArchiveDigest:a.archiveDigest,currentArchiveDigest:b.archiveDigest,archiveIdentical:a.archiveDigest===b.archiveDigest,...JSON.parse(smoke)};
}finally{rmSync(tmp,{recursive:true,force:true});}
console.log('D7_DELIVERY_PACKAGE '+JSON.stringify({head:run('git',['rev-parse','HEAD']),baseline:sha,changedPaths:changed.length,architecture:{sourceFiles:architecture.sourceFiles,edges:architecture.edges,violations:architecture.violations.length,cycles:architecture.cycles.length,missing:architecture.missing.length,unreachable:architecture.unreachableFromPublic.length,unreachableCompatibility:compatibility.unreachableCompatibility.length,researchReferencedNonShims:compatibility.researchReferencedNonShims.length,unclassifiedNonShims:compatibility.unclassifiedNonShims.length},package:packageEvidence}));
const a=auditOrdinaryApplicability();
const b=await auditStrengthDirections();
const c=await auditModelDependence();
const d=replayOrdinaryContrasts();
const e=auditUsefulElementScope();
assert.deepEqual([a.baseline.n,a.baseline.agree,a.baseline.disagree,a.baseline.unresolved],[100,48,2,50]);
assert.equal(b.n,100);assert.equal(b.abstentions,50);
assert.deepEqual(c.results.fixed.all,{n:100,agree:48,disagree:2,abstain:50});
assert.deepEqual(c.results.both.all,{n:100,agree:47,disagree:0,abstain:53});
assert.deepEqual(d.counts,{total:18,unmatched:14,labeled:8});
assert.equal(e.rows.length,173);
assert.ok([a,b,c,d,e].every(x=>x.decisionAuthority===false));
console.log('D7_DELIVERY_REPLAY '+JSON.stringify({ordinary:a.baseline,directions:{n:b.n,abstentions:b.abstentions},suppression:c.results.both.all,contrasts:d.counts,objectives:{complete:e.complete,partial:e.partial,provisional:e.provisional}}));
assert.equal(run('git',['status','--porcelain']),'');
assert.equal(run('git',['status','--porcelain'],base),'');
