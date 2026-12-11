import {AREAS} from './world.js';

const families={
 beast:['Dã thú','Né đòn nhanh',{dodge:.03}],
 demonBeast:['Yêu thú','Xuyên giáp',{pierce:.04}],
 wildSpirit:['Linh thú hoang dã','Kháng trạng thái',{statusResist:.12}],
 fiendBeast:['Ma thú','Sát thương nguyên tố',{elemental:.08}],
 wraith:['Quỷ vật','Kháng hiệu ứng và né tránh',{statusResist:.14,dodge:.05}],
 demonicCultivator:['Ma tu','Bạo kích',{crit:.07}],
 renegade:['Tà tu','Độ chính xác cao',{accuracy:.04}],
 construct:['Khôi lỗi','Giảm sát thương và ít di chuyển',{resist:.11,speed:-2}],
 ancient:['Thượng cổ dị thú','Giảm sát thương, kháng hiệu ứng',{resist:.08,statusResist:.09}],
 leviathan:['Hồng hoang cự thú','Xuyên giáp và bạo kích',{pierce:.07,crit:.04}],
 celestialDemon:['Thiên ma','Nguyên tố mạnh và kháng hiệu ứng',{elemental:.14,statusResist:.1}],
 ancientDivine:['Viễn cổ thần thú','Chính xác và giảm sát thương',{accuracy:.04,resist:.12,statusResist:.06}]
};
export const MONSTER_FAMILIES=Object.freeze(Object.fromEntries(Object.entries(families).map(([id,[name,trait,modifiers]])=>
 [id,Object.freeze({name,trait,modifiers:Object.freeze(modifiers)})])));
export const BOSS_MARKS=Object.freeze({
 minor:Object.freeze({name:'Ấn Tiểu Trấn',stat:'accuracy',value:.035,rarity:3}),
 major:Object.freeze({name:'Ấn Đại Trấn',stat:'pierce',value:.04,rarity:4}),
 hidden:Object.freeze({name:'Ấn Tàng Yêu',stat:'statusResist',value:.08,rarity:4}),
 world:Object.freeze({name:'Ấn Thiên Trấn',stat:'resist',value:.06,rarity:5})
});
export const ENCOUNTER_ROLES=Object.freeze({normal:'Quái thường',elite:'Tinh anh',leader:'Thủ lĩnh',minor:'Tiểu Boss',major:'Đại Boss',hidden:'Boss ẩn',world:'Boss thế giới'});
const kinds={'Dã thú':'beast','Yêu thú':'demonBeast','Linh thú hoang dã':'wildSpirit','Tà tu':'renegade','Ma thú':'fiendBeast','Tu sĩ đối địch':'renegade','Cổ thú':'ancient','Khôi lỗi':'construct','Ma tu':'demonicCultivator'};
const rulers={rootboar:'beast',blackwolfking:'demonBeast',woodking:'wildSpirit',hydra:'demonBeast',firedragon:'fiendBeast',frostwyrm:'ancient',wraithking:'wraith',deepwhale:'leviathan',ancientmarshal:'ancient',abysslord:'celestialDemon',ascensionkeeper:'ancientDivine'};

export function monsterIdentity(enemy,worldDay=null){
 const realm=AREAS[enemy.area].realm;
 let family=rulers[enemy.id]??kinds[enemy.kind]??'ancient';
 if(!rulers[enemy.id]){
  if(realm===6&&family==='fiendBeast')family='wraith';
  else if(realm>=9&&family==='demonicCultivator')family='celestialDemon';
  else if(realm>=9&&family==='ancient')family='ancientDivine';
  else if(realm===7&&family==='ancient')family='leviathan';
 }
 const role=worldDay?'world':enemy.rank==='boss'?(realm>=4?'major':'minor'):enemy.rank;
 return {version:1,family,role,...(worldDay?{worldDay}:{})};
}

export function applyMonsterIdentity(scaled,base,identity){
 if(!identity)return scaled;
 const result={...scaled};
 for(const [stat,bonus] of Object.entries(MONSTER_FAMILIES[identity.family].modifiers))
  result[stat]=stat==='speed'?Math.max(1,result[stat]+bonus):Math.min(.95,result[stat]+bonus);
 if(identity.role==='world'){
  result.hp=Math.min(10000000,base.hp*32,Math.round(result.hp*1.5));
  result.atk=Math.min(10000000,base.atk*9,Math.round(result.atk*1.3));
 }
 return result;
}

export function localBossDay(t){
 return new Date(t+25200000).toISOString().slice(0,10);
}
const dateKey=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
 Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
export const validWorldBossDay=dateKey;
export function validMonsterIdentity(value,enemy){
 if(!value||!enemy||value.version!==1||value.role==='world'&&(!dateKey(value.worldDay)||enemy.rank!=='boss'||AREAS[enemy.area].realm<8))return false;
 const expected=monsterIdentity(enemy,value.worldDay??null);
 return value.family===expected.family&&value.role===expected.role&&
  (value.role==='world'||value.worldDay===undefined);
}
export function validBossMark(mark){
 return !!mark&&mark.version===1&&Object.hasOwn(BOSS_MARKS,mark.role)&&typeof mark.receipt==='string'&&mark.receipt.length>0&&mark.receipt.length<=160;
}
