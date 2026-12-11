// Isolated browser check; never uses a player save or a signed-in browser.
// Run: node tests/site-npc-portrait-browser.mjs /absolute/report.json
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const root=fileURLToPath(new URL('../',import.meta.url));
const chromium=process.env.TTPT_CHROMIUM_PATH||'/usr/bin/chromium';
const reportPath=process.argv[2];
const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./master-assets.css"></head><body><div id="fixture"></div><pre id="result">PENDING</pre><script type="module">
import {createCharacter} from './game/engine.js';
import {ensureCampaign} from './game/site-master/campaign.js';
import {NPCS} from './game/site-master/campaign-catalog.js';
import {campaignPanel} from './ui/campaign-views.js';
import {masterArtThumb,reconcileMasterArt} from './ui/master-art.js';
const checks=[],id='master.npc.altar.witness',result=document.querySelector('#result');
function check(name,condition,detail){checks.push({name,pass:!!condition,...(detail?{detail}:{})});if(!condition)throw Error(name);}
try{
 const c=createCharacter({name:'Isolated portrait QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'portrait-browser'},1796876400233);
 ensureCampaign(c);c.stage=37;c.journey.area='altar';
 const before=JSON.stringify(c),legacyId=NPCS.find(n=>n.role==='keeper'&&n.id!==id).id;
 const markup=campaignPanel(c)+'<div id="legacy">'+masterArtThumb('npc',legacyId,80)+'</div>';
 const fixture=document.querySelector('#fixture');fixture.innerHTML=markup;
 let frame=fixture.querySelector('[data-npc-art="'+id+'"]'),img=frame?.querySelector('img');
 check('actual NPC card and talk action',!!img&&!!fixture.querySelector('[data-act="campaignTalk:'+id+'"]'));
 check('NPC marker is separate from item markers',!frame.hasAttribute('data-item-art'));
 await img.decode();reconcileMasterArt(fixture);
 check('WebP naturally decodes to 256 by 256',img.naturalWidth===256&&img.naturalHeight===256,{width:img.naturalWidth,height:img.naturalHeight});
 check('loaded portrait is visible',frame.dataset.imageReady==='true'&&getComputedStyle(img).visibility==='visible');
 check('loaded portrait hides its fallback glyph',getComputedStyle(frame.querySelector('.icon')).visibility==='hidden');
 const legacy=fixture.querySelector('#legacy img');await legacy.decode();reconcileMasterArt(fixture);
 check('unchanged role portrait still loads',legacy.src.endsWith('/assets/master/npc-keeper-r2.webp')&&legacy.naturalWidth===256&&getComputedStyle(legacy).visibility==='visible');
 const failed=new Promise(resolve=>img.addEventListener('error',resolve,{once:true}));img.src='./assets/npc/intentionally-missing-qa.webp';await failed;
 check('failed image clears ready state and is hidden',frame.dataset.imageReady===undefined&&getComputedStyle(img).visibility==='hidden');
 check('failed image restores visible glyph',getComputedStyle(frame.querySelector('.icon')).visibility==='visible');
 check('failure does not silently switch to another portrait',img.src.endsWith('/assets/npc/intentionally-missing-qa.webp'));
 fixture.innerHTML=markup;frame=fixture.querySelector('[data-npc-art="'+id+'"]');img=frame.querySelector('img');await img.decode();reconcileMasterArt(fixture);
 check('cached redraw reconciles image visibility',img.complete&&frame.dataset.imageReady==='true'&&getComputedStyle(img).visibility==='visible');
 check('render and image lifecycle leave character state unchanged',JSON.stringify(c)===before);
 result.dataset.status='PASS';result.textContent=JSON.stringify({status:'PASS',checks,userAgent:navigator.userAgent});
}catch(error){result.dataset.status='FAIL';result.textContent=JSON.stringify({status:'FAIL',checks,error:String(error),stack:error.stack});}
</script></body></html>`;

const mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const requests=[];
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  requests.push(pathname);
  if(pathname==='/dist/__npc-portrait-qa.html'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  const file=path.resolve(root,'.'+decodeURIComponent(pathname));
  if(!file.startsWith(root)||!pathname.startsWith('/dist/')){res.writeHead(403).end();return;}
  const bytes=await fs.readFile(file);res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(bytes);
 }catch{res.writeHead(404).end('Missing test asset');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-npc-browser-'));
try{
 const port=server.address().port,args=['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--user-data-dir='+profile,'--window-size=375,812','--virtual-time-budget=10000','--dump-dom','http://127.0.0.1:'+port+'/dist/__npc-portrait-qa.html'];
 const run=await new Promise((resolve,reject)=>{
  const child=spawn(chromium,args,{stdio:['ignore','pipe','pipe']});let out='',err='';
  child.stdout.on('data',b=>out+=b);child.stderr.on('data',b=>err+=b);child.on('error',reject);child.on('close',code=>resolve({code,out,err}));
  const timer=setTimeout(()=>{child.kill();reject(Error('Portrait browser check timed out after 45 seconds'));},45000);child.on('close',()=>clearTimeout(timer));
 });
 const match=run.out.match(/<pre id="result" data-status="(?:PASS|FAIL)">([\s\S]*?)<\/pre>/);
 if(!match)throw Error('Browser did not produce a completed result: '+run.err.slice(-1800));
 const decoded=match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const result=JSON.parse(decoded);
 result.scope='Isolated local Chromium rendering and natural WebP decode; not a live Site release test.';
 result.browser=spawnSync(chromium,['--version'],{encoding:'utf8'}).stdout.trim();
 result.observed_at_utc=new Date().toISOString();result.requests=requests;
 result.source_files=[];
 for(const file of ['dist/ui/master-art.js','dist/ui/npc-portrait-map.js','dist/assets/npc/te-chung-dao-v1.webp','dist/ui/campaign-views.js','dist/game/site-master/campaign-catalog.js']){
  const bytes=await fs.readFile(path.join(root,file));result.source_files.push({path:file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 if(reportPath)await fs.writeFile(reportPath,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({status:result.status,checks:result.checks.length,passed:result.checks.filter(x=>x.pass).length,report:reportPath||null,browser:result.browser}));
 if(result.status!=='PASS'||run.code!==0)process.exitCode=1;
}finally{server.close();await fs.rm(profile,{recursive:true,force:true});}
