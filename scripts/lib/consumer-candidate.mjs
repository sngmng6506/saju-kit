// Consume the movement application's own prepared candidate contract.
// No source closure, movement policy or adapter generation is duplicated.
import {readFileSync,readdirSync,mkdirSync,writeFileSync,rmSync,existsSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const validPath=x=>/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.js$/.test(x);
const vendorOf=x=>'site/saju/lib/kit-'+x.slice(0,7);
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const check=(ok,reason)=>{if(!ok)throw Error('Prepared movement candidate: '+reason);};
function filesAt(root,prefix=''){
 const result=[];
 for(const e of readdirSync(join(root,prefix),{withFileTypes:true})){
  const p=prefix?prefix+'/'+e.name:e.name;
  if(e.isDirectory())result.push(...filesAt(root,p));
  else {check(e.isFile(),'unexpected entry '+p);result.push(p);}
 }
 return result.sort();
}
export function installPreparedMovement({work,prepared,candidate,sourceBytes}){
 const pinPath='scripts/saju-kit-pin.json',adapterPath='site/saju/kit-adapter.js',reportPath='saju-update-report.json';
 const old=json(join(work,pinPath)),pin=json(join(prepared,pinPath)),report=json(join(prepared,reportPath));
 check(sha(candidate)&&sha(old.commit)&&candidate!==old.commit&&candidate.slice(0,7)!==old.commit.slice(0,7),'candidate identity');
 check(old.source==='src'&&old.vendor===vendorOf(old.commit)&&pin.source==='src'&&pin.repository===old.repository&&pin.commit===candidate&&pin.vendor===vendorOf(candidate)&&pin.selection==='static-closure-v1','pin identity');
 check(report.baseline===old.commit&&report.candidate===candidate&&report.equal===true&&report.errors===0&&report.cases===630&&Number.isSafeInteger(report.baselineRows)&&report.baselineRows>0&&report.disposition==='parity-pass-review-required','parity receipt');
 check(isDeepStrictEqual(report.changes,{saju:0,daeun:0,timeline:0,overview:0}),'changed output');
 check(pin.files&&typeof pin.files==='object'&&!Array.isArray(pin.files)&&isDeepStrictEqual(pin.files,report.files),'manifest receipt');
 const paths=Object.keys(pin.files);
 check(paths.length>0&&paths.every(p=>validPath(p)&&sha(pin.files[p]))&&['core/calendar.js','features/movement-v6/index.js'].every(p=>Object.hasOwn(pin.files,p)),'manifest paths');
 const expected=[pinPath,adapterPath,reportPath,...paths.map(p=>pin.vendor+'/'+p)].sort();
 check(isDeepStrictEqual(filesAt(prepared),expected),'unexpected or missing prepared files');
 check(lstatSync(join(work,old.vendor)).isDirectory()&&!existsSync(join(work,pin.vendor)),'vendor destination');
 const bytes=paths.map(p=>{
  const b=readFileSync(join(prepared,pin.vendor,p));
  const source=sourceBytes(candidate,'src/'+p);
  check(hash(b)===pin.files[p]&&Buffer.isBuffer(source),'blob identity '+p);
  check(b.equals(source),'candidate source '+p);
  return [p,b];
 });
 const pinBytes=readFileSync(join(prepared,pinPath)),adapter=readFileSync(join(prepared,adapterPath));
 // Validate every file before writes. Caller owns an isolated worktree;
 // consumer verifyVendor checks the generated adapter after installation.
 for(const [p,b] of bytes){const dest=join(work,pin.vendor,p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,b);}
 writeFileSync(join(work,pinPath),pinBytes);writeFileSync(join(work,adapterPath),adapter);
 rmSync(join(work,old.vendor),{recursive:true,force:true});
 return {baseline:old.commit,candidate,cases:report.cases,baselineRows:report.baselineRows,changes:report.changes,files:paths.length,equal:true};
}
