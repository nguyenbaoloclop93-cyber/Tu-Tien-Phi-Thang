export const VERSION = '0.5.0-alpha.1';
export const SAVE_VERSION = 8;
export const RULES = Object.freeze({
  offlineEfficiency: 0.8,
  offlineReportMs: 30000,
  clockJumpMs: 86400000,
  dayMs: 60000,
  daysPerYear: 365,
  maxLogs: 180,
  roundMs: 1300,
  maxRounds: 60,
  healMs: 1800
});
export const REALMS = ['Phàm Nhân', 'Luyện Thể', 'Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Độ Kiếp'];
export const PHASES = ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Viên mãn'];
export const STAGES = REALMS.flatMap((name, realm) => (realm ? PHASES : ['']).map(phase => ({name, phase, realm}))).map((s, i) => ({
  ...s,
  title: [s.name, s.phase].filter(Boolean).join(' · '),
  target: BigInt(Math.round(100 * Math.pow(1.42, i))) * 1000n,
  cost: i === 0?0: Math.ceil(4 + i * 1.55),
  chance: i === 0?100: Math.max(46, 94 - i * .95),
  life: 80 + s.realm * s.realm * 30,
  baseRate: 2.2 * Math.pow(1.28, i)
}));
export const ROOTS = {
  kim: {name: 'Kim', desc: 'Công kích +12%', atk: 1.12, icon: 'swords', color: 'gold'},
  moc: {name: 'Mộc', desc: 'Sinh mệnh +16%', hp: 1.16, icon: 'leaf', color: 'jade'},
  thuy: {name: 'Thủy', desc: 'Tu luyện +10%', rate: 1.1, icon: 'drop', color: 'blue'},
  hoa: {name: 'Hỏa', desc: 'Bạo kích +8%', crit: .08, icon: 'flame', color: 'red'},
  tho: {name: 'Thổ', desc: 'Phòng ngự +18%', def: 1.18, icon: 'mountain', color: 'gold'}
};
export const ORIGINS = Object.fromEntries([
  ['pham', 'Phàm nhân', 1.08, .97, 12, 1],
  ['conhi', 'Cô nhi', 1.12, .93, 5, 2],
  ['thu', 'Thư sinh', 1.16, .9, 10, 0],
  ['san', 'Thợ săn', .94, 1.16, 9, 2],
  ['thuong', 'Thương nhân', .93, 1.02, 32, 1],
  ['thegia', 'Đệ tử thế gia', .98, 1.08, 25, 1],
  ['haudue', 'Hậu duệ tu sĩ', 1.13, .97, 8, 1],
  ['tantu', 'Tán tu', 1.02, 1.04, 6, 3],
  ['chuyenthe', 'Người chuyển thế', 1.2, .87, 4, 1],
  ['menh', 'Kẻ mang thiên mệnh', 1.06, 1.06, 2, 1]
].map(([id, name, rate, atk, stones, herbs]) => [id, {name, rate, atk, stones, herbs}]));
export const TALENTS = {
  minh: {name: 'Minh Tâm', desc: 'Tăng 12% tốc độ tu luyện.', rate: 1.12},
  kiem: {name: 'Kiếm Ý', desc: 'Tăng 15% công kích.', atk: 1.15},
  duyen: {name: 'Cơ Duyên', desc: 'Nhận thêm 25% linh thạch khi săn quái.', reward: 1.25}
};
export const BODIES = {
  pham: {name: 'Phàm Thể', desc: 'Hồi phục ngoài trận nhanh hơn.'},
  linh: {name: 'Tiên Thiên Linh Thể', desc: 'Tăng 5 điểm phần trăm tỷ lệ đột phá.'},
  duong: {name: 'Thuần Dương Thể', desc: 'Đòn đầu mỗi trận gây thêm 30% sát thương.'}
};
export const QUALITIES = {ha: {name: 'Hạ phẩm', rate: 1}, trung: {name: 'Trung phẩm', rate: 1.07}, thuong: {name: 'Thượng phẩm', rate: 1.15}};
export const AVATARS = {
  son: {name: 'Sơn Ảnh', icon: 'mountain', color: 'jade'},
  kiem: {name: 'Kiếm Tâm', icon: 'sword', color: 'gold'},
  sen: {name: 'Thanh Liên', icon: 'lotus', color: 'purple'},
  hac: {name: 'Tinh Nguyệt', icon: 'moon', color: 'blue'}
};
export const GENDERS = ['Không xác định', 'Nam', 'Nữ'];
export const DIFFICULTIES = Object.fromEntries([
  ['easy', 'Tiêu Dao', 1.5, 12, .78, 1.15, 12, .08],
  ['normal', 'Bình Thường', 1, 0, 1, 1, 8, .14],
  ['hard', 'Gian Nan', .85, -8, 1.2, 1.18, 7, .18],
  ['inverse', 'Nghịch Thiên', .7, -14, 1.45, 1.35, 6, .23],
  ['destiny', 'Thiên Mệnh', 1.2, -10, 1.55, 1.55, 10, .2],
  ['custom', 'Tùy Chỉnh', 1, 0, 1, 1, 8, .14]
].map(([id, name, rate, chance, enemy, reward, hours, loss]) => [id, {name, rate, chance, enemy, reward, hours, loss}]));
export const CUSTOM = {
  rate: ['Tốc độ tu luyện', .5, 2, .1],
  chance: ['Điểm % đột phá', -20, 20, 1],
  enemy: ['Sức mạnh yêu thú', .5, 2, .1],
  reward: ['Phần thưởng', .5, 2, .1],
  hours: ['Giới hạn ngoại tuyến (giờ)', 1, 24, 1],
  loss: ['Tỷ lệ mất tu vi khi thất bại', .05, .4, .01]
};
export const ITEMS = {
  herb: {name: 'Linh thảo', desc: 'Dùng để hồi 35% sinh mệnh tối đa ngoài trận.', icon: 'leaf', color: 'jade', price: 3},
  essence: {
    name: 'Tụ Khí Đan',
    desc: 'Nhận ngay 12% tu vi cần cho lần đột phá hiện tại.',
    icon: 'flame',
    color: 'purple',
    price: 8
  }
};
export const MONSTERS = {
  wolf: {
    name: 'Thanh Lang',
    location: 'Rừng Trúc',
    desc: 'Nhanh nhẹn, phòng ngự yếu.',
    level: 0,
    hp: 36,
    atk: 5,
    def: 2,
    speed: 8,
    stones: 6,
    icon: 'wolf',
    color: 'jade'
  },
  fox: {
    name: 'Xích Hồ',
    location: 'Đồi Xích Diệp',
    desc: 'Yêu hồ lanh lẹ với móng vuốt bén.',
    level: 1,
    hp: 72,
    atk: 10,
    def: 4,
    speed: 15,
    stones: 11,
    icon: 'flame',
    color: 'gold'
  },
  golem: {
    name: 'Thạch Linh',
    location: 'Thạch Cốc',
    desc: 'Sinh mệnh dồi dào, da cứng như đá.',
    level: 3,
    hp: 130,
    atk: 14,
    def: 10,
    speed: 5,
    stones: 20,
    icon: 'mountain',
    color: 'purple'
  }
};
export const LOGS = {system: 'Hệ thống', cultivation: 'Tu luyện', breakthrough: 'Đột phá', combat: 'Chiến đấu', bag: 'Túi đồ', boss:'Boss', item:'Vật phẩm', gear:'Trang bị', enhance:'Cường hóa', trade:'Giao dịch', offline:'Ngoại tuyến'};
export const ACTIVITIES = [
  {id: 'cultivate', name: 'Tu luyện', desc: 'Tích lũy tu vi, đột phá cảnh giới.', art: 'crystal', color: 'jade'},
  {id: 'combat', name: 'Chiến đấu', desc: 'Săn yêu thú, thu thập chiến lợi phẩm.', art: 'swords', color: 'gold'},
  {id: 'bag', name: 'Túi đồ', desc: 'Quản lý linh thạch và vật phẩm.', art: 'pouch', color: 'purple'}
];
export const pct = n => Math.round(n * 100) + '%';
export function formatN(n) {
  let v = BigInt(n);
  if (v < 1000000000n)return v.toLocaleString('vi-VN');
  const s = String(v);
  return s.slice(0, 1) + ',' + s.slice(1, 4) + ' × 10^' + (s.length - 1);
}
export const qiN = n => formatN(BigInt(n) / 1000n);
export const fmt = n => Number(n).toLocaleString('vi-VN', {maximumFractionDigits: 2});
export const difficulty = c => c.difficulty === 'custom'?c.custom: DIFFICULTIES[c.difficulty];
