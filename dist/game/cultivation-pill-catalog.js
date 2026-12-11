// IDs retained from TTPT-PILL-001 R1 (fec00a7), with the V3 effect contract.
export const PILL_QUALITY = Object.freeze([25,60,100,135,175,220].map((percent,grade)=>Object.freeze({grade,percent,poison:[25,15,8,3,0,0][grade]})));
const realms=['luyen_the','luyen_khi','truc_co','kim_dan','nguyen_anh','hoa_than','luyen_hu','hop_the','dai_thua','do_kiep'];
const names=[
 ['Tụ Khí Tán','Dẫn Linh Đan','Bồi Nguyên Đan','Tụ Nguyên Đan','Uẩn Anh Đan','Ngưng Thần Đan','Thái Hư Đan','Hỗn Nguyên Đan','Vạn Pháp Đan','Tạo Hóa Tiên Đan'],
 ['Hoạt Huyết Hoàn','Thanh Linh Đan','Tụ Linh Đan','Thiên Nguyên Đan','Tử Phủ Đan','Tụ Thần Ngộ Đạo Đan','Động Hư Đan','Quy Nhất Đan','Vô Cực Đan','Cửu Chuyển Linh Đan'],
 ['Khai Khiếu Đan','Linh Giác Đan','Thông Mạch Đan','Kim Tủy Đan','Linh Hồn Đan','Thần Niệm Đan','Phá Vọng Đan','Thiên Tâm Đan','Đại Đạo Đan','Hồng Mông Đan']
];
const types=['fixed_exp','time_rate','crit_rate'];
const rates=[[500,500,500,500,500,500,500,500,500,500],[1500,1800,2000,2200,2500,2800,3000,3200,3500,4000],[800,1000,1200,1400,1500,1600,1800,2000,2200,2500]];
const durations=[[0,0,0,0,0,0,0,0,0,0],[1800,3600,7200,14400,21600,28800,43200,57600,72000,86400],[1800,3600,7200,10800,14400,21600,28800,36000,43200,57600]];
export const CULTIVATION_PILLS=Object.freeze(types.flatMap((effectType,t)=>realms.map((key,i)=>Object.freeze({
 id:'pill_'+effectType+'_'+key,name:names[t][i],realm:i+1,stage:1+i*4,effectType,
 baseBps:rates[t][i],durationMs:durations[t][i]*1000,
 critMultBps:t===2?[20000,20000,20000,22000,22000,23000,23000,24000,25000,25000][i]:null,
 maxPerSubLevel:t===0?5:null,element:'moc',kind:'cultivation',use:'Linh đan cùng cảnh giới; dùng trong Đan Các.',version:3
}))));
export const CULTIVATION_PILL_BY_ID=Object.freeze(Object.fromEntries(CULTIVATION_PILLS.map(p=>[p.id,p])));
