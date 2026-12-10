import {withStatsSnapshot} from './game/stats.js';
import {decorateItems} from './ui/item-label.js';
import {perform} from './game/dao-play.js';
import {advanceInfo} from './game/engine.js';
import {startAscent,ascentChoice} from './game/ascension-trials.js';
import {settleSlot} from './game/settle.js';
import {playbackRate} from './game/turns.js';
import {bagDefaults} from './game/bag.js';
import {sessionOpen,showGate} from './session.js';
import {retreat,skipBattle} from './game/combat.js';
import {guideHtml,GUIDE} from './ui/core.js';
import {VERSION, STAGES, AVATARS, ORIGINS, DIFFICULTIES, CUSTOM, MONSTERS, qiN, formatN} from './game/data.js';
import {createCharacter, advance, breakthrough, startBattle, setTraining, useItem, log} from './game/engine.js';
import {readSave, selectCopy, listSlots, addSlot, editSlot, rawSlot, pref, setPref, acquireWriter,renewWriter,releaseWriter,prepareWriterHandoff,writerStatus,onStorageEvent,inspectSlot,previewImport,importSlot,exportSlot,recoverSlot,WriterConflict} from './game/storage.js';
import {ico} from './ui/core.js';
import {navs,sidebar,topbar,mobileNav} from './ui/core.js';
import {esc,customFields,dialogHead,action,details,duration} from './ui/core.js';
import {creator,originHint,traitHint,slotView,combatResultView} from './ui/core.js';
import {tradeScreen,newDaoScreen} from './ui/state.js';
import {ensurePage,renderPage,isPageReady} from './ui/page-loader.js';
const app = document.querySelector('#app'), modal = document.querySelector('#modal'), toast = document.querySelector('#toast'), fileInput = document.querySelector('#import-file');
function loadBagPrefs(){try{const value=JSON.parse(pref('bag041','{}'));return Object.fromEntries(Object.keys(bagDefaults).filter(k=>typeof value?.[k]==='string').map(k=>[k,value[k]]))}catch{return {}}}
const ctx = {
  dao:newDaoScreen(),...bagDefaults,...loadBagPrefs(),selected:new Set(),speed:Number(pref('speed', '1')) || 1,paused:false,storeCat:'pill',enemy:null,
  light: pref('theme') === 'light',
  motion: pref('motion') === 'true',
  performance: ['quality','balanced','economy'].includes(pref('performance'))?pref('performance'):'balanced',
  writerStatus:null,slotInspection:null,readonly:false,
  filter: 'all',
  trade:tradeScreen(),
  sessionLogs: [{type: 'system', at: Date.now(), text: 'Đã mở Nghịch Thiên Tu Đạo.'}],
  offline: 'Đang kiểm tra bộ nhớ ngoại tuyến…',
  install: null
};
let character = null, slots = [], page = route(), issue = '', draft = null, step = 1, busy = Promise.resolve(), toastTimer = 0, report = null, screen = '';
let liveKey = '', displayed = '', nextLineAt = 0;
let guideIndex=0, pendingBreakthrough=null, pendingBattleReceipt=null;
let importPreview=null,recoveryPreview=null,lastPassiveSave=0;
const compactLayout=matchMedia('(max-width:760px)');
// Update only the responsive rail; retain unsaved forms, dialogs and gameplay UI.
compactLayout.addEventListener('change',()=>{const rail=app.querySelector('.sidebar');if(rail)rail.outerHTML=sidebar(page,character,compactLayout.matches)});
const renderContent=()=>isPageReady(page)?withStatsSnapshot(character,()=>renderPage(page,character,ctx)):'<section class="panel" aria-busy="true">Đang mở đạo quán…</section>';
function paintBattleLine() {
  const pane = page === 'combat' && document.querySelector('[data-battle-line]');
  const fight = character?.battle;
  if (!pane || fight?.model !== 2 || document.hidden) return;
  const key = character.id + '/' + fight.started;
  const fingerprint = line => JSON.stringify([line.ms, line.text]);
  if (key !== liveKey) { liveKey = key; displayed = ''; nextLineAt = 0; ctx.paused = false }
  if (ctx.paused || performance.now() < nextLineAt) return;
  const previous = fight.lines.findLastIndex(line => fingerprint(line) === displayed);
  const line = fight.lines[previous + 1];
  if (!line) {
    if (previous >= 0) pane.textContent = fight.lines[previous].text;
    return
  }
  pane.textContent = line.text;
  displayed = fingerprint(line);
  nextLineAt = performance.now() + 1000 / playbackRate(character,ctx.speed);
  if (!ctx.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pane.animate([{opacity:.58},{opacity:1}], {duration:190});
  }
}
const emptyController={handle:()=>false,act:()=>false,submit:()=>false,change:()=>false,input:()=>false,stopReplay:()=>{},formIds:[]};
let tradeUI=emptyController,daoUI=emptyController,expansion=emptyController,vanPhapUI=emptyController,collectionUI=emptyController,companionUI=emptyController,optimizationUI=emptyController;
const controllerPromises=new Map();
async function ensureController(name){
 if(!controllerPromises.has(name)){
  const api={ctx,get:()=>character,show,close,mutate,render,refresh,go,notify,download,enqueue,setPerformance:value=>{setPref('performance',value);stylePrefs()}};
  const factories={
   trade:()=>import('./ui/trade-actions.js').then(m=>tradeUI=m.tradeControls(api)),
   dao:()=>import('./ui/dao-actions.js').then(m=>daoUI=m.daoControls(api)),
   adventure:()=>import('./ui/adventure-actions.js').then(m=>expansion=m.adventureControls(api)),
   vanPhap:()=>import('./ui/expansion-actions.js').then(m=>vanPhapUI=m.vanPhapControls(api)),
   collection:()=>import('./ui/collection-actions.js').then(m=>collectionUI=m.collectionControls(api)),
   companion:()=>import('./ui/companion-actions.js').then(m=>companionUI=m.companionControls(api)),
   optimization:()=>import('./ui/optimization-actions.js').then(m=>optimizationUI=m.optimizationControls(api))
  };
  controllerPromises.set(name,factories[name]().catch(error=>{controllerPromises.delete(name);throw error}));
 }
 return controllerPromises.get(name);
}
const pageControllers={dao:['dao'],cultivate:['dao'],settings:['optimization','dao'],combat:['adventure'],world:['adventure'],bag:['adventure'],equipment:['adventure','vanPhap'],shop:['adventure'],achievements:['adventure','trade','dao'],professions:['trade'],market:['trade'],artifacts:['vanPhap'],formations:['vanPhap'],resonance:['vanPhap'],codex:['collection'],quests:['collection'],companions:['companion'],automation:['optimization'],domicile:['optimization'],journal:['optimization'],encounters:['optimization'],tower:['optimization']};
const preparePage=id=>Promise.all([ensurePage(id),...(pageControllers[id]||[]).map(ensureController)]);
const coreCommands=new Set(['storageInspect','storageTakeover','importConfirm','backups','recover','recoverConfirm','signout','preparationCalm','preparationMode','preparationSource','guideOpen','guideNext','guidePrev','guideGo','guideClose','guideFinish','close','theme','motion','more','create','create-back','slots','choose','open-cult','import','raw','install','export','save','train','ascStart','ascChoice','break','fight','skipBattle','retreat','sell','use']);
async function prepareCommand(command){
 const a=command.split(':')[0];
 if(a==='o')await ensureController('optimization');
 else if(a==='v')await ensureController('vanPhap');
 else if(a.startsWith('collection')||a==='preparationSource')await ensureController('collection');
 else if(a.startsWith('expCompanion')||a.startsWith('expBeast')||a.startsWith('expPuppet')||['expEggIdentify','expEggHatch'].includes(a))await ensureController('companion');
 else if(a.startsWith('dao')||a.startsWith('heart'))await ensureController('dao');
 else if(!coreCommands.has(a))await ensureController('adventure');
}
function route() {
  const id = location.hash.slice(1);
  return Object.hasOwn(navs, id)?id: 'overview'
}
function stylePrefs() {
  document.documentElement.dataset.theme = ctx.light?'light': 'dark';
  document.documentElement.classList.toggle('no-motion', ctx.motion)
  document.documentElement.dataset.performance=ctx.performance;
  document.documentElement.dataset.readonly=String(ctx.readonly);
}
function notify(msg) {
  toast.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.textContent = '', 4200)
}
function error(e) {
  if(e instanceof WriterConflict){ctx.readonly=true;ctx.writerStatus=e.status||{mine:false,active:true};issue=e.message;render()}
  const msg = e?.name === 'QuotaExceededError'?'Bộ nhớ đầy. Hãy xuất JSON để sao lưu nhân vật.': (e?.message || 'Không thể hoàn tất thao tác.');
  if (modal.open) {
    let el = modal.querySelector('.dialogerror');
    if (!el) {
      el = document.createElement('p');
      el.className = 'dialogerror';
      el.setAttribute('role', 'alert');
      modal.append(el)
    }
    el.textContent = msg
  } else notify(msg)
}
function enqueue(fn) {
  busy = busy.then(fn).catch (error);
  return busy
}
function render() {
  stylePrefs();
  app.innerHTML = sidebar(page, character, compactLayout.matches) + '<div class="frame">' + topbar(page, character, ctx.light) + (issue?'<div role="alert" class="storageissue">' + esc(issue) + (ctx.readonly?action('storageTakeover','Chơi ở thẻ này','user'):'') + '</div>': '') + '<main id="main" tabindex="-1">' + renderContent() + '</main></div>' + mobileNav(page);
  decorateItems(app);
  document.title = navs[page][0] + ' · Tu Tiên Phi Thăng'
}
function patch(el, newEl) {
  if (!el || el.nodeType !== newEl.nodeType || el.nodeName !== newEl.nodeName) {
    el?.replaceWith(newEl.cloneNode(true));
    return
  }
  if (el.nodeType === 3) {
    if (el.data !== newEl.data)el.data = newEl.data;
    return
  }
  if (el.hasAttribute('data-battle-line') && newEl.hasAttribute('data-battle-line'))return;
  const keepOpen = el.tagName === 'DETAILS' && el.open && el.querySelector('summary')?.textContent === newEl.querySelector('summary')?.textContent;
  for (const a of [...el.attributes])if (!newEl.hasAttribute(a.name) && !(keepOpen && a.name==='open'))el.removeAttribute(a.name);
  for (const a of newEl.attributes)if (el.getAttribute(a.name) !== a.value)el.setAttribute(a.name, a.value);
  if (el.tagName === 'INPUT') {
    if (el.type === 'checkbox')el.checked = newEl.checked;
    return
  }
  if (el.tagName === 'SELECT') {
    if(el.innerHTML !== newEl.innerHTML)el.innerHTML = newEl.innerHTML;
    el.value = newEl.value;
    return
  }
  const children = [...newEl.childNodes];
  for (let i = 0;i < children.length;i++) {
    if (!el.childNodes[i])el.append(children[i].cloneNode(true));else patch(el.childNodes[i], children[i])
  }
  while (el.childNodes.length > children.length)el.lastChild.remove()
}
function refresh(force=false) {
  if (!document.querySelector('main'))return render();
  const huntIndicator = app.querySelector('.hunt-running');
  if (huntIndicator)huntIndicator.hidden = !character?.journey.farm.active;
  if (page === 'settings'&&!force)return;
  // Do not replace a player's in-progress form while background progress ticks.
  if(!force&&document.activeElement?.closest('#optimization-automation-form'))return;
  const next = document.createElement('main');
  next.id = 'main';
  next.tabIndex = -1;
  next.innerHTML = renderContent();
  patch(document.querySelector('main'), next);decorateItems(app)
}
async function go(id) {
  if (!Object.hasOwn(navs, id))return;
  close();
  if (location.hash !== '#' + id)location.hash = id;else {
    await preparePage(id);if(route()!==id)return;page = id;
    render();
    window.scrollTo(0, 0)
  }
}
let navigationEpoch=0;
window.addEventListener('hashchange', async () => {
  const next=route(),epoch=++navigationEpoch;
  close();
  try{await preparePage(next);if(epoch!==navigationEpoch)return;page=next;render();window.scrollTo(0,0)}
  catch(e){error(e)}
});
function show(html, name) {
  screen = name;
  modal.innerHTML = html;
  decorateItems(modal);
  if (!modal.open)modal.showModal();
  modal.scrollTop = 0
}
function close() {
  if (modal.open)modal.close();
  screen = ''
}
modal.addEventListener('close', () => {
  expansion.stopReplay();screen = '';
  if (report)showReport();else showPendingMilestone()
});
function showPendingMilestone(){
 if(modal.open || report || document.hidden)return;
 if(pendingBreakthrough){
  const x=pendingBreakthrough;pendingBreakthrough=null;
  show(dialogHead('Đột phá thành công!','Linh khí hội tụ · Hành trình thêm một bước tiến.') + '<div class="breakthrough-celebration"><div class="tutorial-art">'+ico('sparkle',32)+'</div><h3>'+esc(x.to)+'</h3><p>Đã vượt '+x.steps+' cấp kể từ '+esc(x.from)+'.</p>'+details([['Tu vi vẫn giữ',qiN(x.qi)],['Cảnh giới mới',esc(x.to)]])+'</div>'+action('close','Tiếp tục tu tiên','check','btn primary wide'),'breakthrough-success');
  return;
 }
 if(pendingBattleReceipt){const x=pendingBattleReceipt;pendingBattleReceipt=null;show(combatResultView(x),'battle-result')}
}
modal.addEventListener('click', e => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)close()
  }
});
function showReport() {
  if (!report || modal.open)return;
  const r = report;
  report = null;
  show(dialogHead('Thu hoạch ngoại tuyến', 'Tiến trình đã được cộng và lưu vào nhân vật.') + details([
    ['Thời gian vắng mặt', duration(r.elapsed)],
    ['Thời gian được tính', duration(r.ms)],
    ['Tu vi nhận được', '+' + qiN(r.gain)],
    ['Thay đổi linh thạch', (BigInt(r.stones) >= 0n?'+': '') + formatN(r.stones)],
    ...(r.dao?Object.entries({insight:'Điểm ngộ đạo',xp:'Thuần thục công pháp',points:'Điểm thiên phú',base:'Bậc căn cơ',channels:'Tầng kinh mạch',uses:'Lượt tự động'}).filter(([k])=>r.dao[k]).map(([k,label])=>[label,String(r.dao[k])]):[]),
    ['Vật phẩm', esc(r.loot.join(', ')) || 'Không có'],['Trận đã kết thúc / trận thắng',r.battles+' / '+r.wins],['Đan đã dùng',r.pills],['Linh thạch từ chiến đấu',r.earned],['Tiêu hao do bại trận',r.spent],['Lý do dừng',esc(r.reason||'—')]
  ]) + '<div class="dialogactions">' + action('close', 'Tiếp tục', 'check', 'btn primary') + '</div>', 'report')
}
function remember(r) {
  if (character?.id !== r.c.id) {
    ctx.dao=newDaoScreen();ctx.trade=tradeScreen();ctx.selected.clear();
    ctx.enemy=null;
  } else if(!r.value?.harvest && !document.hidden) {
    const prev=character.logs[0], events=[];
    for(const item of r.c.logs) {
      if(prev && item.at===prev.at && item.text===prev.text)break;
      if(/^(Nhận trang bị hiếm|Thắng |Đã mở |Sinh mệnh dưới|Túi trang bị đã đầy|Dừng săn)/.test(item.text) &&
        (!item.text.startsWith('Thắng ') || item.type==='boss'))events.push(item.text);
    }
    if(events.length)notify(events.slice(0,3).join(' '));
  }
  character = r.c;
  if (r.recovered)notify('Đã khôi phục nhân vật từ bản sao lưu hợp lệ.')
}
async function mutate(fn, offline = false) {
  if (!character)throw Error('Hãy chọn nhân vật trước.');
  if(ctx.readonly)throw new WriterConflict('lost',ctx.writerStatus);
  const id = character.id;
  const r = await settleSlot(editSlot,id,Date.now(),offline,fn);
  const oldStage = character.stage, oldLevel=character.realmLevel, oldTitle=character.stage?STAGES[character.stage].name+' · cấp '+oldLevel:'Phàm Nhân';
  const oldBattle=character.battle,oldReceipt=character.journey.lastFight?.receipt;
  remember(r);
  lastPassiveSave=Date.now();
  if(ctx.slotInspection){ctx.slotInspection.revision=r.revision??ctx.slotInspection.revision;ctx.slotInspection.lastAt=character.lastAt;ctx.slotInspection.currentValid=true;}
  if((oldStage!==character.stage||oldLevel!==character.realmLevel)&&!r.value.harvest){
   const steps=(character.stage?((STAGES[character.stage].realm-1)*60+character.realmLevel):0)-(oldStage?((STAGES[oldStage].realm-1)*60+oldLevel):0);
   if(steps>0)pendingBreakthrough={from:oldTitle,to:STAGES[character.stage].name+' · cấp '+character.realmLevel,steps,qi:character.qi};
  }
  if(oldBattle&&!character.battle&&!character.journey.farm.active&&page==='combat'&&character.journey.lastFight?.receipt!==oldReceipt)pendingBattleReceipt=structuredClone(character.journey.lastFight);
  if (oldStage !== character.stage) {
    const profile = app.querySelector('.profile small');
    if (profile)profile.textContent = STAGES[character.stage].name
  }
  if (r.value.harvest)report = r.value.harvest;
  return r.value.result
}
async function selectSlot(id) {
  if(character&&character.id!==id)await releaseWriter(character.id);
  ctx.slotInspection=null;ctx.readonly=false;
  let r,acquired=false;
  try{ctx.writerStatus=await acquireWriter(id);acquired=true;r=await settleSlot(editSlot,id,Date.now(),true);issue='';}
  catch(e){
    if(!(e instanceof WriterConflict)){
      ctx.writerStatus=null;
      if(character){ctx.readonly=true;issue=e.message;render();}
      // A failed validation/settlement must not leave a lease belonging to this
      // attempt behind. releaseWriter checks the same owner/epoch/nonce and
      // cannot retire a lease that another tab has since taken over.
      if(acquired){
        try{await releaseWriter(id);}
        catch(cleanup){throw Error(e.message+' Chưa thể kết thúc phiên lưu. Hãy xuất bản gốc và thử lại sau.',{cause:e});}
      }
      throw e;
    }
    ctx.readonly=true;ctx.writerStatus=e.status||await writerStatus(id);issue=e.message;
    r={...selectCopy(await rawSlot(id)),value:{harvest:null}};
  }
  remember(r);lastPassiveSave=Date.now();
  if(!ctx.readonly)setPref('active', id);
  report = r.value.harvest;
  render();
  showReport();
  showPendingMilestone()
}
async function slotDialog() {
  slots = await listSlots();
  show(slotView(slots, character), 'slots')
}
function defaultDraft() {
  return {
    name: '',
    gender: 'Không xác định',
    avatar: 'son',
    origin: 'pham',
    root: 'moc',
    talent: 'minh',
    body: 'pham',
    difficulty: 'normal',
    seed: '',
    custom: {...DIFFICULTIES.custom}
  }
}
function collect(form, d) {
  for (const [k, v] of new FormData(form))if (k.startsWith('custom_'))d.custom[k.slice(7)] = Number(v);else d[k] = String(v);
  return d
}
function download(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}), url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
async function doAct(command) {
  const [a, ...rest] = command.split(':'), id = rest.join(':');
  if(!sessionOpen())return;
  await prepareCommand(command);
  if(await optimizationUI.handle(command))return;
  if(command==='storageInspect'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    ctx.slotInspection=await inspectSlot(character.id);ctx.writerStatus=ctx.slotInspection.writer;refresh(true);notify('Đã kiểm tra bản chính, bản sao và quyền ghi.');return;
  }
  if(command==='storageTakeover'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    await acquireWriter(character.id,{takeover:true});ctx.readonly=false;ctx.writerStatus=await writerStatus(character.id);
    const r=await settleSlot(editSlot,character.id,Date.now(),true);remember(r);report=r.value.harvest;issue='';
    ctx.slotInspection=await inspectSlot(character.id);render();showReport();notify('Đã chuyển quyền điều khiển và nạp bản lưu mới nhất.');return;
  }
  if(command==='importConfirm'){
    if(!importPreview)throw Error('Hãy chọn lại tệp để xem trước.');
    const original=importPreview;const c=await importSlot(original);importPreview=null;close();await selectSlot(c.id);goAfterSelection();notify('Đã nhập thành nhân vật riêng và giữ nguyên tệp gốc.');return;
  }
  if(command==='backups'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    const i=await inspectSlot(character.id);ctx.slotInspection=i;recoveryPreview={id:i.id,revision:i.revision};
    show(dialogHead('Bản lưu được bảo toàn','Khôi phục giữ nguyên bản đang thay thế trong lịch sử. Hãy xuất JSON trước nếu cần bản sao bên ngoài thiết bị.')+
      '<div class="rowbuttons">'+action('export','Xuất toàn bộ bản lưu','download')+(i.backupValid?action('recover:backup','Dùng bản sao gần nhất','layers'):'')+'</div><div class="backuplist">'+i.preserved.slice(0,50).map(x=>'<article class="panel"><b>'+esc(new Date(x.at).toLocaleString('vi-VN'))+'</b><p>'+esc(x.reason)+' · saveVersion '+esc(x.version??'?')+'</p>'+action('recover:'+x.id,'Khôi phục bản này','layers')+'</article>').join('')+'</div>'+(!i.preserved.length?'<p>Chưa có bản lịch sử; bản sao gần nhất được giữ cùng ô nhân vật.</p>':''),'backups');return;
  }
  if(a==='recover'){
    if(ctx.readonly)throw new WriterConflict('lost',ctx.writerStatus);
    if(!recoveryPreview||recoveryPreview.id!==character?.id)throw Error('Hãy mở lại danh sách bản lưu.');
    const row=await exportSlot(character.id),raw=id==='backup'?row.backup:row.preserved.find(x=>x.id===id)?.record;
    const c=raw?.current?selectCopy(raw).c:readSave(raw);recoveryPreview.source=id;
    show(dialogHead('Xác nhận bản khôi phục','Bản hiện tại được giữ trong lịch sử trước khi thay thế.')+details([
      ['Đạo hiệu',esc(c.name)],['Thời điểm bản lưu',esc(new Date(c.lastAt).toLocaleString('vi-VN'))],['Cảnh giới',esc(STAGES[c.stage].name)+' · '+c.realmLevel],['Tu vi',qiN(c.qi)],['Linh thạch',formatN(c.stones)]
    ])+'<div class="dialogactions">'+action('close','Giữ bản hiện tại')+action('recoverConfirm','Khôi phục bản đã xem','check','btn primary')+'</div>','recover-confirm');return;
  }
  if(command==='recoverConfirm'){
    if(ctx.readonly)throw new WriterConflict('lost',ctx.writerStatus);
    if(!recoveryPreview?.source||recoveryPreview.id!==character?.id)throw Error('Hãy mở lại danh sách bản lưu.');
    const r=await recoverSlot(character.id,{source:recoveryPreview.source,expectedRevision:recoveryPreview.revision});remember(r);recoveryPreview=null;close();
    ctx.slotInspection=await inspectSlot(character.id);render();notify('Đã khôi phục. Bản vừa thay thế vẫn được bảo toàn.');return;
  }
  if(command==='signout'){
    if(character)await mutate();
    if(!navigator.onLine){notify('Tiến trình đã lưu. Cần kết nối mạng để đăng xuất ChatGPT.');return}
    showGate('leaving','Đã lưu tiến trình. Đang đăng xuất…');
    setPref('signed-out',crypto.randomUUID());
    const link=document.createElement('a');
    link.href='/signout-with-chatgpt?return_to=%2F';link.target='_top';
    document.body.append(link);link.click();link.remove();return;
  }
  if(await vanPhapUI.handle(command))return;
  if(await collectionUI.handle(a,id))return;
  if(await companionUI.handle(a,id))return;
  if(a==='preparationCalm'){await mutate((c,t)=>perform(c,'calm','','',t));refresh();notify('Đang tĩnh tâm miễn phí30 giây.');return}
  if(a==='preparationMode'){ctx.dao.tab='roots';go('dao');return}
  if(a==='preparationSource'){
    const source=advanceInfo(character).guidance.checklist.find(x=>x.id===id)?.source;
    if(source?.item){await collectionUI.handle('collectionItem',source.item);return}
    if(source?.action==='calm'){ctx.dao.tab='roots';go('dao');return}
    go(source?.action==='ascent'?'cultivate':source?.tab==='adventure'?'combat':source?.tab==='trades'?'market':source?.tab||'cultivate');return;
  }
  if(await daoUI.handle(command))return;
  if(await expansion.handle(a,id))return;
  if(a==='guideOpen'){guideIndex=0;show(guideHtml(guideIndex),'guide');return}
  if(a==='guideNext'||a==='guidePrev'){guideIndex=Math.max(0,Math.min(GUIDE.length-1,guideIndex+(a==='guideNext'?1:-1)));show(guideHtml(guideIndex),'guide');return}
  if(a==='guideGo'){close();go(id);return}
  if(a==='guideClose'||a==='guideFinish'){if(character)setPref('guide:'+character.id,'done');close();return}
  if (a === 'close') {
    close();
    return
  }
  if (a === 'theme' || a === 'motion') {
    if (a === 'theme') {
      ctx.light = !ctx.light;
      setPref('theme', ctx.light?'light': 'dark')
    } else {
      ctx.motion = !ctx.motion;
      setPref('motion', String(ctx.motion))
    }
    render();
    return
  }
  if (a === 'more') {
    show(dialogHead('Đạo quán') + '<div class="listenmenu">' + Object.entries(navs).map(([id, [n, i]]) => '<button class="navitem" data-nav="' + id + '">' + ico(i) + ' ' + n + '</button>').join('') + '</div><div class="dialogactions">' + action('slots', 'Chọn nhân vật', 'user') + '</div>', 'menu');
    return
  }
  if (a === 'create') {
    draft = defaultDraft();
    step = 1;
    show(creator(draft, step), 'create');
    modal.querySelector('[name=name]')?.focus();
    return
  }
  if (a === 'create-back') {
    collect(modal.querySelector('form'), draft);
    step = 1;
    show(creator(draft, step), 'create');
    return
  }
  if (a === 'slots') {
    await slotDialog();
    return
  }
  if (a === 'choose') {
    close();
    await selectSlot(id);
    goAfterSelection();
    return
  }
  if (a === 'open-cult') {
    go('cultivate');
    return
  }
  if (a === 'import') {
    fileInput.value = '';
    fileInput.click();
    return
  }
  if (a === 'raw') {
    download(await rawSlot(id), 'tu-tien-ban-goc.json');
    return
  }
  if (a === 'install' && ctx.install) {
    await ctx.install.prompt();
    await ctx.install.userChoice;
    ctx.install = null;
    render();
    return
  }
  if (a === 'export') {
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    try {
      if(!ctx.readonly)await mutate();
    } catch {
      // Export must remain possible when the browser refuses new writes.
      notify('Đang xuất bản lưu gần nhất còn đọc được.');
    }
    const snapshot=await exportSlot(character.id);
    download(snapshot, 'tu-tien-' + character.name.replace(/[^\p{L}\p{N} -]/gu, '') + '.json');
    notify('Đã xuất bản chính, bản sao và toàn bộ lịch sử được bảo toàn.');
    return
  }
  if (a === 'save') {
    await mutate();
    notify('Đã lưu tiến trình nhân vật.');
    return
  }
  if (a === 'train') {
    await mutate(setTraining)
  }
  if (a === 'ascStart') {
    await mutate(c=>startAscent(c));notify('Đã bắt đầu đại khảo nghiệm.');
  }
  if (a === 'ascChoice') {
    const result=await mutate(c=>ascentChoice(c,id));
    notify(result?.finished?(result.success?'Vượt đại khảo nghiệm thành công!':'Đại khảo nghiệm thất bại. Hãy chuẩn bị và thử lại.'):'Đã hoàn thành một bước khảo nghiệm.');
  }
  if (a === 'break') {
    const ok = await mutate(breakthrough);
    notify(ok?'Đột phá thành công!': 'Đột phá thất bại. Tỷ lệ lần sau đã tăng.')
  }
  if (a === 'fight') {
    await mutate((c, t) => startBattle(c, id, t))
  }
  if(a==='skipBattle')await mutate((c,t)=>skipBattle(c,t));
  if(a==='retreat')await mutate(retreat);
  if (a === 'sell' || a === 'use') {
    await mutate((c, t) => useItem(c, id, a === 'sell', t));
    notify(a === 'sell'?'Đã bán vật phẩm.': 'Đã sử dụng vật phẩm.')
  }
  refresh();
  showReport();
  showPendingMilestone()
}
async function goAfterSelection() {
  const epoch=++navigationEpoch;
  await preparePage('overview');
  if(epoch!==navigationEpoch)return;
  if (page !== 'overview') {
    page = 'overview';
    history.replaceState(null, '', '#overview')
  }
  render();
  window.scrollTo(0, 0);
  showReport()
}
document.addEventListener('click', e => {
  if(!sessionOpen())return;
  if(tradeUI===emptyController&&e.target.closest('[data-ttab],[data-trade],[data-trade-confirm]')){
    e.preventDefault();enqueue(async()=>{await ensureController('trade');tradeUI.act(e)});return;
  }
  if(tradeUI.act(e))return;
  const b = e.target.closest('[data-nav],[data-act]');
  if (!b || b.disabled)return;
  if (b.dataset.nav) {
    go(b.dataset.nav);
    return
  }
  if (b.tagName === 'BUTTON')e.preventDefault();
  enqueue(() => doAct(b.dataset.act))
});
document.addEventListener('keydown', e=>{const el=e.target.closest('.rank-label[role=button]');if(el&&['Enter',' '].includes(e.key)){e.preventDefault();el.click()}});
document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  for(const controller of [vanPhapUI,companionUI,optimizationUI])if(controller.formIds.includes(form.id)){let run;try{run=controller.submit(form)}catch(e){error(e);return}const button=form.querySelector('button[type=submit],button:not([type])');if(button)button.disabled=true;enqueue(async()=>{try{await run()}finally{if(button)button.disabled=false}});return}
  if(daoUI.submit(form))return;
  if(expansion.formIds.includes(form.id)){const run=expansion.submit(form);const button=form.querySelector('[type=submit]');if(button)button.disabled=true;enqueue(async()=>{try{await run()}finally{if(button)button.disabled=false}});return}
  if (form.id === 'createform') {
    collect(form, draft);
    if (!draft.name.trim()) {
      const field = form.elements.name;
      field?.setCustomValidity('Hãy nhập đạo hiệu.');
      field?.reportValidity();
      return
    }
    if (step === 1) {
      step = 2;
      show(creator(draft, step), 'create');
      modal.querySelector('select')?.focus();
      return
    }
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    const data = structuredClone(draft);
    enqueue(async() => {
      try {
        const c = await addSlot(createCharacter(data));
        if(character)await releaseWriter(character.id);
        await acquireWriter(c.id);ctx.writerStatus=await writerStatus(c.id);ctx.readonly=false;ctx.slotInspection=null;
        ctx.dao=newDaoScreen();character = c;
        setPref('active', c.id);
        issue = '';
        report = null;
        close();
        goAfterSelection();
        notify('Đã nhập đạo và bắt đầu tu luyện tại Thanh Vân Sơn.');
        if(!pref('guide:'+c.id)){guideIndex=0;show(guideHtml(guideIndex),'guide')}
      } finally {
        submit.disabled = false
      }
    });
    return
  }
  if (form.id === 'difficultyform') {
    const d = collect(form, {custom: {...character.custom}});
    enqueue(async() => {
      await mutate((c, t) => {
        c.difficulty = d.difficulty;
        c.custom = d.custom;
        log(c, 'system', 'Đổi độ khó thành ' + DIFFICULTIES[d.difficulty].name + '.', t)
      });
      render();
      notify('Đã lưu độ khó.')
    })
  }
});
document.addEventListener('input', e => {
  daoUI.input(e.target);collectionUI.input(e.target);companionUI.input(e.target);expansion.input(e.target);
  optimizationUI.input(e.target);
  if (e.target.name === 'name')e.target.setCustomValidity('')
});
document.addEventListener('change', e => {
  const input = e.target;
  if (input === fileInput||optimizationUI.change(input)||tradeUI.change(input)||daoUI.change(input)||collectionUI.change(input)||companionUI.change(input)||expansion.change(input))return;
  const form = input.form;
  if (form?.id === 'createform') {
    collect(form, draft);
    if (input.name === 'origin')document.querySelector('#originhint').textContent = originHint(ORIGINS[draft.origin]);
    if (['root', 'body', 'talent'].includes(input.name))document.querySelector('#traitnote').textContent = traitHint(draft);
    if (input.name === 'difficulty')document.querySelector('#customarea').innerHTML = draft.difficulty === 'custom'?customFields(draft.custom, 'custom_'): '';
    return
  }
  if (form?.id === 'difficultyform' && input.name === 'difficulty')document.querySelector('#customarea').innerHTML = input.value === 'custom'?customFields(character.custom, 'custom_'): '';
  const field = input.dataset.field;
  if (field === 'filter') {
    ctx.filter = input.value;
    refresh();
    return
  }
  if(input.dataset.plan){
    const key=input.dataset.plan;
    const value=input.type==='checkbox'?input.checked:input.valueAsNumber;
    if(!input.validity.valid || (typeof value==='number' && !Number.isSafeInteger(value)))return;
    enqueue(async()=>{await mutate(c=>{c.breakPlan={...c.breakPlan,[key]:value}});refresh()});
    return
  }
  if (field === 'autoBreak' || field === 'threshold') {
    const value = field === 'threshold'?Number(input.value): input.checked;
    enqueue(async() => {
      await mutate(c => {
        c[field] = value
      });
      refresh()
    })
  }
});
fileInput.addEventListener('change', () => {
  const f = fileInput.files[0];
  if (!f)return;
  enqueue(async() => {
    if (f.size > 16*1024*1024)throw Error('Tệp quá lớn. Giới hạn nhập là 16 MiB.');
    const original=await f.text(),p=previewImport(original),c=p.character;importPreview=original;
    show(dialogHead('Xem trước bản nhập','Tạo nhân vật riêng để bạn đối chiếu tiến trình.')+details([
      ['Đạo hiệu',esc(c.name)],['Cảnh giới',esc(STAGES[c.stage].name)+' · '+c.realmLevel],['Tu vi',qiN(c.qi)],['Linh thạch',formatN(c.stones)],
      ['Dữ liệu',String(p.fromVersion)+' → '+p.toVersion],['Nguồn đọc',p.recovered?'Bản sao hợp lệ trong tệp':p.source],['Dung lượng',Math.ceil(p.bytes/1024)+' KB']
    ])+'<div class="dialogactions">'+action('close','Để sau')+action('importConfirm','Nhập thành nhân vật riêng','check','btn primary')+'</div>','import-preview');
  })
});
let ticking = false;
function tick(offline = false) {
  if (!sessionOpen() || !character || ctx.readonly || ticking || document.hidden||['backups','recover-confirm'].includes(screen))return;
  // Passive time is reconstructible from the last durable timestamp. Commit
  // every five seconds; every player action and lifecycle checkpoint is immediate.
  if(!offline&&Date.now()-lastPassiveSave<5000)return;
  ticking = true;
  enqueue(async() => {
    try {
      await mutate(null, offline);
      if (issue) {
        issue = '';
        render()
      } else refresh();
      showReport();
      showPendingMilestone()
    } catch (e) {
      issue = 'Tự lưu đang gián đoạn. ' + e.message;
      render();
      throw e
    } finally {
      ticking = false
    }
  })
}
let checkpoint=null;
function saveBeforeLeaving(){
  if(!character||ctx.readonly||checkpoint||document.documentElement.dataset.gate==='signin')return;
  checkpoint=enqueue(()=>mutate()).finally(()=>{checkpoint=null});
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)saveBeforeLeaving();else if(sessionOpen()&&character&&!ctx.readonly)enqueue(async()=>{await acquireWriter(character.id);ctx.writerStatus=await writerStatus(character.id);await mutate(null,true);refresh();showReport()});
});
window.addEventListener('pagehide',()=>{if(character&&!ctx.readonly)prepareWriterHandoff(character.id);saveBeforeLeaving()});
document.addEventListener('freeze',saveBeforeLeaving);
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  ctx.install = e;
  if (page === 'settings')render()
});
function offlineStatus(s) {
  ctx.offline = s;
  if (page === 'settings' && !document.querySelector('#difficultyform :focus'))render()
}
async function offlineSetup() {
  const failed = 'Chưa tải đủ tài nguyên ngoại tuyến. Hãy mở game bằng trình duyệt hỗ trợ PWA và tải lại khi có mạng.';
  try {
    if (!('serviceWorker' in navigator))throw Error();
    const registration = await navigator.serviceWorker.register('./sw.js');
    const monitor = worker => {
      if (!worker)return;
      const update = () => {
        if (worker.state === 'redundant' && !navigator.serviceWorker.controller)offlineStatus(failed);
        if (worker.state === 'installed' && navigator.serviceWorker.controller)notify('Đã tải bản cập nhật. Đóng các thẻ game rồi mở lại để áp dụng.');
      };
      worker.addEventListener('statechange', update);
      update();
    };
    monitor(registration.installing);
    registration.addEventListener('updatefound', () => monitor(registration.installing));
    await navigator.serviceWorker.ready;
    offlineStatus('Đã tải đủ tài nguyên. Bạn có thể tiếp tục phiên đang mở khi mất mạng. Lần mở mới cần mạng để xác minh đăng nhập.');
  } catch {
    offlineStatus(failed)
  }
}
async function init() {
  const last=pref('active');
  // A remembered slot is validated by settlement inside its guarded atomic
  // transaction. Listing the account first would validate that same save twice.
  // Without an active slot, load the chooser rows alongside its view instead.
  const slotsReady=last?null:listSlots().then(value=>({value}),error=>({error}));
  await preparePage(page);
  try {
    if(last){
      try{await selectSlot(last);}
      catch(error){
        if(!character){ctx.readonly=false;ctx.writerStatus=null;}
        // Missing, corrupt, future and temporarily unwritable saves all keep
        // their original records and active preference. A failed valid slot
        // also exposes raw export instead of retrying a known failed write.
        slots=(await listSlots()).map(slot=>slot.id===last&&!slot.error?{...slot,error:error.message}:slot);
        issue='Không thể mở bản lưu. '+error.message;
        render();if(slots.length)show(slotView(slots,character),'slots');
      }
    }else{
      const loaded=await slotsReady;
      if(loaded.error)throw loaded.error;
      slots=loaded.value;
      render();if(slots.length)show(slotView(slots,character),'slots');
    }
  } catch (e) {
    issue = 'Không thể mở bản lưu. ' + e.message;
    render()
  }
  offlineSetup();
  setInterval(() => tick(), 1250);
  setInterval(()=>{if(character&&!ctx.readonly&&!document.hidden&&sessionOpen())enqueue(async()=>{await renewWriter(character.id);ctx.writerStatus=await writerStatus(character.id)})},5000);
  setInterval(()=>{if(character&&ctx.readonly&&!document.hidden&&sessionOpen())enqueue(async()=>{const row=await rawSlot(character.id);remember({...selectCopy(row),value:{harvest:null}});ctx.writerStatus=await writerStatus(character.id);refresh()})},5000);
  setInterval(paintBattleLine, 100)
}
init().catch(e=>{issue='Không thể mở game. '+e.message;render()});
onStorageEvent(event=>{
  if(event.type==='versionchange'||event.type==='upgrade-blocked'||event.type==='writer-lost'&&event.id===character?.id){
    ctx.readonly=true;ctx.writerStatus={...(ctx.writerStatus||{}),mine:false};
    issue=event.type==='versionchange'?'Một phiên bản game mới đã mở. Tải lại trang để tiếp tục với dữ liệu được giữ nguyên.':'Quyền ghi đã chuyển hoặc hết hạn. Thẻ này đang chỉ xem; có thể xuất dữ liệu hoặc tiếp quản.';
    render();
  }
});

