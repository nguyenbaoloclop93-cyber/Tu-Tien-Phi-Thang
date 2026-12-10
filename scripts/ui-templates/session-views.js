import {esc,action,dialogHead,options,customFields} from './helpers.js';
import {ico} from './icons.js';
import {itemText} from './item-label.js';
import {ORIGINS,AVATARS,GENDERS,ROOTS,BODIES,TALENTS,DIFFICULTIES,fmt,formatN,qiN} from '../game/data.js';
import {levelTitle} from '../game/realm-level.js';

export function creator(d, step) {
  const origin = ORIGINS[d.origin];
  const field = (lab, name, map) => '<label>' + lab + '<select name="' + name + '">' + options(map, d[name]) + '</select></label>';
  return dialogHead('Khởi tạo nhân vật', 'Bước ' + step + ' / 2 · ' + (step === 1?'Thân thế đạo hữu': 'Căn cơ và thế giới')) + '<form id="createform"><div class="steps"><i></i><i class="' + (step === 2?'on': '') + '"></i></div>' + (step === 1?'<label class="fieldlabel">Đạo hiệu<input autofocus maxlength="26" name="name" value="' + esc(d.name) + '" required placeholder="Nhập tên nhân vật" autocomplete="off"></label><fieldset><legend>Ấn ký đại diện</legend><div class="avatargrid">' + Object.entries(AVATARS).map(([k, v]) => '<label class="avatarchoice ' + v.color + '"><input type="radio" name="avatar" value="' + k + '" ' + (d.avatar === k?'checked': '') + '><span>' + ico(v.icon, 27) + '</span><small>' + v.name + '</small></label>').join('') + '</div></fieldset><div class="formgrid"><label>Giới tính<select name="gender">' + GENDERS.map(n => '<option ' + (n === d.gender?'selected': '') + '>' + n + '</option>').join('') + '</select></label>' + field('Xuất thân', 'origin', ORIGINS) + '</div><p class="formnote" id="originhint">' + originHint(origin) + '</p>': '<div class="formgrid">' + field('Linh căn', 'root', ROOTS) + field('Thể chất', 'body', BODIES) + field('Thiên phú', 'talent', TALENTS) + field('Độ khó', 'difficulty', DIFFICULTIES) + '</div><div id="traitnote" class="formnote">' + traitHint(d) + '</div><div id="customarea">' + (d.difficulty === 'custom'?customFields(d.custom, 'custom_'): '') + '</div><label>Hạt giống thế giới<input maxlength="80" name="seed" value="' + esc(d.seed) + '" placeholder="Để trống để tạo ngẫu nhiên"></label><small class="dim">Hạt giống quyết định phẩm chất linh căn và chuỗi kết quả ngẫu nhiên.</small>') + '<div class="dialogactions">' + (step === 2?action('create-back', 'Quay lại'): '') + '<button class="btn primary" type="submit">' + (step === 1?'Tiếp tục': 'Nhập đạo') + '</button></div></form>'
}

export const originHint = o => 'Khởi đầu với ' + o.stones + ' linh thạch, ' + o.herbs + ' linh thảo. Tu luyện ×' + fmt(o.rate) + ' · Công kích ×' + fmt(o.atk) + '.';

export const traitHint = d => ROOTS[d.root].name + ' linh căn · ' + ROOTS[d.root].desc + '. ' + BODIES[d.body].desc + ' ' + TALENTS[d.talent].desc;

export function slotView(slots, c) {
  return dialogHead('Chọn nhân vật', 'Mỗi đạo hữu có hành trình và ô lưu riêng.') + '<div class="slotlist">' + (slots.length?slots.map(s => '<div class="slot"><span class="avatar ' + (s.error?'red': AVATARS[s.avatar].color) + '">' + ico(s.error?'info': AVATARS[s.avatar].icon) + '</span><div><b>' + esc(s.name) + '</b><small>' + esc(s.error || levelTitle(s)) + '</small></div>' + (s.error?action('raw:' + s.id, 'Xuất bản gốc', 'download'): action('choose:' + s.id, c?.id === s.id?'Hiện tại': 'Vào chơi', c?.id === s.id?'check': 'play')) + '</div>').join(''): '<p class="muted">Bạn chưa có nhân vật trên thiết bị này.</p>') + '</div><div class="dialogactions">' + action('import', 'Nhập JSON', 'upload') + action('create', 'Tạo nhân vật mới', 'plus', 'btn primary') + '</div>'
}

export function combatResultView(fight){
 const loot=fight?.loot||{items:[],stones:0,qi:'0'};
 const status=fight.result==='win'?'Chiến đấu thắng lợi':fight.result==='loss'?'Thất bại trong chiến đấu':'Đã rút lui';
 return dialogHead(status,'Kết quả được ghi nhận một lần vào bản lưu.')+
 '<div class="battle-receipt"><div class="receipt-total"><span>'+ico('gem',18)+' Linh thạch <b>+'+formatN(loot.stones||0)+'</b></span><span>'+ico('lotus',18)+' Tu vi <b>+'+qiN(loot.qi||'0')+'</b></span></div>'+
 '<h3>Chiến lợi phẩm</h3>'+(loot.items?.length?'<ul>'+loot.items.map(x=>'<li>'+itemText(x)+'</li>').join('')+'</ul>':'<p>Không có vật phẩm rơi trong trận này.</p>')+
 '<p class="muted">Hạ '+(fight.kills??(fight.result==='win'?1:0))+' quái · thời lượng '+Math.ceil(fight.elapsed/1000)+' giây.</p></div>'+action('close','Tiếp tục','check','btn primary wide');
}
