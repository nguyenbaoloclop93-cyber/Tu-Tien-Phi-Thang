// Local synthetic QA only. Hosted identity remains in the Sites adapter.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {MIME,sha256,validateRuntime} from './client-artifact.mjs';

const fixtures={'qa-v040.json':'tests/fixtures/v0.4.0.json','qa-check.html':'tests/browser.html',
  'qa-v010.json':'tests/fixtures/v0.1.0.json','qa-v020.json':'tests/fixtures/v0.2.0.json','qa-v030.json':'tests/fixtures/v0.3.0.json'};
export async function createPreviewServer({projectRoot=path.resolve('.'),runtimeRoot}={}){
  // Validation runs before listening. There is no fallback to canonical dist.
  // A process serves one artifact generation; rebuilds require a restart.
  const {clientRoot,manifest,publicFiles}=await validateRuntime(projectRoot,{runtimeRoot});
  return http.createServer(async(req,res)=>{
    const send=(status,type,data='')=>{
      res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(req.method==='HEAD'?undefined:data);
    };
    if(!['GET','HEAD'].includes(req.method)){send(405,'text/plain');return;}
    let key;
    try{const url=new URL(req.url,'http://localhost');key=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));}
    catch{send(400,'text/plain');return;}
    if(key==='access-check.json'){
      send(200,'application/json',JSON.stringify({site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true}));return;
    }
    if(Object.hasOwn(fixtures,key)){
      try{send(200,MIME[path.extname(key)],await fs.readFile(path.join(projectRoot,fixtures[key])));}
      catch{send(404,'text/plain');}return;
    }
    if(!publicFiles.has(key)){send(404,'text/plain');return;}
    try{
      const bytes=await fs.readFile(path.join(clientRoot,key)),expected=manifest.outputs['dist/'+key];
      if(bytes.length!==expected.bytes||sha256(bytes)!==expected.sha256){
        send(503,'text/plain','Compiled runtime changed. Rebuild and restart the preview.');return;
      }
      send(200,MIME[path.extname(key)]||'application/octet-stream',bytes);
    }catch{send(503,'text/plain','Compiled runtime is incomplete. Rebuild and restart the preview.');}
  });
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const args=process.argv.slice(2),port=Number(process.env.PORT||args[args.indexOf('--port')+1])||4173;
  const server=await createPreviewServer();
  server.listen(port,process.env.SITES_MANAGED_LINUX_CONTAINER==='1'?'0.0.0.0':'127.0.0.1');
}
