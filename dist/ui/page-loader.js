// Load only the screen the player opens. Factories become visible atomically;
// the synchronous views.js facade remains available to deterministic tests.
import {navs,pageHead} from './shell.js';
import {guest} from './helpers.js';
import {readOnlyBanner} from './ownership-view.js';

const loaded=new Map(),pending=new Map();
const optPages=new Set(['automation','domicile','journal','encounters','tower']);
const characterRequired=new Set(['professions','market','combat','bag','equipment','artifacts','formations','companions','codex','quests','resonance','shop','achievements']);
const loaders={
  overview:()=>import('./overview-view.js').then(module=>module.overview),
  log:()=>import('./log-view.js').then(module=>module.logs),
  realms:()=>import('./realm-view.js').then(module=>module.realms),
  character:async()=>{
    const [player,dao,summary]=await Promise.all([import('./character-view.js'),import('./dao-views.js'),import('./overview-sections.js')]);
    return (c,ctx)=>player.character(c,ctx)+(c?summary.daoHeader(c)+dao.statSources(c):'');
  },
  cultivate:async()=>{
    const [player,optimization]=await Promise.all([import('./cultivate-view.js'),import('./optimization-views.js')]);
    return (c,ctx)=>player.cultivation(c,ctx)+(c?optimization.cultivationInsights(c):'');
  },
  settings:async()=>{
    const [settings,optimization,dao]=await Promise.all([import('./settings-view.js'),import('./optimization-views.js'),import('./dao-views.js')]);
    return (c,ctx)=>settings.settings(c,ctx)+(c?optimization.storageHealthPanel(c,ctx):'')+(c?.difficulty==='custom'?dao.advancedForm(c):'');
  },
  dao:()=>import('./dao-views.js').then(module=>module.daoView),
  professions:()=>import('./trade-views.js').then(module=>module.tradeView),
  market:()=>import('./trade-views.js').then(module=>(c,ctx)=>module.tradeView(c,ctx,true)),
  combat:async()=>{
    const [adventure,optimization]=await Promise.all([import('./adventure-views.js'),import('./optimization-views.js')]);
    return (c,ctx)=>adventure.combatView(c,ctx)+optimization.combatInsights(c);
  },
  bag:()=>import('./bag-view.js').then(module=>module.bagView),
  world:()=>import('./adventure-views.js').then(module=>module.worldView),
  equipment:()=>import('./expansion-views.js').then(module=>module.forgeView),
  artifacts:()=>import('./expansion-views.js').then(module=>module.artifactsView),
  formations:()=>import('./expansion-views.js').then(module=>module.formationsView),
  resonance:()=>import('./expansion-views.js').then(module=>module.resonanceView),
  companions:()=>import('./companion-views.js').then(module=>module.companionView),
  codex:()=>import('./collection-views.js').then(module=>module.collectionView),
  quests:()=>import('./collection-views.js').then(module=>module.questsView),
  shop:()=>import('./adventure-views.js').then(module=>module.shopView),
  achievements:async()=>{
    const [adventure,dao,trade]=await Promise.all([import('./adventure-views.js'),import('./dao-views.js'),import('./trade-views.js')]);
    return c=>adventure.achievementView(c)+dao.daoAwards(c)+trade.achievementTrades(c);
  }
};
for(const page of optPages)loaders[page]=()=>import('./optimization-views.js').then(module=>(c,ctx)=>module.optimizationPage(page,c,ctx));

export function isPageReady(page) {return loaded.has(page)}
export async function ensurePage(page) {
  if(!Object.hasOwn(loaders,page))throw Error('Trang không tồn tại.');
  if(loaded.has(page))return loaded.get(page);
  if(!pending.has(page)){
    const promise=loaders[page]().then(factory=>{
      if(typeof factory!=='function')throw Error('Không thể mở trang '+page+'.');
      loaded.set(page,factory);pending.delete(page);return factory;
    }).catch(error=>{pending.delete(page);throw error});
    pending.set(page,promise);
  }
  return pending.get(page);
}
export function renderPage(page,c,ctx) {
  const factory=loaded.get(page);
  if(!factory)throw Error('Trang chưa sẵn sàng. Hãy chờ tải xong trước khi hiển thị.');
  const heading=pageHead(page,c);
  if(optPages.has(page))return heading+(c?factory(c,ctx):guest(navs[page][0],'Chọn nhân vật để tiếp tục hành trình.',navs[page][1]));
  const readOnly=c?readOnlyBanner(ctx):'';
  if(characterRequired.has(page)&&!c)return heading+readOnly+guest(navs[page][0],'Tạo hoặc chọn nhân vật để sử dụng '+navs[page][0].toLocaleLowerCase('vi')+'.',navs[page][1]);
  return heading+readOnly+factory(c,ctx);
}
