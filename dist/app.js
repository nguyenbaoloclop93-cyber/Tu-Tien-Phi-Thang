import {reconcileItemArt} from './ui/item-art.js';
import {masterControls} from './ui/master-views.js';
import {acquireWriter,releaseWriter,onStorageEvent,prepareWriterHandoff,WriterConflict,previewImport,importSlot} from './game/storage.js';
import {reconcileStory} from './game/master/story.js';
import {settleSlot} from './game/settle.js';
import {playbackRate} from './game/turns.js';
import {bagDefaults} from './game/bag.js';
import {tradeScreen} from './ui/trade-views.js';
import {tradeControls} from './ui/trade-actions.js';
import {sessionOpen,showGate} from './session.js';
import {daoControls,newDaoScreen} from './ui/dao-actions.js';
import {systemsControls} from './ui/systems-actions.js';
import {companionsControls} from './ui/companions-views.js';
import {forgeControls} from './ui/forge-views.js';
import {codexControls} from './ui/codex-views.js';
import {adventureControls} from './ui/adventure-actions.js';
import {retreat} from './game/combat.js';
import {VERSION, STAGES, AVATARS, ORIGINS, DIFFICULTIES, CUSTOM, MONSTERS, qiN, formatN} from './game/data.js';
import {createCharacter, advance, breakthrough, startBattle, setTraining, useItem, log} from './game/engine.js';
import {readSave, listSlots, addSlot, editSlot, rawSlot, pref, setPref, importCopy} from './game/storage.js';
import {ico} from './ui/icons.js';
import {navs, esc, sidebar, topbar, mobileNav, content, creator, originHint, traitHint, customFields, dialogHead, action, slotView, details, duration} from './ui/views.js';
const app = document.querySelector('#app'), modal = document.querySelector('#modal'), toast = document.querySelector('#toast'), fileInput = document.querySelector('#import-file');
function loadBagPrefs(){try{const value=JSON.parse(pref('bag041','{}'));return Object.fromEntries(Object.keys(bagDefaults).filter(k=>typeof value?.[k]==='string').map(k=>[k,value[k]]))}catch{return {}}}
const ctx = {
  dao:newDaoScreen(),...bagDefaults,...loadBagPrefs(),selected:new Set(),speed:Number(pref('speed', '1')) || 1,paused:false,storeCat:'pill',enemy:null,
  light: pref('theme') === 'light',
  motion: pref('motion') === 'true',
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
let pendingImport=null;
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
const masterUI=masterControls({get:()=>character,mutate,refresh,show,close,notify,enqueue});
const tradeUI=tradeControls({ctx,get:()=>character,show,close,mutate,refresh,notify,enqueue});
const daoUI=daoControls({ctx,get:()=>character,show,close,mutate,refresh,go,notify,enqueue});
const systemsUI=systemsControls({ctx,mutate,refresh,notify});
const companionsUI=companionsControls({ctx,mutate,refresh,notify});
const forgeUI=forgeControls({ctx,get:()=>character,mutate,refresh,notify});
const codexUI=codexControls({ctx,get:()=>character,show,close,mutate,refresh,notify});
const expansion=adventureControls({ctx,get:()=>character,show,close,mutate,render,refresh,go,notify,download,enqueue});
function route() {
  const id = location.hash.slice(1);
  return Object.hasOwn(navs, id)?id: 'overview'
}
function stylePrefs() {
  document.documentElement.dataset.theme = ctx.light?'light': 'dark';
  document.documentElement.classList.toggle('no-motion', ctx.motion)
}
function notify(msg) {
  toast.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.textContent = '', 4200)
}
function error(e) {
  if(e instanceof WriterConflict&&character){issue=e.message;show(dialogHead('Quyền lưu đã thay đổi')+'<p>'+esc(e.message)+'</p>'+action('takeover:'+character.id,'Tiếp tục ở thẻ này','play','btn primary')+action('export','Xuất JSON','download'),'writer');return;}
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
  app.innerHTML = sidebar(page, character) + '<div class="frame">' + topbar(page, character, ctx.light) + (issue?'<div role="alert" class="storageissue">' + esc(issue) + '</div>': '') + '<main id="main" tabindex="-1">' + content(page, character, ctx) + '</main></div>' + mobileNav(page);
  reconcileItemArt(app);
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
function refresh() {
  if (!document.querySelector('main'))return render();
  if (page === 'settings')return;
  const next = document.createElement('main');
  next.id = 'main';
  next.tabIndex = -1;
  next.innerHTML = content(page, character, ctx);
  patch(document.querySelector('main'), next);
  reconcileItemArt(document.querySelector('main'))
}
function go(id) {
  if (!Object.hasOwn(navs, id))return;
  close();
  if (location.hash !== '#' + id)location.hash = id;else {
    page = id;
    render();
    window.scrollTo(0, 0)
  }
}
window.addEventListener('hashchange', () => {
  page = route();
  close();
  render();
  window.scrollTo(0, 0)
});
function show(html, name) {
  screen = name;
  modal.innerHTML = html;
  reconcileItemArt(modal);
  if (!modal.open)modal.showModal();
  modal.scrollTop = 0
}
function close() {
  pendingImport=null;
  if (modal.open)modal.close();
  screen = ''
}
modal.addEventListener('close', () => {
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
  if (character?.id !== r.c.id) {
    ctx.dao=newDaoScreen();ctx.trade=tradeScreen();ctx.selected.clear();
    ctx.enemy=null;
  } else if(!r.value?.harvest && !document.hidden) {
    const prev=character.logs[0], events=[];
    for(const item of r.c.logs) {
      if(prev && item.at===prev.at && item.text===prev.text)break;
      if(/^(Nhận trang bị hiếm|Thắng |Đã mở |Sinh mệnh dưới|Túi trang bị đã đầy|Dừng săn|Đột phá thành công|Hoàn thành thám hiểm)/.test(item.text) &&
        (!item.text.startsWith('Thắng ') || item.type==='boss'))events.push(item.text);
    }
    if(events.length)notify(events.slice(0,3).join(' '));
  }
  character = r.c;
  if (r.recovered)notify('Đã khôi phục nhân vật từ bản sao lưu hợp lệ.')
}
async function mutate(fn, offline = false) {
  if (!character)throw Error('Hãy chọn nhân vật trước.');
  const id = character.id;
  const r = await settleSlot(editSlot,id,Date.now(),offline,fn);
  const oldStage = character.stage;
  remember(r);
  if (oldStage !== character.stage) {
    const profile = app.querySelector('.profile small');
    if (profile)profile.textContent = STAGES[character.stage].name
  }
  if (r.value.harvest)report = r.value.harvest;
  return r.value.result
}
async function selectSlot(id, takeover=false) {
  if(character?.id&&character.id!==id)await releaseWriter(character.id);
  await acquireWriter(id,{takeover});
  const r = await settleSlot(editSlot,id,Date.now(),true,c=>reconcileStory(c));
  remember(r);
  setPref('active', id);
  issue = '';
  report = r.value.harvest;
  render();
  showReport()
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
  if(command==='signout'){
    if(character)await mutate();
    if(!navigator.onLine){notify('Tiến trình đã lưu. Cần kết nối mạng để đăng xuất ChatGPT.');return}
    showGate('leaving','Đã lưu tiến trình. Đang đăng xuất…');
    setPref('signed-out',crypto.randomUUID());
    const link=document.createElement('a');
    link.href='/signout-with-chatgpt?return_to=%2F';link.target='_top';
    document.body.append(link);link.click();link.remove();return;
  }
  if(await masterUI.handle(command))return;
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
  if(a==='takeover'){close();await selectSlot(id,true);return;}
  if (a === 'choose') {
    close();
    try{await selectSlot(id);goAfterSelection();}catch(e){if(e instanceof WriterConflict){show(dialogHead('Nhân vật đang ở thẻ khác')+'<p>'+esc(e.message)+'</p>'+action('takeover:'+id,'Tiếp tục ở thẻ này','play','btn primary')+action('raw:'+id,'Xuất bản gốc','download'),'writer');return;}throw e;}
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
  if(a==='import-confirm'){
    const raw=pendingImport;if(!raw)throw Error('Bản xem trước đã đóng. Hãy chọn lại tệp.');
    pendingImport=null;
    const imported=await importSlot(raw);
    close();await selectSlot(imported.id);goAfterSelection();
    notify('Đã nhập thành một ô nhân vật mới và giữ bản gốc.');return;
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
    let snapshot = character;
    try {
      await mutate();
      snapshot = character
    } catch {
      // Export must remain possible when the browser refuses new writes.
      notify('Đang xuất bản lưu gần nhất còn đọc được.');
    }
    download(snapshot, 'tu-tien-' + snapshot.name.replace(/[^\p{L}\p{N} -]/gu, '') + '.json');
    notify('Đã xuất bản lưu JSON.');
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
  if (a === 'break') {
    const ok = await mutate(breakthrough);
    notify(ok?'Đột phá thành công!': 'Đột phá thất bại. Tỷ lệ lần sau đã tăng.')
  }
  if (a === 'fight') {
    await mutate((c, t) => startBattle(c, id, t))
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
document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  if(masterUI.submit(form))return;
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
        const created = createCharacter(data);
        reconcileStory(created, created.lastAt);
        const c = await addSlot(created);
        await acquireWriter(c.id);
        ctx.dao=newDaoScreen();character = c;
        setPref('active', c.id);
        issue = '';
        report = null;
        close();
        goAfterSelection();
        notify('Đã nhập đạo và bắt đầu tu luyện tại Thanh Vân Thôn.')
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
  daoUI.input(e.target);codexUI.input(e.target);expansion.input(e.target);
  if (e.target.name === 'name')e.target.setCustomValidity('')
});
document.addEventListener('change', e => {
  const input = e.target;
  if (input === fileInput||tradeUI.change(input)||daoUI.change(input)||forgeUI.change(input)||expansion.change(input))return;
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
    if (f.size > 4000000)throw Error('Tệp quá lớn. Giới hạn nhập là 4 MB.');
    const raw=await f.text(),preview=previewImport(raw),c=preview.character;
    pendingImport=raw;
    show(dialogHead('Xem trước bản lưu')+details([
      ['Nhân vật',esc(c.name)],['Cảnh giới',esc(STAGES[c.stage].name)],
      ['Tu vi',qiN(c.qi)],['Linh thạch',formatN(c.stones)],
      ['Dữ liệu',preview.recovered?'Dùng bản dự phòng còn đọc được':preview.migrated?'Cập nhật định dạng và giữ nguyên bản gốc':'Đã tương thích']
    ])+'<p>Tạo một ô nhân vật mới. Các nhân vật hiện có được giữ nguyên.</p><div class="dialogactions">'+action('import-confirm','Nhập nhân vật','upload','btn primary')+action('close','Hủy')+'</div>','importPreview');
  })
});
let ticking = false;
function tick(offline = false) {
  if (!sessionOpen() || !character || ticking || issue.startsWith('Nhân vật đang') || issue.startsWith('Quyền ghi'))return;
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
  if(!character||checkpoint||document.documentElement.dataset.gate==='signin')return;
  prepareWriterHandoff(character.id);
  checkpoint=enqueue(()=>mutate()).finally(()=>{checkpoint=null});
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)saveBeforeLeaving();else if(sessionOpen())tick(false);
});
window.addEventListener('pagehide',saveBeforeLeaving);
document.addEventListener('freeze',saveBeforeLeaving);
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  ctx.install = e;
  if (page === 'settings')render()
});
onStorageEvent(e=>{if(['writer-lost','versionchange'].includes(e.type)&&(!e.id||e.id===character?.id)){issue=e.message||'Quyền ghi đã chuyển sang thẻ khác. Hãy chọn lại nhân vật để tiếp tục.';if(!document.hidden)render();}});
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
  render();
  offlineSetup();
  try {
    slots = await listSlots();
    const last = pref('active');
    if (last && slots.some(s => s.id === last && !s.error))await selectSlot(last);else if (slots.length)await slotDialog()
  } catch (e) {
    issue = 'Không thể mở bản lưu. ' + e.message;
    render()
  }
  setInterval(() => tick(), 1000);
  setInterval(paintBattleLine, 100)
}
init();
