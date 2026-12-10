import {GOODS,GEAR} from '../game/items.js';
const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const names=new Map(Object.values({...GEAR,...GOODS}).map(x=>[x.name,x]));
export const ranked=(name,q=0)=>'<span class="rank-label" data-rank="'+(Number.isInteger(q)?q:0)+'"'+(names.has(name)?' data-lookup="'+names.get(name).id+'"':'')+'>'+escape(name)+'</span>';
// Match the longest literal name at each position, as the former ordered
// global regexp did, without retaining a compiled alternation for every item.
const firstLetters=new Map();
for(const name of [...names.keys()].sort((a,b)=>b.length-a.length)){
 const first=name[0];let list=firstLetters.get(first);
 if(!list)firstLetters.set(first,list=[]);
 list.push(name);
}
export function itemText(value){
 const s=String(value);let at=0,html='',i=0;
 while(i<s.length){
  const list=firstLetters.get(s[i]);let name;
  if(list)for(const candidate of list)if(s.startsWith(candidate,i)){name=candidate;break}
  if(name){html+=escape(s.slice(at,i))+ranked(name,names.get(name).rarity??0);i+=name.length;at=i}else i++;
 }
 return html+escape(s.slice(at));
}

export function decorateItems(root){
 for(const node of root.querySelectorAll('[data-lookup]')){
  if(node.closest('button,a,select,[data-trade]'))continue;
  node.dataset.act='collectionItem:'+node.dataset.lookup;
  node.setAttribute('role','button');node.setAttribute('tabindex','0');
  node.setAttribute('aria-label','Xem thông tin và nguồn nhận '+node.textContent);
 }
}
