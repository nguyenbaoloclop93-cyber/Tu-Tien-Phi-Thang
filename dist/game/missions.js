import {log,addQi,achievedValue} from './adventure.js';
import {addStack} from './equipment.js';
import {resonanceInfo} from './systems.js';
import {getCompanions} from './companions.js';
import {evaluateSynergies} from './synergy.js';
import {codexSummary} from './codex.js';
import {reconcileStory,validStory} from './master/story.js';

const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;

export function dayKey(now=Date.now()){
 const d=new Date(now);
 return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
}

export function weekKey(now=Date.now()){
 const d=new Date(Date.UTC(new Date(now).getUTCFullYear(),new Date(now).getUTCMonth(),new Date(now).getUTCDate()));
 const day=d.getUTCDay()||7;
 d.setUTCDate(d.getUTCDate()+4-day);
 const yearStart=new Date(Date.UTC(d.getUTCFullYear(),0,1));
 const weekNo=Math.ceil((((d-yearStart)/86400000)+1)/7);
 return d.getUTCFullYear()+'-W'+String(weekNo).padStart(2,'0');
}

export const DAILY_MISSIONS=Object.freeze([
 {id:'d_fight',   name:'Khảo nghiệm chiến đấu',  desc:'Thắng 3 trận đấu bất kỳ trong ngày.',          goal:3,   act:25, stones:25, mat01:2, event:'wins',     nav:'combat'},
 {id:'d_cult',    name:'Tĩnh tâm tu luyện',       desc:'Tích lũy tu luyện trong ngày (hoặc đột phá).', goal:30,  act:20, stones:20, mat01:1, event:'cultSec',  nav:'cultivate'},
 {id:'d_forge',   name:'Tôi luyện thần binh',     desc:'Cường hóa, tinh luyện, tẩy luyện hoặc khảm ngọc 2 lần.', goal:2, act:20, stones:30, mat01:3, event:'forge', nav:'forge'},
 {id:'d_pill',    name:'Phục dụng đan dược',      desc:'Sử dụng 2 đan dược hoặc linh thảo.',           goal:2,   act:15, stones:18, mat01:1, event:'pill',     nav:'bag'},
 {id:'d_sys',     name:'Lịch luyện Tiên Đạo',     desc:'Làm tông vụ, thám hiểm Bí Cảnh hoặc khiêu chiến Tháp.', goal:2, act:20, stones:28, mat01:2, event:'system', nav:'systems'}
]);

export const WEEKLY_MISSIONS=Object.freeze([
 {id:'w_wins',    name:'Bách chiến chi uy',       desc:'Giành chiến thắng 25 trận trong tuần.',        goal:25,  act:30, stones:140, mat01:8,  essence:2, event:'wins',    nav:'combat'},
 {id:'w_boss',    name:'Trảm yêu trừ ma',         desc:'Hạ gục 3 Boss khu vực hoặc Boss ẩn.',          goal:3,   act:30, stones:180, mat01:10, essence:3, event:'boss',    nav:'combat'},
 {id:'w_forge',   name:'Thần tượng tái thế',      desc:'Thực hiện cường hóa/tinh luyện/dung hợp 15 lần.', goal:15, act:30, stones:160, mat01:12, essence:2, event:'forge',  nav:'forge'},
 {id:'w_comp',    name:'Đồng hành tương trợ',     desc:'Bồi dưỡng Linh Thú, Khôi Lỗi, Trận Pháp hoặc Pháp Bảo 5 lần.', goal:5, act:30, stones:150, mat01:10, essence:2, event:'companion', nav:'companions'}
]);

export const DAILY_CHESTS=Object.freeze([
 {need:25, stones:35,  mat01:3, essence:1, name:'Rương Nhật Thường I'},
 {need:55, stones:65,  mat01:5, essence:2, name:'Rương Nhật Thường II'},
 {need:85, stones:110, mat01:8, essence:3, name:'Rương Nhật Thường III'}
]);

export const WEEKLY_CHESTS=Object.freeze([
 {need:60,  stones:220, mat01:12, essence:4, name:'Bảo Rương Tuần I'},
 {need:120, stones:480, mat01:25, essence:8, name:'Bảo Rương Tuần II'}
]);

export const MAIN_QUESTS=Object.freeze([
 {id:'mq_1', name:'Bước Đầu Nhập Đạo',     desc:'Đạt Luyện Thể trở lên và thắng 1 trận.',             check:c=>c.stage>=1&&c.wins>=1, stones:30, mat01:3, nav:'cultivate'},
 {id:'mq_2', name:'Trang Bị Toàn Thân',    desc:'Mặc ít nhất 12 ô trang bị khác nhau.',                check:c=>Object.keys(c.journey?.equipped||{}).length>=12, stones:60, mat01:6, nav:'equipment'},
 {id:'mq_3', name:'Thu Phục Linh Thú',     desc:'Thu phục 1 Linh Thú đồng hành.',                     check:c=>Object.keys(getCompanions(c).pets||{}).length>=1, stones:80, mat01:8, nav:'companions'},
 {id:'mq_4', name:'Bày Trận Xuất Chinh',   desc:'Mở khóa 1 Trận Pháp chiến đấu.',                     check:c=>Object.keys(getCompanions(c).formations||{}).length>=1, stones:90, mat01:8, nav:'companions'},
 {id:'mq_5', name:'Đúc Pháp Bảo Riêng',    desc:'Tế luyện 1 Pháp Bảo Riêng bản mệnh.',                check:c=>Object.keys(getCompanions(c).artifacts||{}).length>=1, stones:140, mat01:10, nav:'companions'},
 {id:'mq_6', name:'Cơ Duyên Cộng Minh',    desc:'Kích hoạt ít nhất 2 Cơ Duyên Phối Hợp.',             check:c=>evaluateSynergies(c).filter(s=>s.active).length>=2, stones:180, mat01:14, nav:'companions'},
 {id:'mq_7', name:'Chế Tạo Khôi Lỗi',      desc:'Đạt Trúc Cơ và chế tạo 1 Khôi Lỗi chiến đấu.',       check:c=>c.stage>=9&&Object.keys(getCompanions(c).puppets||{}).length>=1, stones:260, mat01:18, nav:'companions'},
 {id:'mq_8', name:'Tam Thập Tinh Túc',     desc:'Trang bị đầy cả 30 ô trang bị khác nhau.',           check:c=>Object.keys(c.journey?.equipped||{}).length>=30, stones:420, mat01:28, nav:'equipment'},
 {id:'mq_9', name:'Bác Cổ Đồ Giám',        desc:'Mở khóa tối thiểu 40 mục trong Đồ Giám.',            check:c=>codexSummary(c).totalSeen>=40, stones:320, mat01:20, nav:'codex'}
]);

export const EXTRA_ACHIEVEMENTS=Object.freeze([
 {id:'xa_gear30',  name:'Tam Thập Pháp Khí',      desc:'Mặc đủ 30/30 ô trang bị khác nhau',            val:c=>Object.keys(c.journey?.equipped||{}).length, goal:30, reward:450},
 {id:'xa_plus30',  name:'Thần Tượng Đoán Tạo',    desc:'Cường hóa một trang bị lên +30',               val:c=>c.journey?.bestPlus||0, goal:30, reward:600},
 {id:'xa_plus50',  name:'Cực Hạn Thần Binh (+50)',desc:'Cường hóa một trang bị lên tối đa +50',        val:c=>c.journey?.bestPlus||0, goal:50, reward:1500},
 {id:'xa_refine15',name:'Thập Ngũ Tinh Quang',    desc:'Tinh luyện tổng cộng đạt 30★ trên đồ đang mặc', val:c=>resonanceInfo(c).totalRefine, goal:30, reward:380},
 {id:'xa_gem20',   name:'Ngũ Sắc Bảo Châu',       desc:'Tổng cấp ngọc khảm đang mặc đạt 20 cấp',       val:c=>resonanceInfo(c).totalGems, goal:20, reward:350},
 {id:'xa_pets5',   name:'Vạn Thú Quy Tâm',        desc:'Thu phục 5 loài Linh Thú khác nhau',           val:c=>Object.keys(getCompanions(c).pets||{}).length, goal:5, reward:320},
 {id:'xa_puppet1', name:'Cơ Quan Đại Sư',         desc:'Chế tạo 1 Khôi Lỗi đầu tiên',                  val:c=>Object.keys(getCompanions(c).puppets||{}).length, goal:1, reward:280},
 {id:'xa_syn4',    name:'Tứ Tượng Cơ Duyên',      desc:'Kích hoạt cùng lúc 4 Cơ Duyên Phối Hợp',       val:c=>evaluateSynergies(c).filter(s=>s.active).length, goal:4, reward:500},
 {id:'xa_codex50', name:'Thiên Cơ Đồ Giám',       desc:'Mở khóa 50 mục trong Đồ Giám',                 val:c=>codexSummary(c).totalSeen, goal:50, reward:420},
 {id:'xa_wins2500',name:'Vạn Cổ Chiến Thần',      desc:'Chiến thắng 2.500 trận đấu',                   val:c=>achievedValue(c,'wins'), goal:2500, reward:800}
]);

export function newMissions(now=Date.now()){
 return {
  day:dayKey(now),
  week:weekKey(now),
  daily:{progress:{},claimed:{},chests:{},activity:0},
  weekly:{progress:{},claimed:{},chests:{},activity:0},
  main:{claimed:{}},
  extra:{claimed:{}}
 };
}

export function ensureMissions(c,now=Date.now()){
 if(!c.missions)c.missions=newMissions(now);
 const m=c.missions;
 const dk=dayKey(now),wk=weekKey(now);
 if(m.day!==dk){m.day=dk;m.daily={progress:{},claimed:{},chests:{},activity:0}}
 if(m.week!==wk){m.week=wk;m.weekly={progress:{},claimed:{},chests:{},activity:0}}
 return m;
}

export function trackMission(c,event,amount=1,now=Date.now()){
 if(!c.missions||amount<=0)return;
 const m=ensureMissions(c,now);
 m.daily.progress[event]=Math.min(999999,(m.daily.progress[event]||0)+amount);
 m.weekly.progress[event]=Math.min(999999,(m.weekly.progress[event]||0)+amount);
 if(event==='wins')reconcileStory(c,now);
}

export function claimDailyMission(c,id,now=Date.now()){
 const spec=DAILY_MISSIONS.find(x=>x.id===id);if(!spec)throw Error('Nhiệm vụ ngày không tồn tại.');
 const m=ensureMissions(c,now);
 if(m.daily.claimed[id])throw Error('Đã nhận thưởng nhiệm vụ này hôm nay.');
 const cur=m.daily.progress[spec.event]||0;
 if(cur<spec.goal)throw Error('Chưa hoàn thành ('+cur+'/'+spec.goal+').');
 m.daily.claimed[id]=true;
 m.daily.activity+=spec.act;
 c.stones=String(BigInt(c.stones)+BigInt(spec.stones));
 addStack(c,'mat01',spec.mat01,'Nhiệm vụ ngày',now);
 const msg='Hoàn thành '+spec.name+' · +'+spec.stones+' LT, +'+spec.mat01+' Cường Hóa Thạch, +'+spec.act+' Năng động.';
 log(c,'system',msg,now);
 return msg;
}

export function claimWeeklyMission(c,id,now=Date.now()){
 const spec=WEEKLY_MISSIONS.find(x=>x.id===id);if(!spec)throw Error('Nhiệm vụ tuần không tồn tại.');
 const m=ensureMissions(c,now);
 if(m.weekly.claimed[id])throw Error('Đã nhận thưởng nhiệm vụ này trong tuần.');
 const cur=m.weekly.progress[spec.event]||0;
 if(cur<spec.goal)throw Error('Chưa hoàn thành ('+cur+'/'+spec.goal+').');
 m.weekly.claimed[id]=true;
 m.weekly.activity+=spec.act;
 c.stones=String(BigInt(c.stones)+BigInt(spec.stones));
 addStack(c,'mat01',spec.mat01,'Nhiệm vụ tuần',now);
 if(spec.essence)addStack(c,'essence',spec.essence,'Nhiệm vụ tuần',now);
 const msg='Hoàn thành '+spec.name+' · +'+spec.stones+' LT, +'+spec.mat01+' Cường Hóa Thạch.';
 log(c,'system',msg,now);
 return msg;
}

export function claimActivityChest(c,scope,need,now=Date.now()){
 const m=ensureMissions(c,now);
 const list=scope==='daily'?DAILY_CHESTS:WEEKLY_CHESTS;
 const box=list.find(x=>x.need===need);if(!box)throw Error('Rương thưởng không hợp lệ.');
 const bucket=scope==='daily'?m.daily:m.weekly;
 if(bucket.activity<need)throw Error('Cần '+need+' điểm năng động (hiện '+bucket.activity+').');
 if(bucket.chests[need])throw Error('Đã mở rương này.');
 bucket.chests[need]=true;
 c.stones=String(BigInt(c.stones)+BigInt(box.stones));
 addStack(c,'mat01',box.mat01,box.name,now);
 addStack(c,'essence',box.essence,box.name,now);
 addQi(c,BigInt(box.stones)*200n);
 const msg='Mở '+box.name+' · +'+box.stones+' LT, +'+box.mat01+' Cường Hóa Thạch, +'+box.essence+' Tụ Khí Đan.';
 log(c,'item',msg,now);
 return msg;
}

export function claimMainQuest(c,id,now=Date.now()){
 const q=MAIN_QUESTS.find(x=>x.id===id);if(!q)throw Error('Nhiệm vụ chính tuyến không tồn tại.');
 const m=ensureMissions(c,now);
 if(m.main.claimed[id])throw Error('Đã nhận thưởng nhiệm vụ này.');
 if(!q.check(c))throw Error('Chưa đạt điều kiện: '+q.desc);
 m.main.claimed[id]=true;
 c.stones=String(BigInt(c.stones)+BigInt(q.stones));
 addStack(c,'mat01',q.mat01,'Chính tuyến · '+q.name,now);
 const msg='Nhiệm vụ Chính tuyến · '+q.name+' (+'+q.stones+' LT, +'+q.mat01+' Cường Hóa Thạch).';
 log(c,'system',msg,now);
 return msg;
}

export function claimExtraAch(c,id,now=Date.now()){
 const a=EXTRA_ACHIEVEMENTS.find(x=>x.id===id);if(!a)throw Error('Thành tựu mở rộng không tồn tại.');
 const m=ensureMissions(c,now);
 if(m.extra.claimed[id])throw Error('Đã nhận thành tựu này.');
 const v=a.val(c);
 if(v<a.goal)throw Error('Chưa đạt mốc thành tựu ('+v+'/'+a.goal+').');
 m.extra.claimed[id]=true;
 c.stones=String(BigInt(c.stones)+BigInt(a.reward));
 const msg='Thành tựu · '+a.name+' (+'+a.reward+' linh thạch).';
 log(c,'system',msg,now);
 return msg;
}

export function validMissions(m){
 if(!obj(m)||typeof m.day!=='string'||typeof m.week!=='string')return false;
 if(m.story!==undefined&&!validStory(m.story))return false;
 for(const bucket of [m.daily,m.weekly]){
  if(!obj(bucket)||!int(bucket.activity,0,10000)||!obj(bucket.progress)||!obj(bucket.claimed)||!obj(bucket.chests))return false;
  if(!Object.values(bucket.progress).every(v=>int(v,0,9999999)))return false;
  if(!Object.values(bucket.claimed).every(v=>typeof v==='boolean'))return false;
  if(!Object.values(bucket.chests).every(v=>typeof v==='boolean'))return false;
 }
 if(!obj(m.main)||!obj(m.main.claimed)||!obj(m.extra)||!obj(m.extra.claimed))return false;
 return Object.values(m.main.claimed).every(v=>typeof v==='boolean')&&Object.values(m.extra.claimed).every(v=>typeof v==='boolean');
}
