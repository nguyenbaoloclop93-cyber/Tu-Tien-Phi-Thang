// Pure presentation registry: importing this module never initializes gameplay state.
import {ico} from './icons.js';
import {MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS} from './master-art-data.js';
import {ITEM_ASSETS} from './item-asset-map.js';
import {NPC_PORTRAITS} from './npc-portrait-map.js';
import {ENEMY_PORTRAITS} from './enemy-portrait-map.js';
import {AREA_ILLUSTRATIONS} from './area-art-map.js';
export {MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS};
export function artForMaster(kind,id){
 if(['gear','good','pill','cultivationPill'].includes(kind))kind='item';
 if(typeof kind!=='string'||typeof id!=='string'||!Object.hasOwn(MASTER_ASSET_BINDINGS,kind)||!Object.hasOwn(MASTER_ASSET_BINDINGS[kind],id))return null;
 const descriptor=MASTER_ASSET_DESCRIPTORS[MASTER_ASSET_BINDINGS[kind][id]];
 const path=kind==='item'&&Object.hasOwn(ITEM_ASSETS,id)?ITEM_ASSETS[id]:null;
 // Retain the established shared descriptor as fallback and provenance. The
 // exact illustration is presentation data; catalog/save IDs do not change.
 const preferredImage=path===`./assets/items/${id}.svg`&&/^[A-Za-z0-9_-]+$/.test(id)?{assetId:'item:'+id,type:'image',path,width:64,height:64,sharing:'exact_item',shared:false}:
  kind==='npc'&&Object.hasOwn(NPC_PORTRAITS,id)?NPC_PORTRAITS[id]:
  kind==='enemy'&&Object.hasOwn(ENEMY_PORTRAITS,id)?ENEMY_PORTRAITS[id]:
  kind==='area'&&Object.hasOwn(AREA_ILLUSTRATIONS,id)?AREA_ILLUSTRATIONS[id]:null;
 return {...descriptor,kind,id,logicalId:kind+':'+id,...(preferredImage?{preferredImage}:{})};
}

const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pixels=size=>Number.isFinite(Number(size))?Math.max(20,Math.min(512,Math.round(Number(size)))):44;
export function masterArtThumb(kind,id,size=44){
 const art=artForMaster(kind,id),px=pixels(size);
 if(!art)return '<span class="master-art-thumb" style="width:'+px+'px;height:'+px+'px">'+ico('sparkle',Math.round(px*.55))+'</span>';
 const display=art.preferredImage||art;
 const marker=art.preferredImage&&['item','npc','enemy'].includes(art.kind)?' data-'+art.kind+'-art="'+esc(id)+'"':'';
 return '<span class="master-art-thumb master-art-'+art.kind+'" data-asset-id="'+esc(display.assetId)+'"'+marker+' style="width:'+px+'px;height:'+px+'px" aria-hidden="true">'+ico(art.icon,Math.round(px*.55))+
  (display.type==='image'?imageTag(display.path,px):'')+'</span>';
}

const imageTag=(path,px)=>'<img class="master-art-image" src="'+esc(path)+'" alt="" width="'+px+'" height="'+px+'" loading="lazy" decoding="async" draggable="false">';
export function masterItemFrame(id,fallback,size=44,inline=false){
 const art=artForMaster('item',id),image=art?.preferredImage;if(!image)return fallback;
 const px=pixels(size),tag=inline?'span':'div';
 return '<'+tag+' class="master-art-frame'+(inline?' master-art-inline':'')+'" data-item-art="'+esc(id)+'" data-asset-id="'+esc(image.assetId)+'" style="width:'+px+'px;height:'+px+'px" aria-hidden="true">'+(inline?'<span class="master-art-fallback">'+fallback+'</span>':fallback)+imageTag(image.path,px)+'</'+tag+'>';
}

export function masterEntityFrame(kind,id,fallback,size=44){
 const art=artForMaster(kind,id),display=art?.preferredImage||art;
 if(display?.type!=='image')return fallback;
 const px=pixels(size);
 // Retain the quality frame and badge while the existing image lifecycle
 // replaces the glyph only after a matching catalog image has loaded.
 return '<div class="master-art-frame" data-entity-art="'+esc(art.logicalId)+'" data-asset-id="'+esc(display.assetId)+'" style="width:'+px+'px;height:'+px+'px" aria-hidden="true">'+fallback+imageTag(display.path,px)+'</div>';
}

const roots=new WeakSet();
export function settleMasterArt(img,loaded){
 const region=img?.matches?.('img.master-region-image');
 if(!region&&!img?.matches?.('img.master-art-image'))return;
 const frame=img.parentElement;if(!frame?.matches?.(region?'.master-region-art':'.master-art-thumb,.master-art-frame'))return;
 const ready=loaded&&img.complete&&img.naturalWidth>0;
 if(region)img.style.opacity=ready?'1':'0';
 if(ready)frame.dataset.imageReady='true';else delete frame.dataset.imageReady;
}
export function reconcileMasterArt(root){
 for(const img of root?.querySelectorAll?.('img.master-art-image,img.master-region-image')||[])settleMasterArt(img,img.complete&&img.naturalWidth>0);
}
export function installMasterArtFallback(root){
 if(!root?.addEventListener||roots.has(root))return;
 root.addEventListener('load',event=>settleMasterArt(event.target,true),true);
 root.addEventListener('error',event=>settleMasterArt(event.target,false),true);
 roots.add(root);reconcileMasterArt(root);
}
if(typeof document!=='undefined')installMasterArtFallback(document);

export function masterRegionBanner(id,title,subtitle){
 const art=artForMaster('area',id);
 if(!art||art.type!=='image')return '';
 if(art.preferredImage){
  const display=art.preferredImage;
  return '<section class="art-banner region-art master-region-art" data-area-art="'+esc(id)+'" data-asset-id="'+esc(display.assetId)+'"><span aria-hidden="true" style="position:absolute;inset:0;display:grid;place-items:center;z-index:-3;background:var(--surface2,#102124);color:var(--jade,#70d8bf)">'+ico(art.icon,72)+'</span><img class="art-banner-img master-region-image" src="'+esc(display.path)+'" alt="" width="'+display.width+'" height="'+display.height+'" loading="lazy" decoding="async" style="opacity:0;object-position:center"><div class="art-banner-shade"></div><div class="art-banner-body"><div><span class="eyebrow">PHÀM GIỚI</span><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div></div></section>';
 }
 return '<section class="art-banner region-art master-region-art" data-asset-id="'+esc(art.assetId)+'"><img class="art-banner-img" src="'+art.path+'" alt="" width="'+art.width+'" height="'+art.height+'" loading="lazy" decoding="async"><div class="art-banner-shade"></div><div class="art-banner-body"><div><span class="eyebrow">PHÀM GIỚI</span><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div></div></section>';
}
