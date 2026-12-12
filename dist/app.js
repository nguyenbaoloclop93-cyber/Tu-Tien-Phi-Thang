import {masterSkillControls} from './ui/master-skill-views.js';
import {restoreEnemyDetailFocus} from './ui/enemy-detail-sheet.js';
import {npcNotebookControls} from './ui/npc-notebook.js';
import {reconcileMasterArt} from './ui/master-art.js';
import {createSkillEffects} from './ui/skill-effects.js';
import {createBreakthroughEffects} from './ui/breakthrough-effects.js';
import {ownerEquipmentControls} from './ui/owner-equipment-views.js';
import {campaignControls} from './ui/campaign-views.js';
import {masterQuickControls} from './ui/master-quick-views.js';
import {settleSlot} from './game/settle.js';
import {optimizationControls} from './ui/optimization-actions.js';
import {cultivationControls} from './ui/cultivation-actions.js';
import {phamGioiControls} from './ui/pham-gioi-actions.js';
import {packageAControls} from './ui/pham-gioi-package-a.js';
import {packageBControls} from './ui/pham-gioi-package-b.js';
import {packageCControls} from './ui/pham-gioi-package-c.js';
import {packageDControls} from './ui/pham-gioi-package-d.js';
import {packageDProgressControls} from './ui/pham-gioi-package-d-progress.js';
import {createUiAssistance} from './ui/pham-gioi-package-e.js';
import {siteMasterControls} from './ui/site-master-views.js';
import {shortcutCommand} from './ui/ui-assistance.js';
import {markReadyActions, readyActions, READY_ACTION_PREF} from './ui/ready-actions.js';
import {createImmortalGuide} from './ui/immortal-guide.js';
import {createUiAudio,uiAudioPanel,UI_AUDIO_PREF_KEY,R19_UI_AUDIO_PREF_KEY} from './ui/ui-audio.js';
import {createCombatAudioObserver} from './ui/combat-audio.js';
import {COMBAT_AUDIO_PREF_KEY} from './ui/combat-audio-tokens.js';
import {accountPref,expandedStorage} from './scope.js';
import {copyToExpandedStorage,restoreR22AsNewSlot,parseExpandedSave,importExpandedSave,portableSave} from './game/expanded-save.js';
import {playbackRate} from './game/turns.js';
import {bagDefaults} from './game/bag.js';
import {battleStatusStrip} from './ui/adventure-views.js';
import {tradeScreen} from './ui/trade-views.js';
import {tradeControls} from './ui/trade-actions.js';
import {sessionOpen,showGate} from './session.js';
import {daoControls,newDaoScreen} from './ui/dao-actions.js';
import {systemsControls} from './ui/systems-actions.js';
import {companionsControls} from './ui/companions-views.js';
import {lazyForgeControls} from './ui/lazy-forge.js';
import {codexControls} from './ui/codex-views.js';
import {adventureControls} from './ui/adventure-actions.js';
import {initializeNewExpandedBag} from './game/bag-space.js';
import {retreat} from './game/combat.js';
import {VERSION, STAGES, AVATARS, ORIGINS, DIFFICULTIES, CUSTOM, MONSTERS, qiN, formatN} from './game/data.js';
import {createCharacter, advance, startBattle, setTraining, useItem, log} from './game/engine.js';
import {readSave,selectCopy,listSlots,addSlot,editSlot,rawSlot,pref,setPref,acquireWriter,renewWriter,releaseWriter,prepareWriterHandoff,writerStatus,onStorageEvent,inspectSlot,previewImport,importSlot,exportSlot,recoverSlot,WriterConflict} from './game/storage.js';
import {navs, navItem, esc, sidebar, topbar, mobileNav, content, creator, originHint, traitHint, customFields, dialogHead, action, slotView, details, duration} from './ui/views.js';
const app = document.querySelector('#app'), modal = document.querySelector('#modal'), toast = document.querySelector('#toast'), fileInput = document.querySelector('#import-file');
function loadBagPrefs(){try{const value=JSON.parse(pref('bag041','{}'));return Object.fromEntries(Object.keys(bagDefaults).filter(k=>typeof value?.[k]==='string').map(k=>[k,value[k]]))}catch{return {}}}
const ctx = {
  dao:newDaoScreen(),...bagDefaults,...loadBagPrefs(),selected:new Set(),speed:Number(pref('speed', '1')) || 1,paused:false,storeCat:'pill',enemy:null,
  writerStatus:null,slotInspection:null,readonly:false,
  performance:pref('performance','balanced'),journalPeriod:'daily',journalPage:1,logPage:1,
  light: pref('theme') === 'light',
  motion: pref('motion') === 'true',
  breakthroughEffect: pref('breakthroughEffect', 'system'),
  readyActionDots: pref(READY_ACTION_PREF, 'true') !== 'false',
  filter: 'all',
  sysTab: 'tower',
  compTab: 'pets',
  forgeTab: 'enhance',
  forgeGear: '',
  codexTab: 'codex',
  codexCat: 'enemies',
  codexQuery: '',
  trade:tradeScreen(),
  sessionLogs: [{type: 'system', at: Date.now(), text: 'Đã mở Nghịch Thiên Tu Đạo.'}],
  offline: 'Đang kiểm tra bộ nhớ ngoại tuyến…',
  install: null
};
let character = null, slots = [], page = route(), issue = '', draft = null, step = 1, busy = Promise.resolve(), toastTimer = 0, report = null, screen = '';
let liveKey = '', displayed = '', nextLineAt = 0;
let importPreview=null,recoveryPreview=null,lastPassiveSave=0,refreshFrame=0;
const skillEffects=createSkillEffects({get:()=>character,context:()=>ctx,page:()=>page});
const breakthroughEffects=createBreakthroughEffects({get:()=>character,context:()=>ctx,page:()=>page});
const uiAudio=createUiAudio({
 read:()=>localStorage.getItem(accountPref(UI_AUDIO_PREF_KEY))??localStorage.getItem(accountPref(R19_UI_AUDIO_PREF_KEY)),
 write:value=>setPref(UI_AUDIO_PREF_KEY,value),
 readCombat:()=>localStorage.getItem(accountPref(COMBAT_AUDIO_PREF_KEY)),
 writeCombat:value=>setPref(COMBAT_AUDIO_PREF_KEY,value),isAllowed:sessionOpen,
 onChange:updateUiAudioPanel
});
const combatAudio=createCombatAudioObserver({play:cue=>uiAudio.playCombat(cue),ready:()=>uiAudio.combatReady(),stop:()=>uiAudio.stopCombat()});
ctx.uiAudio=uiAudio.snapshot();
function updateUiAudioPanel(state){
 const resetCombat=ctx.uiAudio?.combat?.epoch!==state.combat?.epoch;
 ctx.uiAudio=state;
 if(resetCombat)combatAudio.reset(character);
 if(page!=='settings')return;
 const current=document.querySelector('[data-ui-audio-panel]');
 if(!current)return;
 const holder=document.createElement('div');holder.innerHTML=uiAudioPanel(state);
 patch(current,holder.firstElementChild);
}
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
const tradeUI=tradeControls({ctx,get:()=>character,show,close,mutate,refresh,notify,enqueue});
const daoUI=daoControls({ctx,get:()=>character,show,close,mutate,refresh,go,notify,enqueue});
const systemsUI=systemsControls({ctx,mutate,refresh,notify});
const companionsUI=companionsControls({ctx,mutate,refresh,notify});
const forgeUI=lazyForgeControls({ctx,get:()=>character,getPage:route,mutate,refresh,notify});
const codexUI=codexControls({ctx,get:()=>character,show,close,mutate,refresh,notify});
const cultivationUI=cultivationControls({ctx,get:()=>character,mutate,refresh,go,notify,showSource:id=>codexUI.handle('codexItem:goods:'+id),dismissEffect:()=>breakthroughEffects.dismiss()});
const expansion=adventureControls({ctx,get:()=>character,show,close,mutate,render,refresh,go,notify,download,enqueue});
const optimizationUI=optimizationControls({ctx,get:()=>character,mutate,refresh:()=>refresh(true),notify,show,close,enqueue,go,setPerformance,towerHooks:{startBattle,retreat}});
const phamGioiUI=phamGioiControls({ctx,get:()=>character,mutate,refresh,notify,show,close,go,source:id=>codexUI.handle('codexItem:goods:'+id),codex:(category,id)=>codexUI.handle('codexItem:'+category+':'+id)});
const packageUIs=[packageAControls,packageBControls,packageCControls,packageDControls,packageDProgressControls].map(create=>create({ctx,get:()=>character,mutate,refresh,notify,show,close,go,source:id=>codexUI.handle('codexItem:goods:'+id)}));
const masterSkillUI=masterSkillControls({ctx,get:()=>character,show,mutate,refresh,notify,enemyDialog:{
 update:updateEnemyDialog,close,isOpen:()=>modal.open&&screen==='masterEnemyDetail',rememberFocus:()=>document.activeElement,
 restoreFocus:(selection,origin)=>restoreEnemyDetailFocus({selection,origin,get:()=>character,document,dialog:modal})
}});
packageUIs.push(masterSkillUI);
packageUIs.push(npcNotebookControls({get:()=>character,ctx,refresh}));
packageUIs.push(ownerEquipmentControls({ctx,get:()=>character,mutate,refresh,notify}));
packageUIs.push(campaignControls({ctx,get:()=>character,mutate,refresh,notify,show,close,go}),masterQuickControls({ctx,get:()=>character,mutate,refresh,notify,show,close,go}));
const siteMasterUI=siteMasterControls({get:()=>character,mutate,refresh,notify,show,isDialogOpen:()=>screen==='siteStory'});
packageUIs.push({formIds:[],handle:command=>{const [a,...parts]=command.split(':');return siteMasterUI.handle(a,parts.join(':'));}});
const assistanceUI=createUiAssistance({ctx,get:()=>character,pref,setPref,toast:rawNotify,refresh,go,dispatch:doAct,source:id=>codexUI.handle('codexItem:goods:'+id),codex:(category,id)=>codexUI.handle('codexItem:'+category+':'+id),isDialogOpen:()=>modal.open});
ctx.uiAssistance=assistanceUI;packageUIs.push(assistanceUI);
ctx.saveWorkspace=()=>{
  const expanded=expandedStorage();
  return '<section class="panel spaced"><h2>'+ (expanded?'Kho mở rộng':'Kho nhân vật R22') + '</h2><p>'+
    (expanded?'Tiến độ ở đây được lưu riêng. Khi khôi phục R22, bạn sẽ nhận một ô mới từ bản sao ban đầu.':'Để chơi Chiến đấu vô hạn với nhân vật cũ, hãy tạo bản sao rồi mở kho mở rộng. Tiến độ ở hai kho được lưu riêng.')+'</p><div class="rowbuttons">'+
    '<a class="btn secondary" href="'+(expanded?'./#settings':'?save=expansion#settings')+'">'+(expanded?'Mở kho R22':'Mở kho mở rộng')+'</a>'+
    (character?action(expanded?'restoreR22Copy':'createExpansionCopy',expanded?'Khôi phục thành ô R22 riêng':'Tạo bản sao vào kho mở rộng','layers','btn primary'):'')+
    '</div></section>';
};
const immortalGuide = createImmortalGuide({get:()=>character,pref,setPref,refresh:()=>refresh(true),go,page:()=>page,root:()=>app});
ctx.immortalGuide = immortalGuide;
function setPerformance(mode){
  if(!['quality','balanced','economy'].includes(mode))throw Error('Chế độ hiển thị không hợp lệ.');
  ctx.performance=mode;setPref('performance',mode);render();
}
function route() {
  const id = location.hash.slice(1);
  return Object.hasOwn(navs, id)?id: 'overview'
}
function stylePrefs() {
  document.documentElement.dataset.theme = ctx.light?'light': 'dark';
  document.documentElement.dataset.performance=ctx.performance;
  document.documentElement.classList.toggle('no-motion', ctx.motion||ctx.performance==='economy');
  assistanceUI.applyStyles(document);
}
function rawNotify(msg,meta={}) {
  toast.dataset.celebrate='false';
  if(meta.celebrate)void toast.offsetWidth;
  toast.dataset.celebrate=String(!!meta.celebrate);
  toast.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.textContent = '', 4200)
}
function notify(msg,meta={}) {return assistanceUI.notify(msg,meta);}
function error(e) {
  if(e instanceof WriterConflict){ctx.readonly=true;ctx.writerStatus=e.status||{mine:false,active:true};issue=e.message;render()}
  const msg = e?.name === 'QuotaExceededError'?'Bộ nhớ đầy. Hãy xuất JSON để sao lưu nhân vật.': (e?.message || 'Không thể hoàn tất thao tác.');
  notify(msg,{category:'system',priority:'critical'});
  if (modal.open) {
    let el = modal.querySelector('.dialogerror');
    if (!el) {
      el = document.createElement('p');
      el.className = 'dialogerror';
      el.setAttribute('role', 'alert');
      modal.append(el)
    }
    el.textContent = msg
  }
}
function enqueue(fn) {
  busy = busy.then(fn).catch (error);
  return busy
}
function enqueueForCharacter(fn) {
  const expectedId=character?.id??null;
  return enqueue(()=>{
    if((character?.id??null)!==expectedId)throw Error('Nhân vật đã thay đổi. Hãy thao tác lại trên nhân vật hiện tại.');
    return fn();
  });
}
function syncReadyActions() {
  const state = readyActions(character, ctx);
  markReadyActions(app, state);
  markReadyActions(modal, state);
}
function updateReadyActionPreference(enabled) {
  ctx.readyActionDots = enabled;
  const toggle = app.querySelector('[data-ready-action-pref]');
  if (toggle) toggle.checked = enabled;
  syncReadyActions();
}
function render() {
  const renderStarted=performance.now();
  if(refreshFrame){cancelAnimationFrame(refreshFrame);refreshFrame=0}
  forgeUI.ensure();
  stylePrefs();
  app.innerHTML = sidebar(page, character) + '<div class="frame">' + topbar(page, character, ctx.light) + '<div id="active-battle-strip">' + battleStatusStrip(character,page,ctx) + '</div>' + (issue?'<div role="alert" class="storageissue">' + esc(issue) + '</div>': '') + '<main id="main" tabindex="-1">' + content(page, character, ctx) + '</main></div>' + mobileNav(page);
  syncReadyActions();
  immortalGuide.sync();
  reconcileMasterArt(app);
  document.title = navs[page][0] + ' · Tu Tiên Phi Thăng';
  assistanceUI.sampleRender(performance.now()-renderStarted);
  skillEffects.sync();
  breakthroughEffects.sync();
  masterSkillUI.syncEnemyDetail();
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
  if(force){if(refreshFrame){cancelAnimationFrame(refreshFrame);refreshFrame=0}return refreshNow(true)}
  if(refreshFrame||document.hidden)return;
  refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;refreshNow()});
}
function refreshNow(force=false) {
  if (!document.querySelector('main'))return render();
  forgeUI.ensure();
  const strip=app.querySelector('#active-battle-strip');
  if(strip&&(character?.battle||strip.firstElementChild)){
    const next=strip.cloneNode(false);
    next.innerHTML=battleStatusStrip(character,page,ctx);
    patch(strip,next);
  }
  if (page === 'settings'&&!force)return syncReadyActions();
  // Preserve an unfinished form while passive simulation advances.
  if(!force&&document.activeElement?.closest('#optimization-automation-form,#optimization-targets-form,.pg-form,#owner-select,#owner-equip,#owner-upgrade-preview,#master-skill-filter,#master-target'))return syncReadyActions();
  const renderStarted=performance.now();
  const next = document.createElement('main');
  next.id = 'main';
  next.tabIndex = -1;
  next.innerHTML = content(page, character, ctx);
  patch(document.querySelector('main'), next);
  syncReadyActions();
  immortalGuide.sync();
  reconcileMasterArt(document.querySelector('main'));
  assistanceUI.sampleRender(performance.now()-renderStarted);
  skillEffects.sync();
  breakthroughEffects.sync();
  masterSkillUI.syncEnemyDetail();
}
function go(id) {
  if (!Object.hasOwn(navs, id))return;
  combatAudio.reset(character);
  close();
  if (location.hash !== '#' + id)location.hash = id;else {
    page = id;
    render();
    window.scrollTo(0, 0)
  }
}
window.addEventListener('hashchange', () => {
  combatAudio.reset(character);
  page = route();
  close();
  render();
  window.scrollTo(0, 0)
});
function show(html, name) {
  if(name!=='masterEnemyDetail')masterSkillUI.discardEnemyDetail();
  screen = name;
  modal.innerHTML = html;
  reconcileMasterArt(modal);
  if (!modal.open)modal.showModal();
  markReadyActions(modal, readyActions(character, ctx));
  modal.scrollTop = 0
}
function updateEnemyDialog(html) {
  const next=modal.cloneNode(false);next.innerHTML=html;patch(modal,next);
  reconcileMasterArt(modal);
  if(!modal.contains(document.activeElement)||document.activeElement?.disabled)modal.querySelector('[data-act="close"]')?.focus({preventScroll:true});
}
function close() {
  const enemySheet=screen==='masterEnemyDetail';
  if (modal.open)modal.close();
  screen = '';
  if(enemySheet)masterSkillUI.closeEnemyDetail();
}
modal.addEventListener('close', () => {
  if(modal.open)return;
  masterSkillUI.closeEnemyDetail();
  expansion.stopReplay();screen = '';
  if (report)showReport()
});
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
  if(character?.id!==r.c.id||r.recovered){skillEffects.reset();breakthroughEffects.reset();combatAudio.reset(r.c);}
  else if(ctx.readonly)combatAudio.reset(r.c);
  assistanceUI.onCharacterUpdate(character,r.c);
  if (character?.id !== r.c.id) {
    ctx.dao=newDaoScreen();ctx.trade=tradeScreen();ctx.selected.clear();ctx.ownerEquipment={};ctx.masterSkillOwner='character';ctx.masterSkillPage=0;delete ctx.masterRealm;ctx.masterCancel=true;
    ctx.enemy=null;
  }
  character = r.c;
  if (r.recovered)notify('Đã khôi phục nhân vật từ bản sao lưu hợp lệ.')
}
async function mutate(fn, offline = false) {
  if (!character)throw Error('Hãy chọn nhân vật trước.');
  if(ctx.readonly)throw new WriterConflict('lost',ctx.writerStatus);
  const id = character.id,now=Date.now(),audioCheckpoint=combatAudio.checkpoint(),audioElapsed=now-character.lastAt;
  const audioLive=page==='combat'&&!document.hidden&&!modal.open&&!ctx.paused&&sessionOpen()&&!offline&&!character.offlineRun;
  const r = await settleSlot(editSlot,id,now,offline,fn);
  const oldStage = character.stage;
  remember(r);lastPassiveSave=Date.now();
  if(offline||r.value.harvest||r.recovered){skillEffects.reset();breakthroughEffects.reset();}
  // The slot transaction has committed. Rendering, rejected drafts and raw
  // spectator reads never enter this observer; suppressed histories are lost.
  combatAudio.observe(character,{checkpoint:audioCheckpoint,elapsedMs:audioElapsed,live:audioLive&&!r.value.harvest&&!r.recovered&&!ctx.readonly&&page==='combat'&&!document.hidden&&!modal.open&&!ctx.paused&&sessionOpen()});
  if(ctx.slotInspection){ctx.slotInspection.revision=r.revision??ctx.slotInspection.revision;ctx.slotInspection.lastAt=character.lastAt;ctx.slotInspection.currentValid=true}
  if (oldStage !== character.stage) {
    const profile = app.querySelector('.profile small');
    if (profile)profile.textContent = STAGES[character.stage].name
  }
  if (r.value.harvest)report = r.value.harvest;
  return r.value.result
}
async function selectSlot(id,{takeover=false}={}) {
  if(character&&character.id!==id)await releaseWriter(character.id);
  ctx.slotInspection=null;ctx.readonly=false;
  let r,acquired=false;
  try{ctx.writerStatus=await acquireWriter(id,{takeover});acquired=true;r=await settleSlot(editSlot,id,Date.now(),true);issue='';}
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
  // Slot selection settles offline, including a takeover of this same slot.
  skillEffects.reset();
  breakthroughEffects.reset();
  combatAudio.reset(character);
  if(!ctx.readonly)setPref('active', id);
  report = r.value.harvest;
  render();
  showReport()
}
async function slotDialog() {
  slots = await listSlots();
  show(slotView(slots, character, expandedStorage()), 'slots')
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
  if(ctx.immortalGuide?.handle(command))return;
  if(await optimizationUI.handle(command))return;
  if(await phamGioiUI.handle(command))return;
  for(const controller of packageUIs)if(await controller.handle(command))return;
  if(command==='storageInspect'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    ctx.slotInspection=await inspectSlot(character.id);ctx.writerStatus=ctx.slotInspection.writer;refresh(true);notify('Đã kiểm tra bản chính, bản sao và quyền ghi.');return;
  }
  if(command==='storageTakeover'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    await selectSlot(character.id,{takeover:true});
    ctx.slotInspection=await inspectSlot(character.id);render();showReport();notify('Đã chuyển quyền điều khiển và nạp bản lưu mới nhất.');return;
  }
  if(command==='importConfirm'){
    if(!importPreview)throw Error('Hãy chọn lại tệp để xem trước.');
    const c=await (ctx.expandedImportPreview?importExpandedSave(importPreview):importSlot(importPreview));
    importPreview=null;ctx.expandedImportPreview=false;close();await selectSlot(c.id);goAfterSelection();notify('Đã nhập thành nhân vật riêng và giữ nguyên tệp gốc.');return;
  }
  if(command==='createExpansionCopy'||command==='restoreR22Copy'){
    if(!character)throw Error('Hãy chọn nhân vật trước.');
    const action=command==='createExpansionCopy'?copyToExpandedStorage:restoreR22AsNewSlot;
    try{await action(character.id);}
    catch(error){
      if(error.name==='ConstraintError')throw Error('Kho đích đã có ô nhân vật này. Mở kho đích để tiếp tục.');
      throw error;
    }
    notify(command==='createExpansionCopy'?'Đã xác minh bản sao R22 và tạo ô độc lập trong kho mở rộng.':'Đã tạo ô phục hồi độc lập trong kho R22.');
    return;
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
    ])+assistanceUI.compareSaveHtml(character,c)+'<div class="dialogactions">'+action('close','Giữ bản hiện tại')+action('recoverConfirm','Khôi phục bản đã xem','check','btn primary')+'</div>','recover-confirm');return;
  }
  if(command==='recoverConfirm'){
    if(ctx.readonly)throw new WriterConflict('lost',ctx.writerStatus);
    if(!recoveryPreview?.source||recoveryPreview.id!==character?.id)throw Error('Hãy mở lại danh sách bản lưu.');
    const r=await recoverSlot(character.id,{source:recoveryPreview.source,expectedRevision:recoveryPreview.revision});remember(r);combatAudio.reset(character);recoveryPreview=null;close();
    ctx.slotInspection=await inspectSlot(character.id);render();notify('Đã khôi phục. Bản vừa thay thế vẫn được bảo toàn.');return;
  }
  if(command==='signout'){
    if(character&&!ctx.readonly)await mutate();
    if(!navigator.onLine){notify('Tiến trình đã lưu. Cần kết nối mạng để đăng xuất ChatGPT.');return}
    if(character)await releaseWriter(character.id);
    showGate('leaving','Đã lưu tiến trình. Đang đăng xuất…');
    setPref('signed-out',crypto.randomUUID());
    const link=document.createElement('a');
    link.href='/signout-with-chatgpt?return_to=%2F';link.target='_top';
    document.body.append(link);link.click();link.remove();return;
  }
  if(await cultivationUI.handle(command))return;
  if(await daoUI.handle(command))return;
  if(await systemsUI.handle(command))return;
  if(await companionsUI.handle(command))return;
  if(await forgeUI.handle(command))return;
  if(await codexUI.handle(command))return;
  if(await expansion.handle(a,id))return;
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
    show(dialogHead('Đạo quán') + '<div class="listenmenu">' + Object.keys(navs).map(id => navItem(id,page)).join('') + '</div><div class="dialogactions">' + action('slots', 'Chọn nhân vật', 'user') + '</div>', 'menu');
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
    download(await portableSave(id), 'tu-tien-ban-goc.json');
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
    if(!ctx.readonly&&!['backups','recover-confirm'].includes(screen)){
      try{await mutate()}catch{notify('Đang xuất dữ liệu đã lưu gần nhất.');}
    }
    download(await portableSave(character.id),'tu-tien-'+character.name.replace(/[^\p{L}\p{N} -]/gu,'')+'-day-du.json');
    notify('Đã xuất bản chính, bản sao và lịch sử được bảo toàn.');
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
  if (a === 'fight' || a === 'fightWorld') {
    await mutate((c, t) => startBattle(c, id, t, false, undefined, {world:a==='fightWorld'}))
  }
  if(a==='retreat')await mutate(retreat);
  if (a === 'sell' || a === 'use') {
    await mutate((c, t) => useItem(c, id, a === 'sell', t));
    notify(a === 'sell'?'Đã bán vật phẩm.': 'Đã sử dụng vật phẩm.')
  }
  refresh();
  showReport()
}
function goAfterSelection() {
  combatAudio.reset(character);
  if (page !== 'overview') {
    page = 'overview';
    history.replaceState(null, '', '#overview')
  }
  render();
  window.scrollTo(0, 0);
  showReport()
}
document.addEventListener('click',e=>{if(uiAudio.handleClick(e))e.preventDefault();},true);
window.addEventListener('storage',e=>{try{if(e.key===null||e.key===accountPref(UI_AUDIO_PREF_KEY)||e.key===accountPref(R19_UI_AUDIO_PREF_KEY)||e.key===accountPref(COMBAT_AUDIO_PREF_KEY))uiAudio.syncPreference();}catch{}});
window.addEventListener('storage',e=>{
  if (sessionOpen() && (e.key === null || e.key === accountPref(READY_ACTION_PREF))) {
    updateReadyActionPreference(pref(READY_ACTION_PREF, 'true') !== 'false');
  }
});
document.addEventListener('click', e => {
  if(!sessionOpen())return;
  if(tradeUI.act(e))return;
  const b = e.target.closest('[data-nav],[data-act]');
  if (!b || b.disabled)return;
  if (b.dataset.nav) {
    go(b.dataset.nav);
    return
  }
  if (b.tagName === 'BUTTON')e.preventDefault();
  const command=b.dataset.act;
  const enemyCommand=masterSkillUI.prepare(command);
  if(enemyCommand){enqueueForCharacter(enemyCommand);return;}
  const globalAction=/^(close|theme|motion|more|slots|create|create-back|choose|import|raw|install|signout|changes|open-cult)(:|$)/.test(command);
  if(command==='masterQuickCancel'){ctx.masterCancel=true;notify('Sẽ dừng sau thao tác đang ghi.');return;}
  (globalAction?enqueue:enqueueForCharacter)(()=>doAct(command));
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  for(const controller of packageUIs)if(controller.formIds.includes(form.id)){
    let run;try{run=controller.submit(form)}catch(e){error(e);return}
    const button=form.querySelector('[type=submit]');if(button)button.disabled=true;
    enqueueForCharacter(async()=>{try{await run()}finally{if(button)button.disabled=false}});return;
  }
  if(phamGioiUI.formIds.includes(form.id)){
    let run;try{run=phamGioiUI.submit(form)}catch(e){error(e);return}
    const button=form.querySelector('[type=submit]');if(button)button.disabled=true;
    enqueueForCharacter(async()=>{try{await run()}finally{if(button)button.disabled=false}});return;
  }
  if(optimizationUI.formIds.includes(form.id)){
    let run;try{run=optimizationUI.submit(form)}catch(e){error(e);return}
    const button=form.querySelector('[type=submit]');
    if(button)button.disabled=true;
    enqueue(async()=>{try{await run()}finally{if(button)button.disabled=false}});return;
  }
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
        const c = await addSlot(initializeNewExpandedBag(createCharacter(data)));
        immortalGuide.created(c.id);
        await selectSlot(c.id);
        ctx.dao=newDaoScreen();lastPassiveSave=Date.now();
        setPref('active', c.id);
        issue = '';
        report = null;
        close();
        goAfterSelection();
        notify('Đã nhập đạo và bắt đầu tu luyện tại Thanh Vân Sơn.')
      } finally {
        submit.disabled = false
      }
    });
    return
  }
  if (form.id === 'difficultyform') {
    const d = collect(form, {custom: {...character.custom}});
    enqueueForCharacter(async() => {
      await mutate((c, t) => {
        if(c.battle)throw Error('Hãy kết thúc trận hiện tại trước khi đổi độ khó.');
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
  daoUI.input(e.target);codexUI.input(e.target);expansion.input(e.target);
  immortalGuide.input(e.target);
  if (e.target.name === 'name')e.target.setCustomValidity('')
});
document.addEventListener('change', e => {
  const input = e.target;
  if (input.hasAttribute('data-breakthrough-effect')) {
    if (!sessionOpen() || !['quality','balanced','off'].includes(input.value)) return;
    ctx.breakthroughEffect = input.value;
    setPref('breakthroughEffect', input.value);
    breakthroughEffects.dismiss();
    return;
  }
  if (input.hasAttribute('data-ready-action-pref')) {
    if (!sessionOpen()) return;
    setPref(READY_ACTION_PREF, String(input.checked));
    updateReadyActionPreference(input.checked);
    return;
  }
  if (input === fileInput||packageUIs.some(controller=>controller.change?.(input))||phamGioiUI.change(input)||optimizationUI.change(input)||tradeUI.change(input)||daoUI.change(input)||forgeUI.change(input)||expansion.change(input))return;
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
    enqueueForCharacter(async()=>{await mutate(c=>{c.breakPlan={...c.breakPlan,[key]:value}});refresh()});
    return
  }
  if (field === 'autoBreak' || field === 'threshold') {
    const value = field === 'threshold'?Number(input.value): input.checked;
    enqueueForCharacter(async() => {
      await mutate(c => {
        if(field==='autoBreak'&&value&&c.optimization?.automation.enabled&&c.optimization.automation.actions['AUTO-02'].enabled)throw Error('Thiên Cơ đang điều phối đột phá. Hãy tắt Tự đột phá trong Thiên Cơ trước.');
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
    const original=await f.text(),expanded=await parseExpandedSave(original),p=expanded?.preview??previewImport(original),c=p.character;
    importPreview=original;ctx.expandedImportPreview=!!expanded;
    show(dialogHead('Xem trước bản nhập','Tạo nhân vật riêng để bạn đối chiếu tiến trình.')+details([
      ['Đạo hiệu',esc(c.name)],['Cảnh giới',esc(STAGES[c.stage].name)+' · '+c.realmLevel],['Tu vi',qiN(c.qi)],['Linh thạch',formatN(c.stones)],
      ['Dữ liệu',String(p.fromVersion)+' → '+p.toVersion],['Nguồn đọc',p.recovered?'Bản sao hợp lệ trong tệp':p.source],['Dung lượng',Math.ceil(p.bytes/1024)+' KB']
    ])+'<div class="dialogactions">'+action('close','Để sau')+action('importConfirm','Nhập thành nhân vật riêng','check','btn primary')+'</div>','import-preview');
  })
});
let ticking = false;
function tick(offline = false) {
  if (!sessionOpen() || !character || ctx.readonly || ticking || document.hidden || ['backups','recover-confirm'].includes(screen))return;
  // A battle updates each second. Passive progress is committed every five seconds.
  // Every command and lifecycle checkpoint still settles immediately.
  if(!offline&&!character.battle&&!character.journey.farm.active&&Date.now()-lastPassiveSave<5000)return;
  ticking = true;
  enqueue(async() => {
    try {
      await mutate(null, offline);
      if (issue) {
        issue = '';
        if (!document.hidden) render()
      } else if (!document.hidden) refresh();
      if (!document.hidden) showReport()
    } catch (e) {
      issue = 'Tự lưu đang gián đoạn. ' + e.message;
      if (!document.hidden) render();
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
  if(document.hidden){uiAudio.stop();combatAudio.reset(character);}
  if(document.hidden)saveBeforeLeaving();
  else if(sessionOpen()&&character&&!ctx.readonly)enqueue(async()=>{await acquireWriter(character.id);ctx.writerStatus=await writerStatus(character.id);await mutate(null,true);refresh();showReport()});
});
window.addEventListener('pagehide',()=>{uiAudio.stop();combatAudio.reset(character);if(character&&!ctx.readonly)prepareWriterHandoff(character.id);saveBeforeLeaving()});
document.addEventListener('freeze',saveBeforeLeaving);
document.addEventListener('freeze',()=>{uiAudio.stop();combatAudio.reset(character);});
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
        if (worker.state === 'installed' && navigator.serviceWorker.controller)notify('Đã tải bản cập nhật. Mở lại game khi có mạng để áp dụng.');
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
  render();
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
  setInterval(() => tick(), 1000);
  setInterval(()=>{if(character&&!ctx.readonly&&!document.hidden&&sessionOpen())enqueue(async()=>{await renewWriter(character.id);ctx.writerStatus=await writerStatus(character.id)})},5000);
  setInterval(()=>{if(character&&ctx.readonly&&!document.hidden&&sessionOpen())enqueue(async()=>{const row=await rawSlot(character.id);remember({...selectCopy(row),value:{harvest:null}});ctx.writerStatus=await writerStatus(character.id);refresh()})},5000);
  setInterval(paintBattleLine, 100)
}
init().catch(e=>{issue='Không thể mở game. '+e.message;render()});
onStorageEvent(event=>{
  if(event.type==='versionchange'||event.type==='upgrade-blocked'||event.type==='writer-lost'&&event.id===character?.id){
    ctx.readonly=true;ctx.writerStatus={...(ctx.writerStatus||{}),mine:false};
    combatAudio.reset(character);
    issue=event.type==='versionchange'?'Một phiên bản game mới đã mở. Tải lại trang để tiếp tục với dữ liệu được giữ nguyên.':'Quyền ghi đã chuyển hoặc hết hạn. Thẻ này đang chỉ xem; có thể xuất dữ liệu hoặc tiếp quản.';
    render();
  }
});

window.addEventListener('resize',()=>assistanceUI.applyStyles(document));
document.addEventListener('keydown',event=>{
 if(!sessionOpen())return;
 const command=shortcutCommand(event,assistanceUI.view().preferences,{dialogOpen:modal.open,readonly:ctx.readonly||ctx.writerStatus?.active&&!ctx.writerStatus.mine});
 if(!command)return;event.preventDefault();
 enqueueForCharacter(()=>command==='pauseAll'?doAct('pg:pauseAll'):go(command.slice(4)));
});
