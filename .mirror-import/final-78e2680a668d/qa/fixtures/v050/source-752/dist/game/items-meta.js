import {EXTRA_SLOTS} from './expansion/catalog-core.js';
// IDs are part of the save format. Display names can be translated independently.
export const SLOTS = Object.freeze({
  weapon: 'Vũ khí', relic: 'Pháp ấn', head: 'Mũ', armor: 'Áo giáp',
  boots: 'Giày', neck: 'Dây chuyền', ring: 'Nhẫn', jade: 'Ngọc bội',
  charm: 'Linh phù', ...EXTRA_SLOTS
});

export const RARITIES = Object.freeze([
  'Thường', 'Tinh lương', 'Hiếm', 'Sử thi', 'Truyền thuyết',
  'Linh phẩm', 'Tiên phẩm', 'Thần phẩm', 'Thánh phẩm', 'Đạo phẩm'
]);

// Base statistics for level-zero patterns. Only flat power, life, mana, defense
// and regeneration scale exponentially. Percentage affixes stay modest.