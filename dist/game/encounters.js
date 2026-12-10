import {battlePackCap} from './master/battle-unlocks.js';
export {battlePackCap,battleUnlockStatus,unlockBattleTier} from './master/battle-unlocks.js';
export const roles={
 attack:['Công kích',1,1,'slash'],tank:['Chống đỡ',1.6,.65,'fortify'],mage:['Pháp công',.8,1.2,'ember'],
 assassin:['Sát thủ',.7,1.35,'sunder'],healer:['Hồi phục',.85,.45,'mend'],control:['Khống chế',.9,.65,'frost'],
 support:['Hỗ trợ',1,.55,'shield'],summon:['Triệu hồi',.9,.6,'focus'],poison:['Độc công',.9,.85,'venom'],rage:['Cuồng chiến',1.1,1.2,'focus']
};
const species=['Lang','Sơn Trư','Ưng','Linh Miêu','Thiết Giáp Trùng','Hồ','Cự Mãng','Huyết Bức','Sơn Viên','Linh Báo','Yêu Thiềm','Hạt','Thạch Khôi','Ma Điệp','Linh Lộc','Giao','Lôi Điểu','Thiết Ngạc'];
const epithets=['Thanh Diệp','Hắc Phong','Vân Hải','Vạn Thú','Xích Viêm','Hàn Sương','U Minh','Triều Âm','Chiến Hồn','Thiên Uyên','Kiếp Lôi'];
const bossNames=['Sơn Trư Vương','Hắc Hùng Bá Chủ','Thanh Vân Yêu Hoàng','Vạn Thú Chi Vương','Xích Viêm Ma Hoàng','Cửu U Băng Long','U Minh Quỷ Đế','Thôn Thiên Hải Thú','Bất Diệt Chiến Đế','Thiên Uyên Chi Chủ','Thiên Kiếp Hóa Thân'];
// Number of enemies unlocked is tied to the hero's major realm, not the region.
export const packCap=realm=>Math.min(10,Math.max(2,1+realm));
export const legacyPackCap=realm=>Math.min(10,2+realm);
export const priorities={weak:'Ít sinh mệnh',danger:'Nguy hiểm',boss:'Boss',support:'Hỗ trợ / hồi phục',element:'Khắc hệ',defense:'Phá phòng thủ'};
const counters={kim:'moc',moc:'tho',tho:'thuy',thuy:'hoa',hoa:'kim'};
export function expandRoster(areas,enemies){
 const roleIds=Object.keys(roles);
 for(const a of Object.values(areas)){
  const original=a.enemies.map(id=>enemies[id]),r=a.realm;
  enemies[a.boss].name=bossNames[r];enemies[a.boss].role='rage';
  const targets={normal:13+(r<7?1:0),elite:4+(r<6?1:0),leader:1+(r<8?1:0)};
  for(const [rank,count] of Object.entries(targets)){
   const base=original.filter(e=>e.rank===rank);
   for(let i=base.length;i<count;i++){
    const model=base[i%base.length],index=(i*3+r+(rank==='elite'?2:rank==='leader'?5:0))%roleIds.length,role=roleIds[index],id=a.id+'_'+rank+'_'+i;
    const name=(rank==='leader'?'Thủ Lĩnh ':rank==='elite'?'Tinh Anh ':'')+species[(i+r*3)%species.length]+' '+epithets[r];
    const e={...model,id,name,role,hp:Math.max(1,Math.round(model.hp*roles[role][1])),atk:Math.max(1,Math.round(model.atk*roles[role][2])),speed:model.speed+(role==='assassin'?4:role==='tank'?-2:1),skills:[...new Set([roles[role][3],...model.skills])],desc:roles[role][0]+' sống tại '+a.name+'.'};
    enemies[id]=e;a.enemies.push(id);
   }
  }
 }
}
export function chooseTarget(group,priority,element){
 const alive=group.filter(u=>u.actor.hp>0&&!u.dormant);
 const score=u=>({weak:1-u.actor.hp/u.actor.s.hp,danger:u.actor.s.atk,boss:Number(u.boss),support:Number(['healer','support','summon'].includes(u.role)),element:Number(counters[element]===u.actor.element),defense:u.actor.s.def}[priority]??0);
 return alive.sort((a,b)=>score(b)-score(a)||a.slot-b.slot)[0];
}
export function formation(c,b,e,count,area,enemies,make,roll){
 const cap=battlePackCap(c),n=Math.max(1,Math.min(cap,Math.trunc(Number(count))||1));b.capSnapshot=cap;b.groupLimit=n;if(n===1)return;
 const isBoss=['boss','hidden'].includes(e.rank),members=[e],special=new Set(['healer','control','summon','support'].includes(e.role)?[e.role]:[]);
 for(let i=1;i<n;i++){
  const pool=area.enemies.map(id=>enemies[id]).filter(x=>x.rank==='normal'&&(!['fox','golem'].includes(x.id)||c.stage>=x.stage)&&(!['healer','control','summon','support'].includes(x.role)||(!special.has(x.role)&&special.size<2)));
  const member=pool[Math.floor(roll(b)*pool.length)];members.push(member);if(['healer','control','summon','support'].includes(member.role))special.add(member.role);
 }
 const hp=b.e.s.hp*(isBoss?1+.10*Math.min(n-1,5):n**.72),atk=b.e.s.atk*(isBoss?1+.07*Math.min(n-1,5):n**.42);
 const weights=members.map(x=>roles[x.role||'attack']);
 function share(i,key){if(isBoss&&i===0)return key===1?.70:.60;const start=isBoss?1:0,total=weights.slice(start).reduce((sum,x)=>sum+x[key],0);return weights[i][key]/total*(isBoss?(key===1?.30:.40):1)}
 b.squad=members.map((x,i)=>{const a=make(x);a.s.hp=Math.max(1,Math.round(hp*share(i,1)));a.s.atk=Math.max(1,Math.round(atk*share(i,2)));a.hp=a.s.hp;return {slot:i,instanceId:'hostile:'+i,id:x.id,role:x.role||'attack',actor:a,ready:b.nextE+75*i,phase:1,boss:isBoss&&i===0,position:i%3===2?'Sau':'Trước',dormant:false}});
 if(n>2&&(isBoss||members.some(x=>x.role==='summon')))b.squad.at(-1).dormant=true;
 b.groupLimit=n;b.focus=0;b.e=b.squad[0].actor;b.priority=c.journey.targetPriority||'weak';
}
