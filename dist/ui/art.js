import {ico} from './icons.js';

export const ART_BANNERS = {
  pet: './assets/thanh-van-son.webp',
  puppet: './assets/swords.webp',
  formation: './assets/dao-library.webp',
  artifact: './assets/crystal.webp',
  forge: './assets/swords.webp',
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
const escapeArt = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let artSequence = 0;

export function artSize(size = 44) {
  const value = typeof size === 'number' || typeof size === 'string' ? Number(size) : NaN;
  return Number.isFinite(value) ? Math.max(16, Math.min(256, Math.round(value))) : 44;
}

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
  const r = Math.max(0, Math.min(9, Math.trunc(Number(rarity) || 0)));
  const [fg, bg] = PALETTE[r] || PALETTE[0];
  size = artSize(size);
  const glyph = typeof icon === 'string' && /^[A-Za-z][A-Za-z0-9]*$/.test(icon) && !Object.hasOwn(Object.prototype, icon) ? icon : 'sparkle';
  const gradientId = 'artGradient' + (++artSequence);
  return '<div class="art-emblem quality-item" data-rank="' + r + '" style="width:' + size + 'px;height:' + size + 'px;--art-fg:' + fg + ';--art-bg:' + bg + '">' +
    '<svg class="art-ring" viewBox="0 0 48 48" aria-hidden="true">' +
    '<defs><radialGradient id="' + gradientId + '" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="' + fg + '" stop-opacity=".35"/><stop offset="100%" stop-color="' + bg + '" stop-opacity=".95"/></radialGradient></defs>' +
    '<polygon points="24,2 43,13 43,35 24,46 5,35 5,13" fill="url(#' + gradientId + ')" stroke="' + fg + '" stroke-width="' + (r >= 5 ? 1.8 : 1.2) + '"/>' +
    (r >= 3 ? '<circle cx="24" cy="24" r="16" fill="none" stroke="' + fg + '" stroke-opacity=".35" stroke-dasharray="3 3"/>' : '') +
    (r >= 7 ? '<polygon points="24,6 40,24 24,42 8,24" fill="none" stroke="' + fg + '" stroke-opacity=".32"/>' : '') +
    '</svg>' +
    '<span class="art-glyph">' + ico(glyph, Math.round(size * 0.48)) + '</span>' +
    (badge ? '<span class="art-corner">' + escapeArt(badge) + '</span>' : '') +
    '</div>';
}

export function bannerCard(kind, title, subtitle, pillHtml = '') {
  const src = ART_BANNERS[kind] || ART_BANNERS.forge;
  return '<section class="art-banner">' +
    '<img loading="lazy" decoding="async" class="art-banner-img" src="' + src + '" alt="">' +
    '<div class="art-banner-shade"></div>' +
    '<div class="art-banner-body"><div><h2>' + title + '</h2><p>' + subtitle + '</p></div>' + (pillHtml ? '<div class="art-banner-pill">' + pillHtml + '</div>' : '') + '</div>' +
    '</section>';
}
