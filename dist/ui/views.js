// Synchronous compatibility facade for pure rendering tests and consumers.
// The application uses page-loader.js so unopened pages are not evaluated.
export {esc,action,link,automationPriorityNote,pill,meter,timeStr,duration,smallStat,details,options,customFields,dialogHead,guest} from './core.js';
export {navs,desc,pageHead,sidebar,topbar,mobileNav} from './core.js';
export {creator,originHint,traitHint,slotView} from './core.js';
import {guest} from './core.js';
import {navs,pageHead} from './core.js';
import {overview} from './overview-view.js';
import {character} from './character-view.js';
import {cultivation} from './cultivate-view.js';
import {realms} from './realm-view.js';
import {logs} from './log-view.js';
import {settings} from './settings-view.js';
import {forgeView,artifactsView,formationsView,resonanceView} from './expansion-views.js';
import {collectionView,questsView} from './collection-views.js';
import {companionView} from './companion-views.js';
import {tradeView,achievementTrades} from './trade-views.js';
import {daoView,daoAwards,statSources,advancedForm} from './dao-views.js';
import {daoHeader} from './overview-sections.js';
import {worldView,shopView,combatView,achievementView} from './adventure-views.js';
import {bagView} from './bag-view.js';
import {OPT_PAGES,optimizationPage,cultivationInsights,combatInsights,storageHealthPanel} from './optimization-views.js';
import {readOnlyBanner} from './core.js';

export function content(page, c, ctx) {
  if(OPT_PAGES.includes(page))return pageHead(page,c)+(c?optimizationPage(page,c,ctx):guest(navs[page][0],'Chọn nhân vật để tiếp tục hành trình.',navs[page][1]));
  const readOnly=c?readOnlyBanner(ctx):'';
  if(page==='dao')return pageHead(page,c)+readOnly+daoView(c,ctx);
  const newPages={professions:(c,ctx)=>tradeView(c,ctx),market:(c,ctx)=>tradeView(c,ctx,true),combat:(c,ctx)=>combatView(c,ctx)+combatInsights(c),bag:bagView,world:worldView,equipment:forgeView,artifacts:artifactsView,formations:formationsView,companions:companionView,codex:collectionView,quests:questsView,resonance:resonanceView,shop:shopView,achievements:achievementView};
  if(newPages[page])return pageHead(page,c)+readOnly+(c||page==='world'?newPages[page](c,ctx)+(page==='achievements'?daoAwards(c)+achievementTrades(c):''):guest(navs[page][0], 'Tạo hoặc chọn nhân vật để sử dụng '+navs[page][0].toLocaleLowerCase('vi')+'.',navs[page][1]));
  const v = {overview, character, cultivate: cultivation,realms, log: logs, settings};
  return pageHead(page, c) + readOnly + v[page](c, ctx) + (page==='cultivate'&&c?cultivationInsights(c):page==='settings'&&c?storageHealthPanel(c,ctx):'') + (page==='character'&&c?daoHeader(c)+statSources(c):page==='settings'&&c?.difficulty==='custom'?advancedForm(c):'')
}
