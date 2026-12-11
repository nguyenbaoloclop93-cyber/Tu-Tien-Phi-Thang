import {describeItem,itemSources,CODEX_CATEGORIES} from '../game/expansion/sources.js';
import {claimDiscovery,claimCodexMilestone,researchEntry,syncCollections} from '../game/expansion/codex.js';
import {claimQuest,claimPermanentQuest} from '../game/expansion/quests.js';
import {visit} from '../game/combat.js';
import {collectionItemView} from './collection-views.js';
const routes=new Set(['overview','cultivate','combat','world','bag','equipment','professions','market','shop','dao','codex','quests','artifacts','formations','companions','resonance']);
export function collectionControls(api){
 const {get,ctx,show,close,mutate,refresh,go,notify}=api;
 ctx.collection??={category:'all',search:'',page:1,questKind:'daily'};
 const open=id=>show(collectionItemView(get(),id),'collection-item');
 async function handle(a,id=''){
  if(!a.startsWith('collection'))return false;
  const c=get();if(!c)return true;
  if(a==='collectionItem'){open(decodeURIComponent(id));return true}
  if(a==='collectionPage'){ctx.collection.page=Math.max(1,Math.trunc(Number(id))||1);refresh();return true}
  if(a==='collectionQuestTab'){if(!['daily','weekly','story','achievement'].includes(id))throw Error('Mục nhiệm vụ không hợp lệ.');ctx.collection.questKind=id;refresh();return true}
  if(a==='collectionGo'){if(!routes.has(id))throw Error('Điểm đến không hợp lệ.');close();go(id);return true}
  if(a==='collectionTrack'){
   const key=describeItem(c,decodeURIComponent(id))?.key;if(!key)throw Error('Vật phẩm không tồn tại.');
   await mutate(v=>{v.expansion.tracked=key});refresh();notify('Đã theo dõi nguồn của '+describeItem(get(),key).name+'.');open(key);return true;
  }
  if(a==='collectionClaim'||a==='collectionResearch'){
   const key=decodeURIComponent(id);await mutate((v,t)=>{syncCollections(v,t);return a==='collectionClaim'?claimDiscovery(v,key):researchEntry(v,key)});refresh();open(key);return true;
  }
  if(a==='collectionMilestone'){await mutate((v,t)=>{syncCollections(v,t);return claimCodexMilestone(v,Number(id))});refresh();notify('Đã nhận phần thưởng sưu tầm.');return true}
  if(a==='collectionQuest'){
   const [kind,key,period]=id.split('~');
   await mutate((v,t)=>['daily','weekly'].includes(kind)?claimQuest(v,kind,key,Number(period),t):claimPermanentQuest(v,kind,key));
   refresh();notify('Đã nhận và lưu phần thưởng nhiệm vụ.');return true;
  }
  if(a==='collectionSource'){
   const [encoded,sourceId]=id.split('~'),key=decodeURIComponent(encoded),source=itemSources(c,key).find(x=>x.id===decodeURIComponent(sourceId||''));
   if(!source||!source.available)throw Error(source?.reason||'Nguồn chưa mở hoặc không còn tồn tại.');
   if(source.area&&source.area!==c.journey.area)await mutate((v,t)=>visit(v,source.area,t));
   if(source.kind==='enemy')ctx.enemy=source.enemy;
   if(source.kind==='recipe'){ctx.trade.tab='craft';ctx.trade.recipe=source.recipe;ctx.trade.job=source.job;}
   if(source.kind==='gather')ctx.trade.tab='gather';
   if(source.kind==='appraise')ctx.trade.tab='mystic';
   if(source.kind==='artisan')ctx.trade.tab='smith';
   if(source.kind==='market'){ctx.trade.market='trade';ctx.trade.guild=source.guild;ctx.trade.item=source.item;}
   if(source.kind==='dao')ctx.dao.tab=source.tab;
   if(source.kind==='shop')ctx.storeCat=describeItem(c,key)?.kind==='gear'?'gear':describeItem(c,key)?.data.category||'pill';
   if(['beast','puppet'].includes(source.kind)){ctx.companionKind=source.kind;ctx.companionId=source.item;ctx.collection.subject=source.item}
   if(['artifact','formation','synergy'].includes(source.kind))ctx.collection.subject=source.item;
   close();go(source.route);return true;
  }
  return false;
 }
 function change(el){
  if(el.dataset.collection==='category'){
   const v=el.value;if(v!=='all'&&!Object.hasOwn(CODEX_CATEGORIES,v))throw Error('Nhóm đồ giám không hợp lệ.');
   ctx.collection.category=v;ctx.collection.page=1;refresh();return true;
  }
  return false;
 }
 function input(el){
  if(el.dataset.collection!=='search')return false;
  ctx.collection.search=el.value.slice(0,100);ctx.collection.page=1;refresh();return true;
 }
 return {handle,change,input};
}

