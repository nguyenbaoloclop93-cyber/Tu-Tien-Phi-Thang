import {artSize} from './art.js';
import {ico} from './icons.js';
import './item-art.js';

// Only illustrated runtime NPCs are listed. Text-only cards keep their existing layout.
export const NPC_ASSETS = Object.freeze({
  'v32.npc.00.01': './assets/npc/hua-an-nhien-v1.webp'
});

export function npcAsset(id) {
  return typeof id === 'string' && Object.hasOwn(NPC_ASSETS, id) ? NPC_ASSETS[id] : null;
}

export function renderNpcArt(id, size = 64) {
  const src = npcAsset(id);
  if (!src) return '';
  const edge = artSize(size);
  // Share item-art load/error capture and cached-image reconciliation. The adjacent name labels the card.
  return '<span class="item-art item-art-inline npc-portrait" data-npc-art="' + id + '" aria-hidden="true" style="width:' + edge + 'px;height:' + edge + 'px;border-radius:10px;overflow:hidden">' +
    '<span class="item-art-fallback">' + ico('user', Math.round(edge / 2)) + '</span>' +
    '<img class="item-art-image" src="' + src + '" width="192" height="192" alt="" loading="lazy" decoding="async" draggable="false"></span>';
}
