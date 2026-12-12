// Local QA only. Hosted identity is checked by the Sites adapter in server/access.js.
import http from 'node:http';
import fs from 'node:fs/promises';import path from 'node:path';
const args=process.argv.slice(2),portIdx=args.indexOf('--port'),port=Number(process.env.PORT||(portIdx!==-1?args[portIdx+1]:undefined))||3000;
const hostIdx=args.indexOf('--host'),host=hostIdx===-1?'0.0.0.0':args[hostIdx+1];
if(!host)throw Error('Missing --host address.');
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff':'font/woff','.txt':'text/plain'};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost'),key=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1));
 if(key==='access-check.json'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true}));return}
 const fixtures={'qa-master-browser.html':'tests/master-browser.html','qa-master-browser.js':'tests/master-browser.js','qa-sites-beta-base.json':'tests/fixtures/sites-beta-a69dd2d-base.json','qa-sites-beta-loadout.json':'tests/fixtures/sites-beta-a69dd2d-loadout.json','qa-sites-beta-storage-browser.html':'tests/sites-beta-storage-browser.html','qa-sites-beta-storage-browser.js':'tests/sites-beta-storage-browser.js','qa-v040.json':'tests/fixtures/v0.4.0.json','qa-check.html':'tests/browser.html','qa-v010.json':'tests/fixtures/v0.1.0.json','qa-v020.json':'tests/fixtures/v0.2.0.json','qa-v030.json':'tests/fixtures/v0.3.0.json'};
 if(Object.hasOwn(fixtures,key)){
  try{const data=await fs.readFile(fixtures[key]);res.writeHead(200,{'Content-Type':mime[path.extname(key)],'Cache-Control':'no-store'});res.end(data)}catch{res.writeHead(404);res.end()}return;
 }
 const file=path.resolve('dist',key);
 if(!file.startsWith(path.resolve('dist')+'/')||key.startsWith('server/')||key.includes('..')){res.writeHead(404);res.end();return}
 try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data)}catch{res.writeHead(404);res.end()}
}).listen(port,host,()=>console.log('Listening on port '+port+' at '+host));
