import {GOODS,GEAR} from '../game/items.js';
const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const itemIds=new Map(Object.values({...GEAR,...GOODS}).map(x=>[x.name,x.id]));
export const ranked=(name,q=0)=>'<span class="rank-label" data-rank="'+(Number.isInteger(q)?q:0)+'"'+(itemIds.has(name)?' data-lookup="'+itemIds.get(name)+'"':'')+'>'+escape(name)+'</span>';
const ranks=new Map(Object.values({...GEAR,...GOODS}).map(x=>[x.name,x.rarity??0]));
const pattern=new RegExp([...ranks.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
export function itemText(value){const s=String(value);let at=0,html='';for(const m of s.matchAll(pattern)){html+=escape(s.slice(at,m.index))+ranked(m[0],ranks.get(m[0]));at=m.index+m[0].length}return html+escape(s.slice(at));}

export function decorateItems(root){
 for(const node of root.querySelectorAll('[data-lookup]')){
  if(node.closest('button,a,select,[data-trade]'))continue;
  node.dataset.act='collectionItem:'+node.dataset.lookup;
  node.setAttribute('role','button');node.setAttribute('tabindex','0');
  node.setAttribute('aria-label','Xem thông tin và nguồn nhận '+node.textContent);
 }
}
