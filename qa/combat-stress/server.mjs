import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash,randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const helperRoot=path.dirname(fileURLToPath(import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff'};

async function files(root,relative=''){
 const rows=[];
 for(const entry of await fs.readdir(path.join(root,relative),{withFileTypes:true})){
  const name=path.posix.join(relative,entry.name);
  if(entry.isDirectory())rows.push(...await files(root,name));
  else if(entry.isFile()){const data=await fs.readFile(path.join(root,name));rows.push({path:name,bytes:data.length,sha256:sha(data)});}
  else throw Error('Unsupported non-file source entry: '+name);
 }
 return rows.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
export async function sourceBinding(sourceRoot){
 const runtime=await files(path.join(sourceRoot,'dist')),helpers=await files(helperRoot);
 const gitSHA=execFileSync('git',['rev-parse','HEAD'],{cwd:sourceRoot,encoding:'utf8'}).trim();
 const dirtyRuntime=execFileSync('git',['status','--porcelain','--untracked-files=all','--','dist'],{cwd:sourceRoot,encoding:'utf8'}).trim();
 return {capturedAt:new Date().toISOString(),gitSHA,sourceRoot,runtimeDigest:sha(JSON.stringify(runtime)),runtimeFileCount:runtime.length,runtimeBytes:runtime.reduce((n,r)=>n+r.bytes,0),dirtyRuntime,helperDigest:sha(JSON.stringify(helpers)),helperFiles:helpers,runtimeFiles:runtime};
}
export function requestTarget(rawURL,sourceRoot){
 const u=new URL(rawURL,'http://qa.invalid'),decoded=decodeURIComponent(u.pathname);
 if(decoded.includes('\0'))return null;
 const roots=[['/qa/combat-stress/',helperRoot],['/dist/',path.join(sourceRoot,'dist')]];
 for(const [prefix,root] of roots){
  if(!decoded.startsWith(prefix))continue;
  const relative=decoded.slice(prefix.length)||'index.html',target=path.resolve(root,relative);
  if(target===root||!target.startsWith(root+path.sep))return null;
  // Server source is never exposed and QA serves only its fixed public files.
  if(prefix.startsWith('/qa/')&&!['index.html','frame.html','runner.js','fixtures.js'].includes(relative))return null;
  if(!mime[path.extname(target)])return null;
  return target;
 }
 return null;
}
export async function createStressServer({sourceRoot=path.resolve(helperRoot,'../..'),reportRoot,host='127.0.0.1',port=4187}={}){
 if(!reportRoot)throw Error('Pass a separate scratch report directory');
 const baseline=await sourceBinding(sourceRoot);if(baseline.dirtyRuntime)throw Error('Runtime must be frozen and clean before serving a measured benchmark');
 await fs.mkdir(reportRoot,{recursive:true});
 const respond=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));};
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://qa.invalid');
   if(req.method==='GET'&&url.pathname==='/__combat_stress/source'){respond(res,200,await sourceBinding(sourceRoot));return;}
   if(req.method==='POST'&&url.pathname==='/__combat_stress/report'){
    // Dedicated local synthetic QA output only. No game save or remote upload API.
    let bytes=0,body='';for await(const chunk of req){bytes+=chunk.length;if(bytes>4*1024*1024)throw Error('QA report exceeds 4 MiB');body+=chunk;}
    const report=JSON.parse(body);
    if(report.taskId!=='R4-05-20'||!Array.isArray(report.cases)||report.cases.length>6||!report.cases.every(c=>[1,10,20].includes(c.count)&&[30000,60000].includes(c.durationMs)))throw Error('Unexpected synthetic report shape');
    const end=await sourceBinding(sourceRoot),unchanged=report.sourceStart?.gitSHA===end.gitSHA&&report.sourceStart?.runtimeDigest===end.runtimeDigest&&report.sourceStart?.helperDigest===end.helperDigest&&!end.dirtyRuntime;
    report.serverFinalBinding=end;report.serverSourceUnchanged=unchanged;if(!unchanged)report.status='INVALID_SOURCE_CHANGED';
    const name='R4_05_20_'+new Date().toISOString().replace(/[:.]/g,'-')+'_'+randomBytes(4).toString('hex')+'.json',target=path.join(reportRoot,name),data=JSON.stringify(report,null,2)+'\n';
    await fs.writeFile(target,data,{flag:'wx'});respond(res,200,{path:target,sha256:sha(data),bytes:Buffer.byteLength(data),sourceUnchanged:unchanged});return;
   }
   if(req.method!=='GET'&&req.method!=='HEAD'){respond(res,405,{error:'Unsupported method'});return;}
   if(url.pathname==='/'){res.writeHead(302,{Location:'/qa/combat-stress/'});res.end();return;}
   const target=requestTarget(req.url,sourceRoot);if(!target){respond(res,404,{error:'QA path not found'});return;}
   const stat=await fs.lstat(target);if(!stat.isFile()||stat.isSymbolicLink()){respond(res,404,{error:'Not a source file'});return;}
   const data=await fs.readFile(target);res.writeHead(200,{'Content-Type':mime[path.extname(target)],'Content-Length':data.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
  }catch(error){respond(res,error.code==='ENOENT'?404:400,{error:error.message});}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
 return {server,binding:baseline,address:server.address()};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2),arg=(key,fallback)=>{const i=args.indexOf(key);return i<0?fallback:args[i+1];};
 const sourceRoot=path.resolve(arg('--source',path.resolve(helperRoot,'../..'))),reportRoot=path.resolve(arg('--reports',path.resolve(sourceRoot,'../scope-audit/combat-stress/actual'))),port=Number(arg('--port','4187')),host=arg('--host','127.0.0.1');
 const running=await createStressServer({sourceRoot,reportRoot,port,host});
 process.stdout.write(JSON.stringify({url:'http://'+host+':'+running.address.port+'/qa/combat-stress/',sourceSHA:running.binding.gitSHA,runtimeDigest:running.binding.runtimeDigest,reportRoot})+'\n');
}
