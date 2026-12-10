import {esc,guest,action,details,smallStat} from './helpers.js';
import {ico} from './icons.js';
import {stats} from '../game/engine.js';
import {levelTitle} from '../game/realm-level.js';
import {AVATARS,ORIGINS,ROOTS,QUALITIES,TALENTS,BODIES,RULES,fmt,pct,qiN,formatN} from '../game/data.js';

export function character(c) {
  if (!c)return guest('Chọn đạo hữu của bạn', 'Tạo nhân vật để lựa chọn xuất thân, linh căn và thiên phú.', 'user');
  const s = stats(c);
  return '<section class="panel"><div class="profilehead"><span class="avatar large ' + AVATARS[c.avatar].color + '">' + ico(AVATARS[c.avatar].icon, 36) + '</span><div><h2>' + esc(c.name) + '</h2><p>' + levelTitle(c) + ' · ' + ORIGINS[c.origin].name + '</p></div>' + action('slots', 'Đổi nhân vật', 'user') + '</div><div class="statgrid">' + [
    ['Sinh mệnh', c.hp + ' / ' + s.hp, 'heart', 'red'],
    ['Linh lực', c.journey.mp+' / '+s.mana, 'drop', 'blue'],
    ['Công kích', s.atk, 'swords', 'gold'],
    ['Phòng ngự', s.def, 'shield', 'jade'],
    ['Tốc độ', s.speed, 'compass', 'jade'],
    ['Thể lực', s.stamina, 'flame', 'gold'],
    ['Thần thức', s.spirit, 'sparkle', 'purple'],
    ['Bạo kích', pct(s.crit), 'sword', 'red'],
    ['Tuổi / thọ nguyên', s.age + ' / ' + s.life, 'clock', 'gold'],
    ['Tu vi', qiN(c.qi), 'lotus', 'jade'],
    ['Tốc độ tu luyện', fmt(s.rate) + '/s', 'leaf', 'jade'],
    ['Chính xác',pct(s.accuracy),'compass','jade'],['Né tránh',pct(s.dodge),'leaf','blue'],['Sát thương bạo kích',pct(s.critDamage),'swords','gold'],['Xuyên giáp',pct(s.pierce),'sword','gold'],['Kháng sát thương',pct(s.resist),'shield','jade'],['Hút máu',pct(s.leech),'heart','red'],['Hồi phục',fmt(s.regen)+'/s','leaf','jade'],['Kháng hiệu ứng',pct(s.statusResist),'shield','purple'],['Sát thương nguyên tố',pct(s.elemental),'flame','red'],['Giới tính', esc(c.gender), 'user', 'blue']
  ].map(a => smallStat(...a)).join('') + '</div></section><section class="panel spaced"><h2>Căn cơ tiên đạo</h2>' + details([
    ['Linh căn', ROOTS[c.root].name + ' · ' + QUALITIES[c.quality].name + ' · ' + ROOTS[c.root].desc],
    ['Thiên phú', TALENTS[c.talent].name + ' · ' + TALENTS[c.talent].desc],
    ['Thể chất', BODIES[c.body].name + ' · ' + BODIES[c.body].desc],
    ['Hạt giống thế giới', esc(c.seed)],
    ['Thời gian trong giới', 'Ngày ' + formatN(Math.floor(c.worldMs / RULES.dayMs) + 1)]
  ]) + '</section>'
}
