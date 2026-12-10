// Synthetic QA only. Uses a fresh browser context and never reads a real save.
// Run: NODE_PATH=<runtime node_modules> node qa/master-browser.mjs
// Optional: --serve starts the repository's local synthetic-identity QA server.
// TTPT_QA_URL, TTPT_BROWSER_EXECUTABLE, TTPT_QA_ARTIFACTS may override defaults.
// --render-only performs Node render/HTTP checks, never browser/layout checks.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const serve=process.argv.includes('--serve');
const base=process.env.TTPT_QA_URL||(serve?'http://127.0.0.1:3110':'http://127.0.0.1:3000');
const renderOnly=process.argv.includes('--render-only');
const output=path.join(root,'docs/master-v32',renderOnly?'UI_RENDER_QA.json':'BROWSER_QA.json');
const artifacts=process.env.TTPT_QA_ARTIFACTS||path.resolve(root,'../browser-artifacts');
const results=[],errors=[],network=[];
const report={kind:renderOnly?'NODE_RENDER_AND_HTTP_CHECKS':'BROWSER_QA',base,startedAt:new Date().toISOString(),syntheticOnly:true,sourceDefinition:'Sorted dist relative paths and bytes, excluding server/, .openai/ and qa-* at every level; path + NUL + bytes + NUL.',checks:results,errors,network,limitations:[]};
async function files(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){if(entry.name==='server'||entry.name==='.openai'||entry.name.startsWith('qa-'))continue;const p=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await files(p));else if(entry.isFile())out.push(p);}return out.sort();}
async function sourceHash(){const all=await files(path.join(root,'dist')),h=createHash('sha256');for(const p of all){h.update(path.relative(root,p)+'\0');h.update(await readFile(p));h.update('\0');}return {sha256:h.digest('hex'),files:all.length};}
async function check(name,fn){try{const detail=await fn();results.push({name,status:'PASS',...(detail?{detail}:{})});return true;}catch(e){results.push({name,status:'FAIL',error:String(e.message||e)});return false;}}
const finish=async()=>{report.sourceEnd=await sourceHash();report.finishedAt=new Date().toISOString();if(report.sourceStart.sha256!==report.sourceEnd.sha256){report.status='STALE_SOURCE_RETRY_REQUIRED';report.limitations.push('Runtime changed while these checks were running. Repeat against the frozen candidate.');}else if(!report.status)report.status=results.some(x=>x.status==='FAIL')?'FAIL':renderOnly?'NODE_RENDER_PASS_NOT_BROWSER':'PASS';await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({file:output,status:report.status,passed:results.filter(x=>x.status==='PASS').length,failed:results.filter(x=>x.status==='FAIL').length,source:report.sourceEnd}));};
report.sourceStart=await sourceHash();
let server;
async function localServer(){
 const url=new URL(base);assert(['localhost','127.0.0.1'].includes(url.hostname),'--serve only accepts a local QA address.');
 server=spawn(process.execPath,['scripts/preview.mjs','--port',url.port||'80'],{cwd:root,stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Local QA server did not start within 10s.')),10000);server.once('error',e=>{clearTimeout(timer);reject(e)});server.once('exit',code=>{clearTimeout(timer);reject(Error('Local QA server exited: '+code))});server.stdout.on('data',chunk=>{if(chunk.toString().includes('Listening on')){clearTimeout(timer);resolve()}});server.stderr.on('data',chunk=>errors.push({kind:'local-server',message:chunk.toString()}));});
 report.localServer='Repository scripts/preview.mjs child process with synthetic identity';
}

async function nodeRenderChecks(){
 const {createCharacter}=await import('../dist/game/engine.js');
 const {navs,content,mobileNav}=await import('../dist/ui/views.js');
 const {bagDefaults}=await import('../dist/game/bag.js');
 const {newDaoScreen}=await import('../dist/ui/dao-actions.js');
 const {tradeScreen}=await import('../dist/ui/trade-views.js');
 const {COMP_TABS,companionsView}=await import('../dist/ui/companions-views.js');
 const {SYSTEM_TABS,systemsView}=await import('../dist/ui/systems-views.js');
 const {TABS,daoView}=await import('../dist/ui/dao-views.js');
 const {performCompanion}=await import('../dist/game/companions.js');
 const {performSystem}=await import('../dist/game/systems.js');
 const {migratedLevel}=await import('../dist/game/realm-level.js');
 const {reconcileStory}=await import('../dist/game/master/story.js');
 const {CULTIVATION_PILLS}=await import('../dist/game/master/pills.js');
 const unsafeName='QA <script>1</script>';
 const now=1760000000000,c=createCharacter({name:unsafeName,avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'browser-qa'},now);
 c.stage=40;c.realmLevel=migratedLevel(40);c.stones='1000000';Object.assign(c.inventory,{mat01:1000,mat20:100,beastCore:100,essence:100,soulCrystal:10});
 performCompanion(c,'petUnlock','bt_01',now);performCompanion(c,'puppetUnlock','pp_01',now);performCompanion(c,'formUnlock','f_batQuai',now);performCompanion(c,'artForge','na_coKinh',now);performSystem(c,'spiritUnlock','thanhLong',now);
 c.companions.puppets.pp_01.energy=200;c.companions.puppets.pp_01.durability=700;c.systems.spirit.soul=25;
 for(const pill of CULTIVATION_PILLS.filter(p=>p.realm===10)){c.inventory[pill.id]=6;c.trades.qualities[pill.id]={0:1,1:1,2:1,3:1,4:1,5:1};}
 reconcileStory(c,now);
 const ctx={...bagDefaults,dao:newDaoScreen(),trade:tradeScreen(),selected:new Set(),enemy:null,filter:'all',sysTab:'tower',compTab:'pets',forgeTab:'enhance',forgeGear:'',codexTab:'codex',codexCat:'enemies',codexQuery:'',equipGroup:'all',speed:1,paused:false,light:false,motion:true,offline:'Synthetic QA',install:null,sessionLogs:[]};
 const rendered=[];
 for(const route of Object.keys(navs))await check('Node render route '+route,()=>{const html=content(route,c,ctx);assert(html.length>20);assert(!/\b(?:undefined|NaN)\b/.test(html));assert(!html.includes(unsafeName));rendered.push({route,html});return {characters:html.length};});
 for(const [id] of COMP_TABS)await check('Node render companions '+id,()=>{const html=companionsView(c,{...ctx,compTab:id});assert(html.includes('compTab:'+id));assert(!/\b(?:undefined|NaN)\b/.test(html));if(id==='puppets'){assert(html.includes('puppetRecharge:pp_01'));assert(html.includes('puppetRepair:pp_01'));}rendered.push({route:'companions/'+id,html});});
 for(const [id] of SYSTEM_TABS)await check('Node render systems '+id,()=>{const html=systemsView(c,{...ctx,sysTab:id});assert(html.includes('sysTab:'+id));assert(!/\b(?:undefined|NaN)\b/.test(html));rendered.push({route:'systems/'+id,html});});
 for(const id of Object.keys(TABS))await check('Node render dao '+id,()=>{const html=daoView(c,{...ctx,dao:{...ctx.dao,tab:id}});assert(!/\b(?:undefined|NaN)\b/.test(html));rendered.push({route:'dao/'+id,html});});
 await check('Five mobile navigation controls',()=>{const nav=mobileNav('cultivate');assert.equal((nav.match(/<button/g)||[]).length,5);for(const name of ['cultivate','combat','world','professions'])assert(nav.includes('data-nav="'+name+'"'));assert(nav.includes('data-act="more"'));});
 await check('Read-only rendering preserves every save field',()=>{const before=JSON.stringify(c);for(const route of Object.keys(navs))content(route,c,ctx);assert.equal(JSON.stringify(c),before);});
 const runtimeFiles=(await files(path.join(root,'dist'))).filter(p=>!p.includes('/server/'));
 await check('Every game and UI module imports in Node',async()=>{const modules=runtimeFiles.filter(p=>p.endsWith('.js')&&/\/(?:game|ui)\//.test(p));for(const p of modules)await import(pathToFileURL(p));return {modules:modules.length};});
 await check('HTTP runtime files resolve without 404',async()=>{const failed=[];for(let i=0;i<runtimeFiles.length;i+=8)await Promise.all(runtimeFiles.slice(i,i+8).map(async p=>{const url=base+'/'+path.relative(path.join(root,'dist'),p).split(path.sep).join('/');const r=await fetch(url);if(!r.ok)failed.push({url,status:r.status});else await r.arrayBuffer();}));assert.deepEqual(failed,[]);return {checked:runtimeFiles.length};});
 await check('Rendered local image sources resolve',async()=>{const sources=[...new Set(rendered.flatMap(({html})=>[...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m=>m[1])))].filter(s=>!s.startsWith('data:'));const missing=[];for(const src of sources){const url=new URL(src,base+'/').href,r=await fetch(url);if(!r.ok)missing.push({url,status:r.status});}assert.deepEqual(missing,[]);return {imageSources:sources.length};});
 await mkdir(artifacts,{recursive:true});await writeFile(path.join(artifacts,'rendered-routes.json'),JSON.stringify(rendered));
 report.limitations.push('HTML strings rendered in Node only: no DOM layout, CSS viewport, browser console, interaction, accessibility tree, IndexedDB, or PWA claim.','Synthetic provisioned character validates UI states; this is not natural economy progression.');
}

async function browserChecks(){
 let browser;
 try{const {chromium}=require('playwright');browser=await chromium.launch({headless:true,...(process.env.TTPT_BROWSER_EXECUTABLE?{executablePath:process.env.TTPT_BROWSER_EXECUTABLE}:{}),args:['--no-sandbox']});}
 catch(e){report.status='BLOCKED_BROWSER_RUNTIME';report.blocker=String(e.message||e).split('\n').slice(0,3).join('\n');report.environmentEvidence='docs/master-v32/BROWSER_ENVIRONMENT.json';report.limitations.push('Playwright package is installed; no usable Chromium binary. Browser, viewport, UI interactions and PWA were not executed.');return;}
 report.browser=await browser.version();
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage();
 page.setDefaultTimeout(7000);
 page.on('pageerror',e=>errors.push({kind:'pageerror',message:e.message}));page.on('console',m=>{if(m.type()==='error')errors.push({kind:'console',message:m.text()});});page.on('response',r=>{if(r.status()>=400)network.push({status:r.status(),url:r.url()});});
 try{
  const boot=await check('Boot and create a synthetic character through the UI',async()=>{await page.goto(base,{waitUntil:'networkidle'});await page.locator('#main').waitFor();await page.locator('[data-act="create"]').first().click();await page.locator('#createform [name="name"]').fill('QA Vạn Tượng');await page.locator('#createform button[type="submit"]').click();await page.locator('#createform [name="seed"]').fill('qa-master-browser');await page.locator('#createform button[type="submit"]').click();await page.waitForFunction(()=>!document.querySelector('#modal').open&&document.querySelector('#app')?.textContent.includes('QA Vạn Tượng'));return {title:await page.title()};});
  if(!boot)return;
  await check('Five mobile navigation tabs operate',async()=>{assert.equal(await page.locator('.mobile-nav button').count(),5);for(const route of ['cultivate','combat','world','professions']){await page.locator('.mobile-nav [data-nav="'+route+'"]').click();await page.waitForFunction(r=>location.hash==='#'+r,route);assert(await page.locator('#main h1').innerText());}await page.locator('.mobile-nav [data-act="more"]').click();await page.locator('#modal[open]').waitFor();await page.locator('#modal [data-act="close"]').click();});
  await check('Initial story quest is reachable and pays exactly once',async()=>{await page.evaluate(()=>location.hash='world');const claim=page.locator('[data-act="masterStory:v31.quest.00.01"]');await claim.waitFor();assert(await claim.isEnabled());const before=await page.evaluate(async()=>{const s=await import('/game/storage.js');return (await s.rawSlot(s.pref('active'))).current.stones;});await claim.click();await page.waitForTimeout(400);const state=await page.evaluate(async()=>{const s=await import('/game/storage.js');return (await s.rawSlot(s.pref('active'))).current;});assert(state.missions.story.claimed['v31.quest.00.01']);assert.equal(BigInt(state.stones),BigInt(before)+10n);assert.equal(await claim.count(),0);});
  await check('Budget dialog, quick upgrade, and settings controls operate',async()=>{await page.locator('[data-act="masterConfig"]').first().click();await page.locator('#masterConfigForm [name="maxSpend"]').fill('20');await page.locator('#masterConfigForm [name="stoneReserve"]').fill('5');await page.locator('#masterConfigForm [name="itemReserve"]').fill('1');await page.locator('#masterConfigForm [name="maxSteps"]').fill('3');await page.locator('#masterConfigForm button[type="submit"]').click();await page.waitForFunction(()=>!document.querySelector('#modal').open);await page.locator('[data-act^="masterQuick:"]').first().click();await page.waitForTimeout(400);await page.evaluate(()=>location.hash='settings');await page.locator('[aria-label="Giảm chuyển động"]').check();await page.locator('[data-act="save"]').click();});
  await check('Reload preserves the synthetic slot and chapter claim',async()=>{await page.reload({waitUntil:'networkidle'});await page.locator('#main').waitFor();await page.waitForTimeout(500);const state=await page.evaluate(async()=>{const s=await import('/game/storage.js');return (await s.rawSlot(s.pref('active'))).current;});assert.equal(state.name,'QA Vạn Tượng');assert(state.missions.story.claimed['v31.quest.00.01']);});
  await check('Create a separate provisioned QA slot with pills and companions',async()=>{await page.evaluate(async()=>{const e=await import('/game/engine.js'),s=await import('/game/storage.js'),m=await import('/game/realm-level.js'),co=await import('/game/companions.js'),sy=await import('/game/systems.js'),pi=await import('/game/master/pills.js'),st=await import('/game/master/story.js');await s.releaseWriter(s.pref('active'));const t=Date.now(),c=e.createCharacter({name:'QA Catalog',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'qa-catalog'},t);c.stage=9;c.realmLevel=m.migratedLevel(9);c.stones='10000';Object.assign(c.inventory,{mat01:100,mat20:10,soulCrystal:5});co.performCompanion(c,'petUnlock','bt_01',t);co.performCompanion(c,'puppetUnlock','pp_01',t);c.companions.puppets.pp_01.energy=100;c.companions.puppets.pp_01.durability=700;sy.performSystem(c,'spiritUnlock','thanhLong',t);c.systems.spirit.soul=20;for(const p of pi.CULTIVATION_PILLS.filter(p=>p.realm===3)){c.inventory[p.id]=6;c.trades.qualities[p.id]={0:1,1:1,2:1,3:1,4:1,5:1};}st.reconcileStory(c,t);await s.addSlot(c);s.setPref('active',c.id);});await page.reload({waitUntil:'networkidle'});await page.waitForTimeout(500);});
  await check('Pill use and AUTO controls operate on the synthetic slot',async()=>{await page.evaluate(()=>location.hash='cultivate');await page.locator('#masterPillAuto').waitFor();const dose=page.locator('button[data-act^="masterPill:"]:enabled').first();await dose.click();await page.waitForTimeout(300);await page.locator('#masterPillAuto [name="reserve"]').fill('1');await page.locator('#masterPillAuto button[type="submit"]').click();await page.waitForTimeout(300);});
  await check('Puppet recharge and repair controls operate',async()=>{await page.evaluate(()=>location.hash='companions');await page.locator('[data-act="compTab:puppets"]').click();await page.locator('[data-act="comp:puppetRecharge:pp_01"]').click();await page.waitForTimeout(300);await page.locator('[data-act="comp:puppetRepair:pp_01"]').click();await page.waitForTimeout(300);const state=await page.evaluate(async()=>{const s=await import('/game/storage.js');return (await s.rawSlot(s.pref('active'))).current;});assert.equal(state.companions.puppets.pp_01.durability,1000);assert(state.companions.puppets.pp_01.energy>=300);});
  for(const width of [360,390,768,1366])for(const route of ['overview','cultivate','combat','world','professions','companions','systems','settings'])await check('Viewport '+width+'px / '+route,async()=>{await page.setViewportSize({width,height:900});await page.evaluate(r=>location.hash=r,route);await page.waitForTimeout(80);const box=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));assert(box.document<=box.viewport+1&&box.body<=box.viewport+1,JSON.stringify(box));return box;});
  await check('No page errors, console errors or HTTP failures',()=>{assert.deepEqual(errors,[]);assert.deepEqual(network,[]);});
  await mkdir(artifacts,{recursive:true});await page.setViewportSize({width:390,height:844});await page.evaluate(()=>location.hash='world');await page.screenshot({path:path.join(artifacts,'master-mobile-world.png'),fullPage:true});report.screenshot=path.join(artifacts,'master-mobile-world.png');
 }finally{await context.close();await browser.close();}
 report.limitations.push('Chromium synthetic context only; no real Android/iOS/Safari/Firefox device claim.','Service workers blocked for deterministic UI triage: cold-start offline and PWA upgrade are NOT_TESTED.','Dedicated storage concurrency tests are recorded separately; this script only tests UI reload.');
}

try{if(serve)await localServer();if(renderOnly)await nodeRenderChecks();else await browserChecks();}
catch(e){report.status='FAIL';errors.push({kind:'runner',message:String(e.message||e)});}
finally{if(server&&!server.killed)server.kill('SIGTERM');}
await finish();
if(report.status==='FAIL')process.exitCode=1;else if(report.status==='BLOCKED_BROWSER_RUNTIME'||report.status==='STALE_SOURCE_RETRY_REQUIRED')process.exitCode=2;
