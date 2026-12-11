import {masterSkillControls} from './ui/master-skill-views.js';
import {createCharacter,advance} from './game/engine.js';
import {stats} from './game/stats.js';
import {startBattle,battleSlice} from './game/combat.js';
import {content,sidebar,topbar,mobileNav} from './ui/views.js';
import {bagDefaults} from './game/bag.js';
import {tradeScreen} from './ui/trade-views.js';
import {newDaoScreen} from './ui/dao-actions.js';
import {ensureCampaign} from './game/site-master/campaign.js';
import {reconcileStory,claimStoryQuest} from './game/site-master/story.js';
import {readSave} from './game/storage.js';
const T=1796876400233,results=document.querySelector('#results'),summary=document.querySelector('#summary'),button=document.querySelector('#run'),evidence=document.querySelector('#evidence');
const context=()=>({dao:newDaoScreen(),trade:tradeScreen(),...bagDefaults,selected:new Set(),speed:1,paused:false,storeCat:'pill',enemy:null,light:false,motion:false,filter:'all',sysTab:'tower',compTab:'pets',forgeTab:'enhance',forgeGear:'',codexTab:'codex',codexCat:'enemies',codexQuery:'',sessionLogs:[],offline:'QA',install:null,performance:'balanced',journalPeriod:'daily',journalPage:1,logPage:1,readonly:false,writerStatus:null,slotInspection:null});
const fixture=()=>{const c=createCharacter({name:'QA Master trình duyệt',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-browser'},T);c.stage=37;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.stones='100000';reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);ensureCampaign(c);c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};return c;};
const mode=new URL(location.href).searchParams.get('mode')||'full',onlyPerf=['performance','interaction'].includes(mode),onlyInteraction=mode==='interaction';
const styles=['style.css','adventure.css','dao.css','trades.css','pham-gioi.css','pham-gioi-package-e.css','asset-studio.css','expansion.css','optimization.css','master-assets.css'];
const frame= document.createElement('iframe');frame.title='Khung kiểm chứng game';document.querySelector('#viewport').append(frame);
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const report={schema:1,kind:'real-browser-synthetic',referenceDevice:'Cloud Chromium desktop, iframe CSS viewports; not a physical mobile benchmark',mode,viewports:[],checks:[],performance:null,errors:[]};
function record(name,pass,detail={}){report.checks.push({name,pass,...detail});const li=document.createElement('li');li.className=pass?'pass':'fail';li.textContent=(pass?'PASS: ':'FAIL: ')+name+(Object.keys(detail).length?' · '+JSON.stringify(detail):'');results.append(li);summary.textContent=report.checks.filter(x=>x.pass).length+' đạt / '+report.checks.filter(x=>!x.pass).length+' lỗi';evidence.textContent=JSON.stringify(report,null,2);}
async function render(c,page,width,height){
 frame.style.width=width+'px';frame.style.height=height+'px';
 const doc='<!doctype html><html lang="vi" data-gate="open"><head><base href="'+location.origin+'/"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles.map(h=>'<link rel="stylesheet" href="'+h+'">').join('')+'</head><body><div id="app">'+sidebar(page,c)+'<div class="frame">'+topbar(page,c,false)+'<main id="main" tabindex="-1">'+content(page,c,context())+'</main></div>'+mobileNav(page)+'</div></body></html>';
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=doc;});await frame.contentDocument.fonts.ready;await waitFrame();await waitFrame();return frame.contentDocument;
}
button.onclick=async()=>{
 button.disabled=true;results.textContent='';report.checks=[];
 try{
  const c=fixture(),before=JSON.stringify(c);
  for(const [width,height] of (onlyPerf?[]:[[360,800],[390,844],[768,1024],[1366,768],[800,390]]))for(const page of ['cultivate','world','equipment','dao','professions','combat']){
   const doc=await render(c,page,width,height),actual=doc.documentElement.scrollWidth,visible=doc.querySelector('#app').getBoundingClientRect().height>0;
   report.viewports.push({width,height,page,scrollWidth:actual});record('Không tràn ngang '+page+' '+width+'×'+height,visible&&actual<=width+1,{actual,visible});
   if(width===360){const nav=[...doc.querySelectorAll('.mobile-nav button')];record('Năm tab chạm '+page,nav.length===5&&nav.every(n=>n.getBoundingClientRect().height>=44&&n.getBoundingClientRect().width>=44),{count:nav.length,heights:nav.map(n=>n.getBoundingClientRect().height)});}
  }
  record('Các màn hình chỉ đọc không thay đổi nhân vật',JSON.stringify(c)===before);
  const battle=fixture();battle.master={version:2,modifiers:[{origin:'master',sourceId:'qa:survival',targetId:'character',statId:'hp',operation:'add',value:1000000,scope:'permanent'}]};battle.hp=stats(battle).hp;battle.journey.area='altar';battle.journey.visits.altar=3;startBattle(battle,'cloudwarden',T,false,20);for(const u of battle.battle.squad){u.actor.s.hp*=50;u.actor.hp=u.actor.s.hp;}record('Trận thật có 20 ID đơn vị riêng',battle.battle.squad.length===20&&new Set(battle.battle.squad.map(u=>u.instanceId)).size===20);
  const doc=await render(battle,'combat',360,800);const grid=doc.querySelector('.master-enemy-grid')||doc.querySelector('.squad-list');
  const columns=grid?frame.contentWindow.getComputedStyle(grid).gridTemplateColumns.split(' ').length:0;record('Lưới 20 đối thủ có 5 cột ở 360px',columns===5,{columns});
  if(!onlyInteraction){
  const samples=[],idleSamples=[],stepSamples=[],renderSamples=[];let previous=0;
  for(let i=0;i<120;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  for(let i=0;i<60;i++){await new Promise(resolve=>requestAnimationFrame(t=>{if(previous&&i>10)idleSamples.push(t-previous);previous=t;resolve();}));}
  previous=0;const start=performance.now();
  for(let i=0;i<180;i++){
   await new Promise(resolve=>requestAnimationFrame(t=>{if(previous&&i>20)samples.push(t-previous);previous=t;resolve();}));
   if(i%6===0&&battle.battle){const t=performance.now();battleSlice(battle,100,T+i*100);stepSamples.push(performance.now()-t);}
   if(i%60===0){const t=performance.now(),main=doc.querySelector('#main');main.innerHTML=content('combat',battle,context());renderSamples.push(performance.now()-t);}
  }
  samples.sort((a,b)=>a-b);idleSamples.sort((a,b)=>a-b);stepSamples.sort((a,b)=>a-b);renderSamples.sort((a,b)=>a-b);const p95=samples[Math.ceil(samples.length*.95)-1];
  report.performance={samples:samples.length,idleP95Ms:idleSamples[Math.ceil(idleSamples.length*.95)-1],idleMaxMs:idleSamples.at(-1),battleStepP95Ms:stepSamples[Math.ceil(stepSamples.length*.95)-1],battleStepMaxMs:stepSamples.at(-1),fullRenderMaxMs:renderSamples.at(-1),visibility:document.visibilityState,p95FrameMs:p95,maxFrameMs:samples.at(-1),elapsedMs:performance.now()-start,viewport:'360x800',startEnemies:20,aliveAtEnd:battle.battle?.squad.filter(u=>u.actor.hp>0).length||0,fixture:'Synthetic survival HP +1000000 and enemy HP ×50 keeps 20 active units for a stable performance sample; not an economy or difficulty result',measurement:'requestAnimationFrame intervals, real battleSlice 100ms / 6 frames, full view once / 60 frames'};
  record('Nhịp khung hình tham chiếu p95 ≤33ms',p95<=33,report.performance);
  }
  record('Bản lưu trận sau mô phỏng đọc lại được',!!readSave(battle));
  const cells=[...doc.querySelectorAll('.master-enemy-cell')];
  record('Đủ 20 nút đối thủ và hitbox tối thiểu 44px',cells.length===20&&cells.every(n=>{const r=n.getBoundingClientRect();return r.width>=44&&r.height>=44;}),{count:cells.length,minWidth:Math.min(...cells.map(n=>n.getBoundingClientRect().width)),minHeight:Math.min(...cells.map(n=>n.getBoundingClientRect().height))});
  report.interactions=[];const uiContext=context();
  const sync=()=>{evidence.textContent=JSON.stringify(report,null,2);};
  const close=()=>doc.querySelector('#qa-dialog')?.remove();
  const refresh=()=>{doc.querySelector('#main').innerHTML=content('combat',battle,uiContext);};
  const controller=masterSkillControls({ctx:uiContext,get:()=>battle,show:html=>{close();const d=doc.createElement('dialog');d.id='qa-dialog';d.innerHTML=html;d.style.cssText='color:#edf2ec;background:#112028;border:1px solid #577;border-radius:12px;max-width:calc(100% - 24px);padding:16px';doc.body.append(d);d.showModal();},mutate:async fn=>{const clone=structuredClone(battle);fn(clone,T+battle.battle.elapsed);Object.assign(battle,readSave(clone));},refresh,notify:()=>{}});
  doc.addEventListener('click',async event=>{const action=event.target.closest('[data-act]')?.dataset.act;if(!action)return;if(action==='close'){close();return;}if(!action.startsWith('masterEnemyDetail:')&&!action.startsWith('masterFocus:'))return;event.preventDefault();const before=JSON.stringify(battle);try{await controller.handle(action);report.interactions.push({action,changed:JSON.stringify(battle)!==before,focus:battle.battle.focus,validSave:!!readSave(battle)});}catch(error){report.interactions.push({action,error:String(error)});}sync();});
  doc.addEventListener('submit',async event=>{if(event.target.id!=='master-target')return;event.preventDefault();try{await controller.submit(event.target)();report.interactions.push({action:'master-target',priority:battle.journey.targetPriority,validSave:!!readSave(battle)});}catch(error){report.interactions.push({action:'master-target',error:String(error)});}sync();});
  sync();
 }catch(error){report.errors.push(error.stack||String(error));record('Hoàn tất kiểm tra',false,{error:String(error)});}finally{evidence.textContent=JSON.stringify(report,null,2);button.disabled=false;}
};
