import {ico} from './icons.js';
import {BANNER_ART, entityImage, areaImage, effectAppearance} from './asset-studio.js';
import {masterItemFrame,masterEntityFrame} from './master-art.js';

const escapeText = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const artSize = size => Number.isFinite(Number(size)) ? Math.max(16,Math.min(512,Math.round(Number(size)))) : 44;

export const ART_BANNERS = {
  pet: BANNER_ART.pet.path,
  puppet: BANNER_ART.puppet.path,
  formation: BANNER_ART.formation.path,
  artifact: './assets/swords.webp',
  forge: './assets/pouch.webp',
  codex: './assets/dao-library.webp'
};

const PALETTE = [
  ['#9fb0c2', '#202b36'],
  ['#89e0ae', '#193728'],
  ['#8bc5ff', '#162f4b'],
  ['#d0abff', '#301d4b'],
  ['#ffc780', '#4a2e10'],
  ['#72f2dd', '#11443d'],
  ['#72d6ff', '#103953'],
  ['#ff9eb5', '#4c1828'],
  ['#ffe97d', '#4b3b09'],
  ['#f4b8ff', '#4b1657']
];

const STAR_TIERS = ['Cu', 'Ngọc', 'Lam', 'Tử', 'Kim'];

export function starTierIndex(refine = 0) {
  if (!refine) return 0;
  return Math.min(5, Math.ceil(refine / 5));
}

export function starBadges(refine = 0) {
  const n = Math.max(0, Math.min(25, Math.trunc(Number(refine) || 0)));
  if (!n) return '';
  const tier = starTierIndex(n);
  const full = n % 5 || 5;
  return '<span class="star-strip star-tier-' + tier + '" title="Tinh luyện ' + n + '/25 sao (' + STAR_TIERS[tier - 1] + ')">' +
    '★'.repeat(full) + ' <small>' + n + '★</small></span>';
}

export function starText(refine = 0) {
  const n = Math.max(0, Math.min(25, Math.trunc(Number(refine) || 0)));
  if (!n) return '0★';
  return n + '★';
}

export function renderArt(icon = 'sparkle', rarity = 0, size = 44, badge = '') {
  size = artSize(size);
  const r = Math.max(0, Math.min(9, Math.trunc(Number(rarity) || 0)));
  const [fg, bg] = PALETTE[r] || PALETTE[0];
  return '<div class="art-emblem quality-item" data-rank="' + r + '" style="width:' + size + 'px;height:' + size + 'px;--art-fg:' + fg + ';--art-bg:' + bg + '">' +
    '<svg class="art-ring" viewBox="0 0 48 48" aria-hidden="true">' +
    '<polygon points="24,2 43,13 43,35 24,46 5,35 5,13" fill="' + bg + '" stroke="' + fg + '" stroke-width="' + (r >= 5 ? 1.8 : 1.2) + '"/>' +
    '<circle cx="20" cy="18" r="13" fill="' + fg + '" fill-opacity=".12"/>' +
    (r >= 3 ? '<circle cx="24" cy="24" r="16" fill="none" stroke="' + fg + '" stroke-opacity=".35" stroke-dasharray="3 3"/>' : '') +
    (r >= 7 ? '<polygon points="24,6 40,24 24,42 8,24" fill="none" stroke="' + fg + '" stroke-opacity=".32"/>' : '') +
    '</svg>' +
    '<span class="art-glyph">' + ico(icon, Math.round(size * 0.48)) + '</span>' +
    (badge ? '<span class="art-corner">' + escapeText(badge) + '</span>' : '') +
    '</div>';
}

export function bannerCard(kind, title, subtitle, pillHtml = '') {
  const src = Object.hasOwn(ART_BANNERS,kind) ? ART_BANNERS[kind] : ART_BANNERS.forge;
  return '<section class="art-banner">' +
    '<img class="art-banner-img" src="' + src + '" alt="" width="1440" height="480" loading="lazy" decoding="async">' +
    '<div class="art-banner-shade"></div>' +
    '<div class="art-banner-body"><div><h2>' + escapeText(title) + '</h2><p>' + escapeText(subtitle) + '</p></div>' + (pillHtml ? '<div class="art-banner-pill">' + pillHtml + '</div>' : '') + '</div>' +
    '</section>';
}

export function renderItemArt(id,icon='sparkle',rarity=0,size=44,badge=''){
 const px=artSize(size);
 return masterItemFrame(id,renderArt(icon,rarity,px,badge),px);
}
export function renderItemGlyph(id,icon='sparkle',size=28,oldSize=19){
 return masterItemFrame(id,ico(icon,artSize(oldSize)),artSize(size),true);
}
export function bagItemId(c,row,gearByUid){
 // Equipment UIDs and stack quality/mark keys are not catalog template IDs.
 if(row?.type==='gear'||row?.type==='relic')return gearByUid?gearByUid.get(row.id):c?.journey?.gear?.find(g=>g.uid===row.id)?.base;
 return row?.id;
}
export function renderCodexArt(category,entry,icon,rarity,size,badge=''){
 if(category==='gear'||category==='goods')return renderItemArt(entry?.id,icon,rarity,size,badge);
 const fallback=renderArt(icon,rarity,size,badge);
 const kind=category==='enemies'?'enemy':category==='beasts'?'beast':category==='puppets'?'puppet':null;
 return kind?masterEntityFrame(kind,entry?.id,fallback,size):fallback;
}

export function renderEntityArt(kind,id,icon='sparkle',rarity=0,size=44,badge='') {
  const image = entityImage(kind,id);
  if (!image) return renderArt(icon,rarity,size,badge);
  const px=artSize(size);
  // The background layer naturally leaves the SVG visible when an image is unavailable.
  return '<div class="entity-art" data-asset-id="'+image.id+'" style="width:'+px+'px;height:'+px+'px">'+
    renderArt(icon,rarity,px)+
    '<span class="entity-art-image" aria-hidden="true" style="background-image:url(\''+image.path+'\')"></span>'+
    (badge?'<span class="art-corner">'+escapeText(badge)+'</span>':'')+'</div>';
}

export function regionBanner(id,title,subtitle) {
  const image=areaImage(id);
  // Unillustrated regions keep their established neutral banner, not a mislabeled illustration.
  if(!image) return '<div class="area-banner"><div><span class="eyebrow">PHÀM GIỚI</span><h2>'+escapeText(title)+'</h2><p>'+escapeText(subtitle)+'</p></div></div>';
  return '<section class="art-banner region-art" data-asset-id="'+image.id+'"><img class="art-banner-img" src="'+image.path+'" alt="" width="1440" height="480" loading="lazy" decoding="async"><div class="art-banner-shade"></div><div class="art-banner-body"><div><span class="eyebrow">PHÀM GIỚI</span><h2>'+escapeText(title)+'</h2><p>'+escapeText(subtitle)+'</p></div></div></section>';
}

export function effectChip(id,label,stacks=1) {
  const art=effectAppearance(id),n=Number.isSafeInteger(stacks)&&stacks>1?' ×'+stacks:'';
  return '<span class="pill asset-effect '+art.color+'" data-effect="'+escapeText(id)+'">'+ico(art.icon,14)+'<span>'+escapeText(label)+n+'</span></span>';
}
