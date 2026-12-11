import {content,sidebar,topbar,mobileNav} from '../../dist/ui/views.js';
import {reconcileMasterArt,installMasterArtFallback} from '../../dist/ui/master-art.js';
import {FIXTURE_VERSION,FIXTURE_TIME,FIXTURE_SEED,HOSTILE_COUNTS,DURATIONS_MS,TICK_MS,createCycleDriver,validateFixture,observeBattle,runSpawnAndAoeGuard,runRewardOnceGuard,invariant} from './fixtures.js';

const $=id=>document.getElementById(id),frame=$('combat'),start=$('start'),cancel=$('cancel');
let cancelled=false,running=false,lastReport=null;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const summary=values=>{
 if(!values.length)return {count:0,min:null,mean:null,p50:null,p95:null,p99:null,max:null,total:0};
 const v=[...values].sort((a,b)=>a-b),pick=p=>v[Math.max(0,Math.ceil(v.length*p)-1)],total=v.reduce((a,b)=>a+b,0);
 return {count:v.length,min:v[0],mean:total/v.length,p50:pick(.5),p95:pick(.95),p99:pick(.99),max:v.at(-1),total};
};
const context=()=>({speed:1,paused:false,sessionLogs:[],readonly:false});
const source=async()=>{const response=await fetch('/__combat_stress/source',{cache:'no-store'});invariant(response.ok,'Source binding unavailable');return response.json();};
function heap(w){
 const m=w.performance.memory;
 return m?{api:'performance.memory',usedJSHeapSize:m.usedJSHeapSize,totalJSHeapSize:m.totalJSHeapSize,jsHeapSizeLimit:m.jsHeapSizeLimit,scope:'Nonstandard browser-reported JS heap; may be shared or quantized, not retained heap or process RSS'}:{api:null,status:'NOT_AVAILABLE'};
}
function render(c,ctx){
 const w=frame.contentWindow,d=frame.contentDocument,root=d.querySelector('#app'),clock=()=>w.performance.now();
 const pureBefore=JSON.stringify(c),begin=clock();
 const html=sidebar('combat',c)+'<div class="frame">'+topbar('combat',c,false)+'<main id="main" tabindex="-1">'+content('combat',c,ctx)+'</main></div>'+mobileNav('combat');
 const generationMs=clock()-begin,domAt=clock();root.innerHTML=html;reconcileMasterArt(root);const domMs=clock()-domAt,layoutAt=clock();
 const rect=root.getBoundingClientRect(),docWidth=d.documentElement.scrollWidth,viewportWidth=w.innerWidth,layoutMs=clock()-layoutAt;
 invariant(JSON.stringify(c)===pureBefore,'Combat renderer mutated gameplay state');
 const cells=d.querySelectorAll('.master-enemy-cell').length,observation=observeBattle(c);
 invariant(cells===observation.groupLimit,'Rendered native card count differs from current group');
 return {generationMs,domMs,layoutMs,box:{width:rect.width,height:rect.height,documentWidth:docWidth,viewportWidth,overflow:docWidth>viewportWidth+1},cells};
}
async function warm(c,ctx){
 render(c,ctx);await frame.contentDocument.fonts.ready;
 const images=[...frame.contentDocument.images];let decodeTimer;
 try{await Promise.race([Promise.all(images.map(img=>img.decode().catch(()=>{}))),new Promise((_,reject)=>{decodeTimer=setTimeout(()=>reject(Error('QA image decode exceeded 10 seconds')),10000);})]);}finally{clearTimeout(decodeTimer);}
 // Modules execute in the dashboard document, but these images belong to the
 // iframe document. Reconcile both fresh loads and already-decoded cache hits.
 reconcileMasterArt(frame.contentDocument);
 const portraits=images.filter(img=>img.matches('img.master-art-image,img.master-region-image'));
 const decodedPortraits=portraits.filter(img=>img.complete&&img.naturalWidth>0);
 invariant(decodedPortraits.every(img=>img.parentElement.dataset.imageReady==='true'),'Decoded iframe portrait has not entered the existing ready state');
 await sleep(1000);
 return {warmupMs:1000,decodeTimeoutMs:10000,images:images.length,decodedPortraitsReady:decodedPortraits.length,brokenImages:images.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute('src'))};
}
function observer(w,type){
 const entries=[],supported=w.PerformanceObserver?.supportedEntryTypes?.includes(type)===true;
 if(!supported)return {supported:false,entries,stop(){}};
 const capture=list=>{for(const e of list)entries.push({startTime:e.startTime,duration:e.duration,name:e.name,entryType:e.entryType});};
 const o=new w.PerformanceObserver(list=>capture(list.getEntries()));o.observe({type,buffered:false});
 return {supported:true,entries,stop(){capture(o.takeRecords());o.disconnect();}};
}
async function measure(count,durationMs){
 const driver=createCycleDriver(count),ctx=context(),w=frame.contentWindow,clock=()=>w.performance.now(),warmup=await warm(driver.current,ctx);
 invariant(!warmup.brokenImages.length,'Synthetic combat surface has broken images');
 invariant(document.visibilityState==='visible'&&frame.contentDocument.visibilityState==='visible','Benchmark must run in the foreground');
 const longTasks=observer(w,'longtask'),longFrames=observer(w,'long-animation-frame'),intervals=[],steps=[],heapSamples=[];
 const startedAt=new Date().toISOString(),startHeap=heap(w);let hidden=false,wallStart=null,lastRaf=null,finishedWall=0,ticks=0;
 const onscreen=()=>{const r=frame.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
 invariant(onscreen(),'Combat iframe must be at least partly on screen');
 const visibility=()=>{if(document.hidden||frame.contentDocument.hidden)hidden=true;};document.addEventListener('visibilitychange',visibility);frame.contentDocument.addEventListener('visibilitychange',visibility);
 try{
  await new Promise((resolve,reject)=>{
   const loop=rafAt=>{
    try{
     if(cancelled||hidden||document.hidden||!onscreen())throw Error(cancelled?'CANCELLED_BY_OPERATOR':'INVALID_BACKGROUND_OR_OFFSCREEN_VISIBILITY');
     if(wallStart===null)wallStart=rafAt;
     if(lastRaf!==null)intervals.push(rafAt-lastRaf);lastRaf=rafAt;
     const elapsed=rafAt-wallStart;
     while((ticks+1)*TICK_MS<=Math.min(elapsed,durationMs)){
      const scheduledAt=(ticks+1)*TICK_MS,engineAt=clock(),result=driver.step(),engineMs=clock()-engineAt;
      const validationAt=clock();validateFixture(driver.current);const validationMs=clock()-validationAt;
      const resetAt=clock(),reset=driver.resetFinished(),resetMs=clock()-resetAt;
      const resetValidationAt=clock();if(reset)validateFixture(driver.current);const resetValidationMs=clock()-resetValidationAt;
      const view=render(driver.current,ctx);ticks++;
      steps.push({tick:ticks,scheduledAtMs:scheduledAt,deliveredAtWallMs:clock()-wallStart,rafLatenessMs:Math.max(0,elapsed-scheduledAt),engineMs,validationMs,reset,resetMs,resetValidationMs,...view,cycle:result.cycle,before:result.before,afterEngine:result.after,rendered:observeBattle(driver.current)});
      if(ticks%5===0)heapSamples.push({tick:ticks,...heap(w)});
      $('case-status').textContent=count+' đối thủ · '+durationMs/1000+' giây · tick '+ticks+' / '+durationMs/1000+' · chu kỳ '+driver.cycle;
     }
     if(elapsed>=durationMs&&ticks===durationMs/TICK_MS){finishedWall=clock()-wallStart;resolve();}else w.requestAnimationFrame(loop);
    }catch(error){reject(error);}
   };w.requestAnimationFrame(loop);
  });
 }finally{
  longTasks.stop();longFrames.stop();document.removeEventListener('visibilitychange',visibility);frame.contentDocument.removeEventListener('visibilitychange',visibility);
 }
 const span=intervals.reduce((a,b)=>a+b,0),workKeys=['engineMs','validationMs','resetMs','resetValidationMs','generationMs','domMs','layoutMs'];
 return {count,durationMs,status:'MEASURED',startedAt,endedAt:new Date().toISOString(),wallDurationMs:finishedWall,simulationDurationMs:driver.totalMs,seed:FIXTURE_SEED,foregroundThroughout:!hidden,viewport:{cssWidth:w.innerWidth,cssHeight:w.innerHeight,devicePixelRatio:w.devicePixelRatio,classification:'CSS viewport in iframe, not a physical-device claim'},warmup,
  frameIntervalsMs:{...summary(intervals),raw:intervals},rafCallbackRateHz:span?intervals.length*1000/span:null,frameMetricScope:'Visible requestAnimationFrame callback intervals, not GPU-presented FPS',
  synchronousWorkMs:Object.fromEntries(workKeys.map(k=>[k,summary(steps.map(s=>s[k]))])),synchronousWorkScope:'Main-thread elapsed wall time for labeled synchronous calls; not process CPU utilization',processCPU:{status:'NOT_AVAILABLE',reason:'No browser process CPU counter is exposed to this QA page'},
  heap:{start:startHeap,end:heap(w),samples:heapSamples,retainedHeapComparison:'NOT_VERIFIED; no GC control or matched V050 baseline'},
  longTasks:{supported:longTasks.supported,entries:longTasks.entries,scope:'Observed iframe main-thread entries; includes QA instrumentation'},longAnimationFrames:{supported:longFrames.supported,entries:longFrames.entries},
  cyclesStarted:driver.cycle,naturalBattleEndings:driver.endings,resetCount:steps.filter(s=>s.reset).length,singleBattleScope:'Native runtime ends at 300 actions or other canonical termination. New seeded copies are separate synthetic trials, never a resumed player save.',
  maxLivingHostiles:Math.max(...steps.flatMap(s=>[s.before.livingHostiles,s.afterEngine.livingHostiles,s.rendered.livingHostiles])),renderedActiveNativeRange:[Math.min(...steps.map(s=>s.rendered.activeNative)),Math.max(...steps.map(s=>s.rendered.activeNative))],capBreaches:steps.filter(s=>[s.before,s.afterEngine,s.rendered].some(x=>x.active&&x.livingHostiles>x.cap)).length,
  maximumDocumentOverflowPx:Math.max(...steps.map(s=>s.box.documentWidth-s.box.viewportWidth)),steps};
}
function compact(report){return {taskId:report.taskId,status:report.status,sourceSHA:report.sourceStart?.gitSHA,sourceUnchanged:report.sourceUnchanged,guards:report.guards&&{spawnAndAoe:report.guards.spawnAndAoe.status,rewardOnce:report.guards.rewardOnce.status},cases:report.cases.map(c=>({count:c.count,durationMs:c.durationMs,wallDurationMs:c.wallDurationMs,frameP50Ms:c.frameIntervalsMs.p50,frameP95Ms:c.frameIntervalsMs.p95,rafCallbackRateHz:c.rafCallbackRateHz,cycles:c.cyclesStarted,resets:c.resetCount,capBreaches:c.capBreaches,renderedActiveNativeRange:c.renderedActiveNativeRange,processCPU:c.processCPU.status})),limitations:report.limitations,error:report.error,reportPath:report.savedReport?.path};}
async function run(){
 if(running)return;running=true;cancelled=false;start.disabled=true;cancel.disabled=false;$('width').disabled=true;$('download').disabled=true;
 const report={taskId:'R4-05-20',artifactVersion:1,fixtureVersion:FIXTURE_VERSION,status:'RUNNING',startedAt:new Date().toISOString(),syntheticTime:FIXTURE_TIME,seed:FIXTURE_SEED,sourceStart:await source(),cases:[],device:{userAgent:navigator.userAgent,platform:navigator.userAgentData?.platform||navigator.platform,hardwareConcurrency:navigator.hardwareConcurrency??null,deviceMemoryGiB:navigator.deviceMemory??null,screen:{width:screen.width,height:screen.height},devicePixelRatio,physicalMobile:'NOT_VERIFIED'},
  cadence:{engineMs:TICK_MS,renderMs:TICK_MS,style:'Actual combat content/sidebar/topbar/mobileNav generators and master-art lifecycle, full QA innerHTML replacement; production incremental app patch/leases/DB are not running'},
  limitations:['Synthetic provisioned characters only; no natural-progression claim','No IndexedDB, Service Worker, application boot/session, or player save used','10/20-hostile natural battles may end before 30/60 seconds; repeated fresh-fixture cycles are reported separately','rAF callback distribution is not GPU FPS; synchronous wall work is not process CPU','performance.memory may be shared/quantized; no retained-heap or process-memory claim','R4-20-19 boot >=30% / retained heap >=20% comparison NOT_VERIFIED without exact V050 baseline','Rendering/readSave checks and fixture resets add measured QA overhead; not a full-application production benchmark']};
 try{
  $('status').textContent='Đang kiểm tra cap, AoE và thưởng lặp trên fixture tổng hợp…';
  report.guards={spawnAndAoe:runSpawnAndAoeGuard(),rewardOnce:await runRewardOnceGuard()};frame.scrollIntoView({block:'start'});
  for(const count of HOSTILE_COUNTS)for(const ms of DURATIONS_MS){$('status').textContent='Đang đo '+count+' đối thủ / '+ms/1000+' giây. Giữ trang ở tiền cảnh.';report.cases.push(await measure(count,ms));$('summary').textContent=JSON.stringify(compact(report),null,2);}
  report.sourceEnd=await source();report.sourceUnchanged=report.sourceStart.runtimeDigest===report.sourceEnd.runtimeDigest&&report.sourceStart.helperDigest===report.sourceEnd.helperDigest&&report.sourceStart.gitSHA===report.sourceEnd.gitSHA;
  invariant(report.sourceUnchanged,'Source bytes or Git revision changed during the benchmark');
  report.status='BROWSER_MEASUREMENT_COMPLETE';
 }catch(error){report.status=cancelled?'CANCELLED':'FAILED_OR_INVALID';report.error={name:error.name,message:error.message};report.sourceEnd=await source().catch(()=>null);report.sourceUnchanged=!!report.sourceEnd&&report.sourceStart.runtimeDigest===report.sourceEnd.runtimeDigest&&report.sourceStart.helperDigest===report.sourceEnd.helperDigest&&report.sourceStart.gitSHA===report.sourceEnd.gitSHA;
 }finally{
  report.endedAt=new Date().toISOString();
  try{const response=await fetch('/__combat_stress/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)});invariant(response.ok,'Local QA report write failed');report.savedReport=await response.json();}catch(error){report.reportWriteError=error.message;}
  lastReport=report;document.documentElement.dataset.stressStatus=report.status;$('report').textContent=JSON.stringify(report,null,2);$('summary').textContent=JSON.stringify(compact(report),null,2);$('status').textContent=report.status;start.disabled=false;cancel.disabled=true;$('width').disabled=false;$('download').disabled=false;running=false;
 }
}
start.addEventListener('click',()=>run().catch(error=>{$('status').textContent=error.message;running=false;start.disabled=false;cancel.disabled=true;}));
cancel.addEventListener('click',()=>{cancelled=true;});
$('width').addEventListener('change',()=>{frame.width=$('width').value;frame.height=Number(frame.width)===375?812:900;});
$('download').addEventListener('click',()=>{if(!lastReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(lastReport,null,2)+'\n'],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='R4-05-20-combat-stress-'+lastReport.startedAt.replace(/[:.]/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
await new Promise(resolve=>{if(frame.contentDocument?.readyState==='complete'&&frame.contentDocument.querySelector('#app'))resolve();else frame.addEventListener('load',resolve,{once:true});});
installMasterArtFallback(frame.contentDocument);
try{const binding=await source();render(createCycleDriver(20).current,context());$('status').textContent='Sẵn sàng · source '+binding.gitSHA.slice(0,12)+' · không dùng bản lưu người chơi';start.disabled=false;document.documentElement.dataset.stressReady='true';}catch(error){$('status').textContent=error.message;}
