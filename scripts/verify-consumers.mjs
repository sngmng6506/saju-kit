import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,readdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {installPreparedMovement} from './lib/consumer-candidate.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:16*1024*1024}).trim();
const run=(cwd,exe,args)=>execFileSync(exe,args,{cwd,stdio:'inherit',env:{...process.env,CI:'true'}});
const npm=(cwd,...args)=>{
 if(!process.env.npm_execpath)throw new Error('Invoke through npm run verify:consumers');
 run(cwd,process.execPath,[process.env.npm_execpath,...args]);
};
const list=(cwd,...args)=>git(cwd,...args).split('\n').filter(Boolean);
const sourceFiles=(sha)=>list(root,'ls-tree','-r','--name-only',sha,'src','types');
const sourceBytes=(sha,path)=>execFileSync('git',['show',sha+':'+path],{cwd:root,maxBuffer:16*1024*1024});
const jsFiles=(dir,pattern)=>readdirSync(dir).filter(n=>pattern.test(n)).sort().map(n=>join(dir,n));
const runRentTests=cwd=>run(cwd,process.execPath,['--test',...jsFiles(join(cwd,'tests'),/\.test\.mjs$/),...jsFiles(join(cwd,'scripts'),/^test_saju_.*\.mjs$/)]);
const args=process.argv.slice(2),mode=args[0],consumerPath=args[1];
if(!['friends','rent'].includes(mode)||!consumerPath||args.length>3)throw new Error('Usage: npm run verify:consumers -- <friends|rent> <checkout> [candidate]');
const consumer=resolve(consumerPath),candidate=git(root,'rev-parse','--verify',(args[2]??'HEAD')+'^{commit}'),consumerSha=git(consumer,'rev-parse','HEAD');
const tmp=mkdtempSync(resolve(tmpdir(),'saju-consumer-')),work=join(tmp,'consumer'),kit=join(tmp,'kit'),added=[];
function checkout(repo,path,sha){git(repo,'worktree','add','--detach',path,sha);added.push([repo,path]);}
try{
 checkout(consumer,work,consumerSha);
 console.log(JSON.stringify({mode,consumerSha,candidate,stage:'baseline'}));
 if(mode==='friends'){
  const lock=readFileSync(join(work,'package-lock.json'));
  npm(work,'ci');npm(work,'run','check');
  checkout(root,kit,candidate);
  const metadata=JSON.parse(readFileSync(join(kit,'package.json'),'utf8'));
  if(metadata.name!=='saju-kit'||!/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(metadata.version))throw new Error('Unsupported package identity');
  const tar=join(tmp,metadata.name+'-'+metadata.version+'.tgz');
  npm(kit,'pack','--pack-destination',tmp);
  if(!existsSync(tar))throw new Error('Expected package tarball missing: '+tar);
  console.log(JSON.stringify({mode,consumerSha,candidate,stage:'candidate'}));
  npm(work,'install','--no-save','--package-lock=false','--ignore-scripts',tar);
  for(const file of sourceFiles(candidate)){
   if(!readFileSync(join(work,'node_modules','saju-kit',file)).equals(readFileSync(join(kit,file))))throw new Error('Installed candidate differs: '+file);
  }
  if(!readFileSync(join(work,'package-lock.json')).equals(lock))throw new Error('Consumer lock changed');
  npm(work,'run','check');
 }else{
  runRentTests(work);
  console.log(JSON.stringify({mode,consumerSha,candidate,stage:'candidate'}));
  const prepare=join(work,'scripts','prepare-saju-update.mjs');
  if(!existsSync(prepare))throw Error('Consumer checkout lacks prepared movement update contract');
  const prepared=join(tmp,'prepared');
  run(work,process.execPath,[prepare,root,candidate,prepared]);
  const parity=installPreparedMovement({work,prepared,candidate,sourceBytes});
  run(work,process.execPath,['scripts/sync-saju-kit.mjs','--check']);
  runRentTests(work);
  console.log(JSON.stringify({mode,consumerSha,candidate,stage:'movement-parity',parity}));
 }
 console.log(JSON.stringify({mode,consumerSha,candidate,status:'PASS',scope:mode==='friends'?'baseline and candidate tests/typecheck/build':'baseline and candidate native tests and vendor integrity'}));
}finally{
 for(const [repo,path] of added.reverse())git(repo,'worktree','remove','--force',path);
 rmSync(tmp,{recursive:true,force:true});
}
