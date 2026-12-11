// Presentation of dialogue already recorded by talkToNpc. Reading this module
// never initializes campaign state or writes a seen marker or preference.
import {NPCS} from '../game/site-master/campaign-catalog.js';
import {AREAS} from '../game/world.js';
import {REALMS} from '../game/data.js';
import {masterArtThumb} from './master-art.js';

export const NPC_NOTEBOOK_PAGE_SIZE=12;
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function seenNpcEntries(c){
 const seen=c?.missions?.campaign?.npcs;
 if(!seen||typeof seen!=='object'||Array.isArray(seen))return [];
 return NPCS.filter(n=>Object.hasOwn(seen,n.id)&&seen[n.id]===true).map(n=>({
  id:n.id,name:n.nameVi,title:n.title,realm:n.realm,areaId:n.areaId,
  areaName:AREAS[n.areaId].name,dialogue:[...n.dialogue]
 })).sort((a,b)=>a.realm-b.realm);
}

export function npcNotebookSnapshot(c,ctx={}){
 const entries=seenNpcEntries(c),realms=[...new Set(entries.map(n=>n.realm))];
 const saved=ctx.npcNotebook?.characterId===c?.id?ctx.npcNotebook:null;
 const realm=Number.isInteger(saved?.realm)&&realms.includes(saved.realm)?saved.realm:'all';
 const filtered=realm==='all'?entries:entries.filter(n=>n.realm===realm);
 const pages=Math.max(1,Math.ceil(filtered.length/NPC_NOTEBOOK_PAGE_SIZE));
 const page=Number.isSafeInteger(saved?.page)?Math.max(0,Math.min(pages-1,saved.page)):0;
 return {total:entries.length,realms,realm,page,pages,filteredCount:filtered.length,rows:filtered.slice(page*NPC_NOTEBOOK_PAGE_SIZE,(page+1)*NPC_NOTEBOOK_PAGE_SIZE)};
}

const command=(c,action,value)=>action+':'+encodeURIComponent(c.id)+':'+value;
const button=(c,action,value,label,disabled=false,pressed)=>'<button class="btn secondary" data-act="'+esc(command(c,action,value))+'"'+(disabled?' disabled':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+esc(label)+'</button>';

export function npcNotebookView(c,ctx={}){
 if(!c)return '';
 const view=npcNotebookSnapshot(c,ctx);
 const heading='<details class="spaced" data-npc-notebook><summary>Sổ tay nhân vật · '+view.total+' người đã trò chuyện</summary>';
 if(!view.total)return heading+'<p class="muted">Chưa ghi lại cuộc trò chuyện nào. Những người bạn đã trò chuyện sẽ xuất hiện ở đây.</p></details>';
 const filters=button(c,'campaignNotebookRealm','all','Tất cả',view.realm==='all',view.realm==='all')+view.realms.map(realm=>button(c,'campaignNotebookRealm',realm,REALMS[realm],view.realm===realm,view.realm===realm)).join('');
 const cards=view.rows.map(n=>{
  return '<article class="panel" data-notebook-npc="'+esc(n.id)+'" style="overflow-wrap:anywhere"><div class="master-npc-card">'+masterArtThumb('npc',n.id,64)+'<div><small>'+esc(n.title)+'</small><h3>'+esc(n.name)+'</h3><p class="muted">'+esc(n.areaName)+' · '+esc(REALMS[n.realm])+'</p></div></div>'+
   '<details class="spaced"><summary>Lời trò chuyện</summary>'+n.dialogue.map(line=>'<p>'+esc(line)+'</p>').join('')+'</details></article>';
 }).join('');
 return heading+'<div class="master-filter" aria-label="Lọc sổ tay theo cảnh giới">'+filters+'</div><div class="master-owner-grid">'+cards+'</div>'+
  '<div class="master-filter" aria-label="Chuyển trang sổ tay">'+button(c,'campaignNotebookPage','previous','Trang trước',view.page===0)+'<span role="status">Trang '+(view.page+1)+' / '+view.pages+' · '+view.filteredCount+' người</span>'+button(c,'campaignNotebookPage','next','Trang sau',view.page===view.pages-1)+'</div></details>';
}

// The character token rejects a button left in the DOM after switching slots.
// Only ephemeral view context is changed, so this also works in read-only tabs.
export function handleNpcNotebookCommand(value,{character:c,ctx,refresh}){
 const [action,owner,choice,...extra]=value.split(':');
 if(action!=='campaignNotebookRealm'&&action!=='campaignNotebookPage')return false;
 if(!c?.id||owner!==encodeURIComponent(c.id)||extra.length||choice===undefined)throw Error('Sổ tay của nhân vật đã thay đổi. Hãy mở lại.');
 const view=npcNotebookSnapshot(c,ctx);
 let realm=view.realm,page=view.page;
 if(action==='campaignNotebookRealm'){
  realm=choice==='all'?'all':Number(choice);
  if(realm!=='all'&&(!Number.isInteger(realm)||String(realm)!==choice||!view.realms.includes(realm)))throw Error('Cảnh giới chưa có trong sổ tay.');
  page=0;
 }else{
  if(choice!=='previous'&&choice!=='next')throw Error('Trang sổ tay không hợp lệ.');
  page+=choice==='next'?1:-1;
  if(page<0||page>=view.pages)throw Error('Trang sổ tay không hợp lệ.');
 }
 ctx.npcNotebook={characterId:c.id,realm,page};refresh();return true;
}

export function npcNotebookControls({get,ctx,refresh}){
 return {formIds:[],async handle(command){return handleNpcNotebookCommand(command,{character:get(),ctx,refresh});}};
}
