import {ITEM_ASSETS} from './item-asset-map.js';
import {renderArt,artSize} from './art.js';
import {ico} from './icons.js';
const roots=new WeakSet();
const safeGlyph=icon=>typeof icon==='string'&&/^[A-Za-z][A-Za-z0-9]*$/.test(icon)&&!Object.hasOwn(Object.prototype,icon)?icon:'sparkle';
export function itemAsset(id){
 if(typeof id!=='string'||!(/^[A-Za-z0-9_-]+$/.test(id))||!Object.hasOwn(ITEM_ASSETS,id))return null;
 const src=ITEM_ASSETS[id];return src===`./assets/items/${id}.svg`?src:null;
}
const image=src=>`<img class="item-art-image" src="${src}" width="64" height="64" alt="" decoding="async" draggable="false">`;
export function renderItemArt(id,fallbackIcon='sparkle',rarity=0,size=44,badge=''){
 const edge=artSize(size), fallback=renderArt(fallbackIcon,rarity,edge,badge),src=itemAsset(id);
 return src?`<div class="item-art" data-item-art="${id}" aria-hidden="true" style="width:${edge}px;height:${edge}px">${fallback}${image(src)}</div>`:fallback;
}
export function renderItemGlyph(id,fallbackIcon='sparkle',size=28,oldSize=19){
 const edge=artSize(size),fallback=ico(safeGlyph(fallbackIcon),artSize(oldSize)),src=itemAsset(id);
 return src?`<span class="item-art item-art-inline" data-item-art="${id}" aria-hidden="true" style="width:${edge}px;height:${edge}px"><span class="item-art-fallback">${fallback}</span>${image(src)}</span>`:fallback;
}
export function bagItemId(c,row,gearByUid){
 // Gear instance UID must never be interpreted as a template path. Stack grades/marks stay in row.key.
 if(row?.type==='gear'||row?.type==='relic')return gearByUid?gearByUid.get(row.id):c?.journey?.gear?.find(g=>g.uid===row.id)?.base;
 return row?.id;
}
export function renderCodexArt(category,entry,icon,rarity,size,badge=''){
 return category==='gear'||category==='goods'?renderItemArt(entry?.id,icon,rarity,size,badge):renderArt(icon,rarity,size,badge);
}
export function settleItemArt(img,loaded){
 if(!img?.matches?.('img.item-art-image'))return;
 const frame=img.parentElement;if(!frame?.matches?.('.item-art'))return;
 // Require completed, nonzero actual image. Old success flags must not survive a new source or load error.
 if(loaded&&img.complete&&img.naturalWidth>0)frame.dataset.imageReady='true';else delete frame.dataset.imageReady;
}
export function reconcileItemArt(root){
 for(const img of root?.querySelectorAll?.('img.item-art-image')||[])settleItemArt(img,img.complete&&img.naturalWidth>0);
}
export function installItemArtFallback(root){
 if(!root?.addEventListener||roots.has(root))return;
 root.addEventListener('load',ev=>settleItemArt(ev.target,true),true);
 root.addEventListener('error',ev=>settleItemArt(ev.target,false),true);
 roots.add(root);reconcileItemArt(root);
}
if(typeof document!=='undefined')installItemArtFallback(document);
