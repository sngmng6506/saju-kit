// Controlled research experiment only. The frozen modules are never edited.
// Temporary copies redirect ONLY static import specifiers. No consumer
// entrypoint imports this file, no eval, no global application cache.
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const names=['operational-policy.mjs',...Array.from({length:4},(_,i)=>'operational-policy-v'+(i+2)+'.mjs')];
const original=n=>new URL(n,import.meta.url);
const native=original('./integrated-review.mjs').href;
const ownImport=/^import\s+[^\n]+?\s+from\s+'([^']+)';$/gm;
const manifest=JSON.parse(readFileSync(original('./frozen-v5-source-manifest.json'),'utf8'));
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function verify(n,b){
 const f=manifest.files.find(f=>f.path==='research/transformation/'+n);
 if(!f||f.blob!==hash(b))throw Error('frozen experiment source mismatch: '+n);
}
export async function withObservationReuseExperiment(use){
 const dir=mkdtempSync(join(tmpdir(),'saju-observation-reuse-'));
 try{
  const wrapper=`import {reviewIntegratedTransformation as native} from ${JSON.stringify(native)};
let active=null;
const freeze=(x,seen=new WeakSet())=>{
 if(!x||typeof x!=='object'||seen.has(x))return x;
 seen.add(x);for(const child of Object.values(x))freeze(child,seen);return Object.freeze(x);
};
export function runRequest(saju,fn,{reuse=true}={}){
 if(active)throw Error('nested request');
 const scope={saju,reuse,invocations:0,nativeCalls:0,value:null};
 active=scope;
 try{
  const result=fn({saju});
  if(result&&typeof result.then==='function')throw Error('synchronous experiment only');
  return {result,counts:{invocations:scope.invocations,nativeCalls:scope.nativeCalls}};
 }finally{active=null;}
}
export function reviewIntegratedTransformation({saju}={}){
 if(!active||active.saju!==saju)throw Error('foreign observation');
 active.invocations++;
 if(active.reuse&&active.value!==null)return active.value;
 active.nativeCalls++;
 const result=native({saju});
 if(active.reuse)active.value=freeze(result);
 return active.reuse?active.value:result;
}
`;
  writeFileSync(join(dir,'reuse.mjs'),wrapper);
  for(const n of names){
   const buf=readFileSync(original('./'+n));verify(n,buf);
   const src=buf.toString('utf8');let nativeImports=0,changed=0;
   const rewritten=src.replace(ownImport,(statement,spec)=>{
    if(!spec.startsWith('.'))throw Error('unexpected nonrelative import');
    let to;
    if(spec==='./integrated-review.mjs'){to='./reuse.mjs';nativeImports++;}
    else if(names.includes(spec.slice(2)))to=spec;
    else to=new URL(spec,original('./'+n)).href;
    changed++;return statement.replace("'"+spec+"'",JSON.stringify(to));
   });
   if(nativeImports!==1||changed!==src.split('\n').filter(l=>l.startsWith('import ')).length)throw Error('import inventory mismatch: '+n);
   writeFileSync(join(dir,n),rewritten);
  }
  const {runRequest}=await import(pathToFileURL(join(dir,'reuse.mjs')).href);
  const {predictOperationalTransformationV5:predict}=await import(pathToFileURL(join(dir,names.at(-1))).href);
  const api=Object.freeze({run:(saju,options)=>runRequest(saju,predict,options),runRequest});
  return await use(api);
 }finally{rmSync(dir,{recursive:true,force:true});}
}
