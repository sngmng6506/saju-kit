import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),tmp=mkdtempSync(join(tmpdir(),'saju-pack-'));
const npm=(cwd,...args)=>execFileSync(process.platform==='win32'?'npm.cmd':'npm',args,{cwd,encoding:'utf8',maxBuffer:16*1024*1024});
try{
 const [pack]=JSON.parse(npm(root,'pack','--json','--pack-destination',tmp));
 const tar=join(tmp,pack.filename);
 writeFileSync(join(tmp,'package.json'),JSON.stringify({name:'saju-isolated-consumer',private:true,type:'module'}));
 npm(tmp,'install','--ignore-scripts','--no-audit','--no-fund','--package-lock=false',tar);
 const pkg=JSON.parse(readFileSync(join(tmp,'node_modules/saju-kit/package.json'),'utf8'));
 assert.equal(Object.keys(pkg.dependencies??{}).length,0);
 for(const f of pack.files.filter(f=>f.path.startsWith('src/')||f.path.startsWith('types/')))assert.deepEqual(readFileSync(join(tmp,'node_modules/saju-kit',f.path)),readFileSync(join(root,f.path)));
 const manifest=JSON.parse(readFileSync(join(root,'research/semantic-interpretation/v41-capability-inventory.json'),'utf8'));
 writeFileSync(join(tmp,'smoke.mjs'),`import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION,selectComprehensiveTopicEvidence,COMPREHENSIVE_TOPIC_VERSION,resolveComprehensiveTopicEvidence} from 'saju-kit/service';
const entries=${JSON.stringify(manifest.entrypoints)};
for(const [id,e] of Object.entries(entries)){const m=await import(id==='.'?'saju-kit':'saju-kit'+id.slice(1));assert.deepEqual(Object.keys(m).sort(),e.symbols);}
const r=analyzeComprehensiveChart({birth:{y:2000,m:1,d:2,hh:12,mm:0},birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION});
const p=selectComprehensiveTopicEvidence(r,{topic:'classical',policy:COMPREHENSIVE_TOPIC_VERSION});assert.equal(r.selectionAuthority,false);assert.ok(p.references.length);assert.notEqual(resolveComprehensiveTopicEvidence(p,p.references[0].id),null);
const service=await import('saju-kit/service');
const integrated=service.projectIntegratedPerspectives(r,{policy:service.INTEGRATED_PERSPECTIVES_VERSION,palaceConvention:service.PALACE_STARS_CONVENTION,bodyUseConvention:service.BODY_USE_CONVENTION});
const focused=service.selectIntegratedActorEvidence(integrated,{policy:service.INTEGRATED_PERSPECTIVES_VERSION,actorId:'visible:month'});
assert.equal(focused.actor.position,'month');assert.equal(focused.selectionAuthority,false);
const timeline=service.analyzeBodyUseTimeline({birth:{y:2000,m:1,d:2,hh:12,mm:0},birthBasis:'verified-chart',policy:service.BODY_USE_TIMELINE_VERSION,convention:service.BODY_USE_CONVENTION,targets:[{y:2026,m:1,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun']});
assert.equal(timeline.frames.length,1);assert.equal(timeline.selectedUse,null);assert.deepEqual(timeline.frames[0].availableLayers,['seun']);
console.log(JSON.stringify({entrypoints:Object.keys(entries).length,refs:p.references.length,integratedActors:integrated.actorIndex.length,bodyUseFrames:timeline.frames.length}));`);
 const smoke=JSON.parse(execFileSync(process.execPath,['smoke.mjs'],{cwd:tmp,encoding:'utf8'}));
 copyFileSync(join(root,'scripts/type-contract/comprehensive-consumer.mts'),join(tmp,'consumer.mts'));
 npm(tmp,'exec','--yes','--package=typescript@5.9.3','--','tsc','--noEmit','--strict','--target','ES2022','--module','NodeNext','--moduleResolution','NodeNext','--skipLibCheck','false','consumer.mts');
 console.log('V41_PACKAGE '+JSON.stringify({node:process.version,bytes:pack.size,unpackedBytes:pack.unpackedSize,files:pack.files.length,sourceAndTypeFiles:pack.files.filter(f=>f.path.startsWith('src/')||f.path.startsWith('types/')).length,sha256:createHash('sha256').update(readFileSync(tar)).digest('hex'),...smoke,typescript:true}));
}finally{rmSync(tmp,{recursive:true,force:true});}
